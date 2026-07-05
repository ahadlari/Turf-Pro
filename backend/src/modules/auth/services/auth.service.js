const jwt = require('jsonwebtoken');
const { getAuth, FirestoreRepository } = require('../../../infrastructure/database');
const { env } = require('../../../config');
const {
  AuthenticationError,
  ConflictError,
  BusinessRuleError,
  ROLES,
  COLLECTIONS,
  USER_STATUS,
  OWNER_STATUS,
  OWNER_APPROVAL_STATUS,
  KYC_STATUS,
  BUSINESS_ID_PREFIX,
  generateBusinessId,
} = require('../../../shared');
const { AUTH_ERROR_CODES } = require('../constants/auth.constants');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('AuthService');
const userRepository = new FirestoreRepository(COLLECTIONS.USERS);
const ownerRepository = new FirestoreRepository(COLLECTIONS.OWNERS);

class AuthService {
  async verifyFirebaseToken(idToken) {
    try {
      const decodedToken = await getAuth().verifyIdToken(idToken);
      if (!decodedToken || !decodedToken.uid) {
        throw new AuthenticationError('Invalid Firebase token.');
      }
      return decodedToken;
    } catch (error) {
      logger.error('Firebase token verification failed', { error: error.message });
      throw new AuthenticationError('Invalid or expired Firebase token.');
    }
  }

  generateTokens(payload) {
    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_ACCESS_TOKEN_EXPIRY,
    });
    
    // In a real app, refresh tokens should ideally be stored/tracked in DB.
    // For this implementation, we use stateless JWT refresh tokens.
    const refreshToken = jwt.sign({ ...payload, isRefresh: true }, env.JWT_SECRET, {
      expiresIn: env.JWT_REFRESH_TOKEN_EXPIRY,
    });

    return { accessToken, refreshToken };
  }

  async login(idToken) {
    const decodedToken = await this.verifyFirebaseToken(idToken);
    const authUid = decodedToken.uid;
    const phone = decodedToken.phone_number;
    const email = decodedToken.email;

    // Check users collection first
    let user = await userRepository.findOne('authUid', '==', authUid);
    let role = user ? (user.role || ROLES.CUSTOMER) : null;
    
    // If not found in users, check owners
    if (!user) {
      user = await ownerRepository.findOne('authUid', '==', authUid);
      if (user) {
        role = user.role || ROLES.OWNER;
      }
    }

    if (!user) {
      // User is authenticated with Firebase, but doesn't exist in our DB yet.
      // We throw a specific error so the frontend knows to route them to registration.
      throw new AuthenticationError('User profile not found. Please register.');
    }

    // Check suspension status
    const isSuspended = 
      (role === ROLES.CUSTOMER && user.status === USER_STATUS.SUSPENDED) ||
      (role === ROLES.OWNER && user.status === OWNER_STATUS.SUSPENDED);

    if (isSuspended) {
      throw new AuthenticationError('Account suspended. Please contact support.');
    }

    // Generate custom JWT
    const jwtPayload = {
      id: user.id,
      authUid: user.authUid,
      role,
      email: user.email || email,
      phone: user.phone || phone,
      businessId: user.businessId,
    };

    const tokens = this.generateTokens(jwtPayload);

    // Update last login
    if (role === ROLES.OWNER) {
      await ownerRepository.update(user.id, { lastLoginAt: new Date() });
    } else {
      await userRepository.update(user.id, { lastLoginAt: new Date() });
    }

    user.role = role;
    return { user, tokens };
  }

  async registerCustomer(data) {
    const { idToken, fullName, phone, cityId } = data;
    
    const decodedToken = await this.verifyFirebaseToken(idToken);
    const authUid = decodedToken.uid;
    const email = decodedToken.email;

    // Check if user already exists
    const existingUser = await userRepository.findOne('authUid', '==', authUid);
    if (existingUser) {
      throw new ConflictError('User already registered.');
    }

    // Generate User Business ID
    const businessId = await generateBusinessId(BUSINESS_ID_PREFIX.USER);

    // Create user record
    const user = await userRepository.create({
      authUid,
      businessId,
      fullName,
      phone: phone || decodedToken.phone_number,
      email: email || null,
      cityId: cityId || null,
      status: USER_STATUS.ACTIVE,
      role: ROLES.CUSTOMER,
      lastLoginAt: new Date(),
    });

    const jwtPayload = {
      id: user.id,
      authUid,
      role: ROLES.CUSTOMER,
      email,
      phone: user.phone,
      businessId,
    };

    const tokens = this.generateTokens(jwtPayload);

    // TODO: In a real flow, you'd trigger a cloud function or event to create a Wallet here

    return { user, tokens };
  }

  async registerOwner(data) {
    const { idToken, fullName, phone, businessName } = data;
    
    const decodedToken = await this.verifyFirebaseToken(idToken);
    const authUid = decodedToken.uid;
    const email = decodedToken.email;

    // Check if owner already exists
    const existingOwner = await ownerRepository.findOne('authUid', '==', authUid);
    if (existingOwner) {
      throw new ConflictError('Owner already registered.');
    }

    // Generate Owner Business ID
    const businessId = await generateBusinessId(BUSINESS_ID_PREFIX.OWNER);

    // Create owner record
    const owner = await ownerRepository.create({
      authUid,
      businessId,
      fullName,
      businessName,
      phone: phone || decodedToken.phone_number,
      email: email || null,
      status: OWNER_STATUS.PENDING_REGISTRATION,
      kycStatus: KYC_STATUS.NOT_SUBMITTED,
      approvalStatus: OWNER_APPROVAL_STATUS.PENDING,
      commissionRate: 10, // Default fallback
      role: ROLES.OWNER,
      lastLoginAt: new Date(),
    });

    const jwtPayload = {
      id: owner.id,
      authUid,
      role: ROLES.OWNER,
      email,
      phone: owner.phone,
      businessId,
    };

    const tokens = this.generateTokens(jwtPayload);

    return { user: owner, tokens };
  }

  refreshTokens(refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, env.JWT_SECRET);
      
      if (!decoded.isRefresh) {
        throw new AuthenticationError('Invalid refresh token type.');
      }

      // Remove exp and iat so sign() can generate new ones
      const { iat, exp, isRefresh, ...payload } = decoded;

      const tokens = this.generateTokens(payload);
      return tokens;
    } catch (error) {
      throw new AuthenticationError('Invalid or expired refresh token. Please login again.');
    }
  }
}

module.exports = new AuthService();

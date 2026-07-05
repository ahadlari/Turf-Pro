const admin = require('firebase-admin');
const env = require('./environment');

let firebaseApp = null;

const initializeFirebase = () => {
  if (firebaseApp) {
    return firebaseApp;
  }

  try {
    const serviceAccount = {
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY,
    };

    const hasCredentials =
      serviceAccount.projectId &&
      serviceAccount.clientEmail &&
      serviceAccount.privateKey;

    if (hasCredentials) {
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        storageBucket: env.FIREBASE_STORAGE_BUCKET,
      });
    } else {
      throw new Error('[FATAL] Missing Firebase credentials. FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY are required.');
    }

    return firebaseApp;
  } catch (error) {
    console.error('[FATAL] Firebase initialization failed:', error.message);
    throw error;
  }
};

module.exports = { initializeFirebase, admin };

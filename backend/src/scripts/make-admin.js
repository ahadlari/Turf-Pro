require('dotenv').config();
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');
const path = require('path');
const fs = require('fs');
const { ROLES } = require('../shared/constants');

async function makeAdmin() {
  const identifier = process.argv[2]; // Phone number or email

  if (!identifier) {
    console.error('❌ Please provide a phone number or email.');
    console.log('Usage: npm run make-admin +1234567890');
    process.exit(1);
  }

  console.log(`🔍 Searching for user with identifier: ${identifier}...`);

  try {
    const { initializeFirebase, admin } = require('../config/firebase');
    initializeFirebase();
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error.message);
    process.exit(1);
  }

  const { getFirestore } = require('firebase-admin/firestore');
  const { getAuth } = require('firebase-admin/auth');

  const db = getFirestore();
  const auth = getAuth();

  try {
    let firebaseUser;
    
    // Check if it's an email or phone number
    if (identifier.includes('@')) {
      firebaseUser = await auth.getUserByEmail(identifier).catch(() => null);
    } else {
      // Ensure phone number has + prefix
      const phone = identifier.startsWith('+') ? identifier : `+${identifier}`;
      firebaseUser = await auth.getUserByPhoneNumber(phone).catch(() => null);
    }

    if (!firebaseUser) {
      console.error(`❌ No user found in Firebase Auth with identifier ${identifier}. Make sure you have registered first.`);
      process.exit(1);
    }

    console.log(`✅ Found Firebase User: ${firebaseUser.uid}`);

    // Find user in Firestore 'users' collection
    const usersRef = getFirestore().collection('users');
    const snapshot = await usersRef.where('authUid', '==', firebaseUser.uid).get();

    if (snapshot.empty) {
      console.error(`❌ User exists in Firebase Auth but not found in the 'users' Firestore collection. Please log in first to complete registration.`);
      process.exit(1);
    }

    const userDoc = snapshot.docs[0];
    const userData = userDoc.data();

    if (userData.role === ROLES.ADMIN) {
      console.log(`✅ User ${userData.fullName || identifier} is already a superadmin!`);
      process.exit(0);
    }

    // Update role
    await userDoc.ref.update({
      role: ROLES.ADMIN,
      updatedAt: new Date()
    });

    console.log(`🎉 SUCCESS! User ${userData.fullName || identifier} has been promoted to SUPERADMIN.`);
    console.log(`👉 Please log out and log back in on the frontend to refresh your permissions.`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating user:', error);
    process.exit(1);
  }
}

makeAdmin();

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const requiredEnvs = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID'
];

for (const env of requiredEnvs) {
  if (!import.meta.env[env]) {
    throw new Error(`Missing required Firebase configuration: ${env}`);
  }
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

import { getStorage } from 'firebase/storage';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);

if (import.meta.env.DEV) {
  // Bypasses reCAPTCHA in development so you don't get 'message port closed' or 400 Bad Request 
  // on localhost. You MUST add test phone numbers in Firebase Console > Authentication > Phone > 'Numbers for testing'.
  auth.settings.appVerificationDisabledForTesting = true;
}

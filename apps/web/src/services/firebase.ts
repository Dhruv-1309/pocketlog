import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence, type Auth } from 'firebase/auth';

interface AppConfig {
  firebaseApiKey?: string;
  firebaseAuthDomain?: string;
  firebaseProjectId?: string;
  firebaseStorageBucket?: string;
  firebaseMessagingSenderId?: string;
  firebaseAppId?: string;
}

declare global {
  interface Window {
    __APP_CONFIG__?: AppConfig;
  }
}

function getFirebaseConfig() {
  const windowConfig = typeof window !== 'undefined' ? window.__APP_CONFIG__ || {} : {};
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string>);

  return {
    apiKey:
      (env.VITE_FIREBASE_API_KEY as string) ||
      windowConfig.firebaseApiKey ||
      'AIzaSyCqRDG0wdaBrmIHZwIg8Y7Pgd4BIp2wj8U',
    authDomain:
      (env.VITE_FIREBASE_AUTH_DOMAIN as string) ||
      windowConfig.firebaseAuthDomain ||
      'money-spending-tracker.firebaseapp.com',
    projectId:
      (env.VITE_FIREBASE_PROJECT_ID as string) ||
      windowConfig.firebaseProjectId ||
      'money-spending-tracker',
    storageBucket:
      (env.VITE_FIREBASE_STORAGE_BUCKET as string) ||
      windowConfig.firebaseStorageBucket ||
      'money-spending-tracker.firebasestorage.app',
    messagingSenderId:
      (env.VITE_FIREBASE_MESSAGING_SENDER_ID as string) ||
      windowConfig.firebaseMessagingSenderId ||
      '259178922510',
    appId:
      (env.VITE_FIREBASE_APP_ID as string) ||
      windowConfig.firebaseAppId ||
      '1:259178922510:web:8c03f50cc2a8c40abc325f',
  };
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    if (getApps().length === 0) {
      app = initializeApp(getFirebaseConfig());
    } else {
      app = getApp();
    }
  }
  return app;
}

export function getFirebaseAuth(): Auth {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
    if (typeof window !== 'undefined' && typeof setPersistence === 'function') {
      void setPersistence(auth, browserLocalPersistence).catch(() => {
        // Fallback safely if browser storage persistence is restricted (e.g. private browsing)
      });
    }
  }
  return auth;
}

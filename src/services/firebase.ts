import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

function cleanEnv(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

const firebaseConfig = {
  apiKey: cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY as string | undefined),
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined),
  projectId: cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined),
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined),
  messagingSenderId: cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined),
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID as string | undefined),
};

export const hasFirebaseConfig = Object.values(firebaseConfig).every((value) => Boolean(value));
let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;

if (hasFirebaseConfig) {
  try {
    firebaseApp = initializeApp(firebaseConfig);
    firebaseAuth = getAuth(firebaseApp);
  } catch {
    firebaseApp = null;
    firebaseAuth = null;
  }
}

export const auth = firebaseAuth;

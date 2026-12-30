import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, hasFirebaseConfig } from './firebase';
import type { SessionUser, UserRole } from '../features/auth/authSlice';

export const ADMIN_EMAIL = ((import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim()) || 'admin@dispatch.demo';
export const DRIVER_EMAIL = ((import.meta.env.VITE_DRIVER_EMAIL as string | undefined)?.trim()) || 'driver@dispatch.demo';
export const ADMIN_DEMO_PASSWORD = 'Admin123!';
export const DRIVER_DEMO_PASSWORD = 'Driver123!';
export const DEMO_DRIVER_ID = 'driver-demo';
const DEMO_SESSION_KEY = 'dispatchflow-demo-session';

function roleForEmail(email: string): UserRole | null {
  const normalized = email.trim().toLowerCase();
  if (normalized === ADMIN_EMAIL.toLowerCase()) return 'admin';
  if (normalized === DRIVER_EMAIL.toLowerCase()) return 'user';
  return null;
}

function toSessionUser(user: FirebaseUser): SessionUser {
  const email = user.email ?? '';
  const role = roleForEmail(email) ?? 'user';
  return {
    uid: role === 'user' ? DEMO_DRIVER_ID : user.uid,
    email,
    displayName: user.displayName || (role === 'admin' ? 'Dispatch Manager' : 'Delivery Driver'),
    role,
  };
}

function createLocalDemoSession(email: string, role: UserRole): SessionUser {
  const user: SessionUser = {
    uid: role === 'admin' ? 'demo-admin' : DEMO_DRIVER_ID,
    email: email.trim().toLowerCase(),
    displayName: role === 'admin' ? 'Dispatch Manager' : 'Delivery Driver',
    role,
    isLocalDemo: true,
  };
  sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
  return user;
}

function readLocalDemoSession(): SessionUser | null {
  try {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionUser;
    return roleForEmail(parsed.email) ? parsed : null;
  } catch {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    return null;
  }
}

export async function signIn(email: string, password: string): Promise<SessionUser> {
  const normalizedEmail = email.trim().toLowerCase();
  const role = roleForEmail(normalizedEmail);
  if (!role) throw new Error('This account is not authorized for the dispatch console. Please use the Admin or Driver demo account.');

  const expectedDemoPassword = role === 'admin' ? ADMIN_DEMO_PASSWORD : DRIVER_DEMO_PASSWORD;
  const isOfficialDemoCredentials = password === expectedDemoPassword;

  if (hasFirebaseConfig && auth) {
    try {
      const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      sessionStorage.removeItem(DEMO_SESSION_KEY);
      return toSessionUser(credential.user);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (
        isOfficialDemoCredentials &&
        (code === 'auth/user-not-found' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials')
      ) {
        try {
          const created = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
          sessionStorage.removeItem(DEMO_SESSION_KEY);
          return toSessionUser(created.user);
        } catch (createError) {
          const createCode = (createError as { code?: string })?.code ?? '';
          if (
            createCode === 'auth/operation-not-allowed' ||
            createCode === 'auth/configuration-not-found' ||
            createCode === 'auth/network-request-failed' ||
            createCode === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.'
          ) {
            return createLocalDemoSession(normalizedEmail, role);
          }
        }
      }
      if (
        isOfficialDemoCredentials &&
        (code === 'auth/operation-not-allowed' ||
          code === 'auth/configuration-not-found' ||
          code === 'auth/network-request-failed')
      ) {
        return createLocalDemoSession(normalizedEmail, role);
      }
      throw error;
    }
  }

  if (!isOfficialDemoCredentials) {
    throw new Error('Invalid email or password. Please use the demo credentials provided below.');
  }
  return createLocalDemoSession(normalizedEmail, role);
}

export function subscribeToAuth(callback: (user: SessionUser | null) => void): () => void {
  const firebaseAuth = auth;
  if (hasFirebaseConfig && firebaseAuth) {
    return onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      if (!firebaseUser) {
        callback(readLocalDemoSession());
        return;
      }
      const user = toSessionUser(firebaseUser);
      if (roleForEmail(user.email)) {
        callback(user);
      } else {
        callback(null);
        void signOut(firebaseAuth);
      }
    });
  }

  callback(readLocalDemoSession());
  return () => undefined;
}

export async function signOutCurrentUser(): Promise<void> {
  sessionStorage.removeItem(DEMO_SESSION_KEY);
  if (hasFirebaseConfig && auth) {
    await signOut(auth);
  }
}

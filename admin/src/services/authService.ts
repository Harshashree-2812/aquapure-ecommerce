import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import type { AppUser } from '../types';

const DEV_SESSION_KEY = 'aquapure_admin_dev_session';

export interface AdminSession {
  uid: string;
  email: string;
  name: string;
  mode: 'firebase' | 'dev_fallback';
}

export async function loginAdmin(email: string, password: string): Promise<AdminSession> {
  if (!isFirebaseConfigured || !auth || !db) {
    // Explicit temporary dev-preview mode when Firebase .env is not yet configured
    if (!email.trim() || !password.trim()) {
      throw new Error('Please enter email and password.');
    }
    const session: AdminSession = {
      uid: 'admin-dev-preview',
      email: email.trim(),
      name: 'AquaPure Admin (Dev Preview)',
      mode: 'dev_fallback',
    };
    sessionStorage.setItem(DEV_SESSION_KEY, JSON.stringify(session));
    return session;
  }

  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const userSnap = await getDoc(doc(db, 'users', cred.user.uid));

  if (!userSnap.exists()) {
    await signOut(auth);
    throw new Error(
      'No user profile found in Firestore users/{uid}. Set role: "admin" in Firestore for this account.'
    );
  }

  const userData = userSnap.data() as AppUser;
  if (userData.role !== 'admin') {
    await signOut(auth);
    throw new Error(
      `Access denied: account role is "${userData.role}". Admin privileges are required.`
    );
  }

  return {
    uid: cred.user.uid,
    email: userData.email || cred.user.email || email,
    name: userData.name || 'AquaPure Admin',
    mode: 'firebase',
  };
}

export async function logoutAdmin(): Promise<void> {
  sessionStorage.removeItem(DEV_SESSION_KEY);
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}

export function subscribeAdminSession(
  callback: (session: AdminSession | null, loading: boolean) => void
): () => void {
  if (!isFirebaseConfigured || !auth || !db) {
    const raw = sessionStorage.getItem(DEV_SESSION_KEY);
    callback(raw ? (JSON.parse(raw) as AdminSession) : null, false);
    return () => {};
  }

  return onAuthStateChanged(auth, async (fbUser: User | null) => {
    if (!fbUser) {
      callback(null, false);
      return;
    }
    try {
      const snap = await getDoc(doc(db!, 'users', fbUser.uid));
      if (!snap.exists() || (snap.data() as AppUser).role !== 'admin') {
        callback(null, false);
        return;
      }
      const data = snap.data() as AppUser;
      callback(
        {
          uid: fbUser.uid,
          email: data.email || fbUser.email || '',
          name: data.name || 'AquaPure Admin',
          mode: 'firebase',
        },
        false
      );
    } catch {
      callback(null, false);
    }
  });
}

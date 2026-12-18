import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../services/firebase';
import type { AppUser, DealerProfile, UserRole } from '../types';

const DEV_SESSION_KEY = 'aquapure_mobile_dev_user';

interface RegisterCustomerInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  referredBy?: string;
}

interface RegisterDealerInput {
  ownerName: string;
  businessName: string;
  email: string;
  phone: string;
  gstNumber: string;
  city: string;
  state: string;
  address: string;
  password: string;
}

interface AuthContextValue {
  user: AppUser | null;
  dealerProfile: DealerProfile | null;
  loading: boolean;
  isApprovedDealer: boolean;
  login: (email: string, password: string, expectedRole?: UserRole) => Promise<void>;
  loginDevPreview: (role: 'customer' | 'dealer', approved?: boolean) => Promise<void>;
  registerCustomer: (input: RegisterCustomerInput) => Promise<void>;
  registerDealer: (input: RegisterDealerInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function makeReferralCode(name: string): string {
  const clean = name.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 5) || 'AQUA';
  return `${clean}${Math.floor(100 + Math.random() * 900)}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [dealerProfile, setDealerProfile] = useState<DealerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      AsyncStorage.getItem(DEV_SESSION_KEY)
        .then((raw) => {
          if (raw) {
            const parsed = JSON.parse(raw) as { user: AppUser; dealer: DealerProfile | null };
            setUser(parsed.user);
            setDealerProfile(parsed.dealer);
          }
        })
        .finally(() => setLoading(false));
      return;
    }

    let unsubDealer: (() => void) | undefined;
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (unsubDealer) {
        unsubDealer();
        unsubDealer = undefined;
      }

      if (!fbUser) {
        setUser(null);
        setDealerProfile(null);
        setLoading(false);
        return;
      }

      try {
        const userSnap = await getDoc(doc(db!, 'users', fbUser.uid));
        if (userSnap.exists()) {
          const u = userSnap.data() as AppUser;
          setUser(u);
          if (u.role === 'dealer') {
            unsubDealer = onSnapshot(doc(db!, 'dealers', fbUser.uid), (dSnap) => {
              setDealerProfile(dSnap.exists() ? (dSnap.data() as DealerProfile) : null);
            });
          } else {
            setDealerProfile(null);
          }
        }
      } finally {
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubDealer) unsubDealer();
    };
  }, []);

  const login = async (email: string, password: string, expectedRole?: UserRole) => {
    if (!isFirebaseConfigured || !auth || !db) {
      throw new Error('Firebase .env keys are not configured. Use Dev Preview mode below.');
    }
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    if (!snap.exists()) {
      await signOut(auth);
      throw new Error('User profile missing in Firestore.');
    }
    const profile = snap.data() as AppUser;
    if (expectedRole && profile.role !== expectedRole) {
      await signOut(auth);
      throw new Error(`This account is registered as "${profile.role}", not "${expectedRole}".`);
    }
    setUser(profile);
  };

  const loginDevPreview = async (role: 'customer' | 'dealer', approved = true) => {
    const now = new Date().toISOString();
    const demoUser: AppUser =
      role === 'dealer'
        ? {
            uid: approved ? 'dev-dealer-approved' : 'dev-dealer-pending',
            name: approved ? 'Rohan Deshmukh' : 'Meera Patel',
            email: approved ? 'rohan@hydrotech.in' : 'meera@pureflow.in',
            phone: '+91 98220 55667',
            role: 'dealer',
            referralCode: 'HYDRO100',
            createdAt: now,
          }
        : {
            uid: 'dev-customer-01',
            name: 'Aarav Sharma',
            email: 'aarav@aquapure.in',
            phone: '+91 98765 43210',
            role: 'customer',
            referralCode: 'AARAV500',
            createdAt: now,
          };

    const demoDealer: DealerProfile | null =
      role === 'dealer'
        ? {
            uid: demoUser.uid,
            businessName: approved ? 'HydroTech Water Solutions' : 'PureFlow Distributors',
            ownerName: demoUser.name,
            email: demoUser.email,
            phone: demoUser.phone,
            gstNumber: '27AABCH1234F1Z5',
            city: approved ? 'Pune' : 'Ahmedabad',
            state: approved ? 'Maharashtra' : 'Gujarat',
            address: 'Plot 42, Industrial Estate',
            approvalStatus: approved ? 'approved' : 'pending',
            createdAt: now,
          }
        : null;

    setUser(demoUser);
    setDealerProfile(demoDealer);
    await AsyncStorage.setItem(
      DEV_SESSION_KEY,
      JSON.stringify({ user: demoUser, dealer: demoDealer })
    );
  };

  const registerCustomer = async (input: RegisterCustomerInput) => {
    if (!isFirebaseConfigured || !auth || !db) {
      await loginDevPreview('customer');
      return;
    }
    const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
    const now = new Date().toISOString();
    const profile: AppUser = {
      uid: cred.user.uid,
      name: input.name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      role: 'customer',
      referralCode: makeReferralCode(input.name),
      ...(input.referredBy ? { referredBy: input.referredBy.trim().toUpperCase() } : {}),
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(doc(db, 'users', cred.user.uid), profile);
    setUser(profile);
  };

  const registerDealer = async (input: RegisterDealerInput) => {
    if (!isFirebaseConfigured || !auth || !db) {
      await loginDevPreview('dealer', false);
      return;
    }
    const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
    const now = new Date().toISOString();
    const userDoc: AppUser = {
      uid: cred.user.uid,
      name: input.ownerName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      role: 'dealer',
      createdAt: now,
      updatedAt: now,
    };
    const dealerDoc: DealerProfile = {
      uid: cred.user.uid,
      businessName: input.businessName.trim(),
      ownerName: input.ownerName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      gstNumber: input.gstNumber.trim().toUpperCase(),
      city: input.city.trim(),
      state: input.state.trim(),
      address: input.address.trim(),
      approvalStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(doc(db, 'users', cred.user.uid), userDoc);
    await setDoc(doc(db, 'dealers', cred.user.uid), dealerDoc);
    setUser(userDoc);
    setDealerProfile(dealerDoc);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(DEV_SESSION_KEY);
    setUser(null);
    setDealerProfile(null);
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
  };

  const isApprovedDealer =
    user?.role === 'dealer' && dealerProfile?.approvalStatus === 'approved';

  return (
    <AuthContext.Provider
      value={{
        user,
        dealerProfile,
        loading,
        isApprovedDealer,
        login,
        loginDevPreview,
        registerCustomer,
        registerDealer,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

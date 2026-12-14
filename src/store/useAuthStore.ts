'use client';

import { create } from 'zustand';
import {
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  sendPasswordResetEmail,
  updatePassword,
  EmailAuthProvider,
  linkWithCredential,
  type ConfirmationResult,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { auth, db } from '@/services/firebase/firebaseClient';
import type { AppUser, ProficiencyLevel } from '@/types/domain';

export function normalizeUzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('998') && digits.length === 12) return `+${digits}`;
  if (digits.length === 9) return `+998${digits}`;
  return raw.startsWith('+') ? raw : `+${digits}`;
}

interface AuthState {
  user: AppUser | null;
  loading: boolean;
  isLoading: boolean;
  initialized: boolean;
  setUser: (user: AppUser | null) => void;
  initAuth: () => () => void;
  loginWithIdentifier: (identifier: string, password: string) => Promise<AppUser>;
  registerWithCredentials: (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<AppUser>;
  loginWithGoogle: () => Promise<AppUser>;
  sendEmailPasswordReset: (email: string) => Promise<void>;
  sendPhoneRecoveryCode: (
    phoneRaw: string,
    recaptchaContainerId: string
  ) => Promise<ConfirmationResult>;
  confirmPhoneAndResetPassword: (
    confirmation: ConfirmationResult,
    smsCode: string,
    newPassword: string
  ) => Promise<AppUser>;
  logout: () => Promise<void>;
  changeLevel: (level: ProficiencyLevel) => Promise<void>;
}

async function syncUserProfile(
  uid: string,
  email: string,
  fullName: string,
  phone?: string
): Promise<AppUser> {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  const nowIso = new Date().toISOString();

  if (snap.exists()) {
    const existing = { id: snap.id, ...snap.data() } as AppUser;
    if (existing.isBlocked) {
      await signOut(auth);
      throw new Error('Sizning akkauntingiz administrator tomonidan bloklangan.');
    }
    const patch: Partial<AppUser> = { lastLoginAt: nowIso };
    if (phone && !existing.phone) {
      patch.phone = phone;
      existing.phone = phone;
    }
    await setDoc(userRef, patch, { merge: true });
    return { ...existing, lastLoginAt: nowIso };
  }

  const todayKey = nowIso.slice(0, 10);
  const newUser: AppUser = {
    id: uid,
    email,
    ...(phone ? { phone } : {}),
    fullName: fullName || (email ? email.split('@')[0] : phone || 'O‘quvchi'),
    role: 'user',
    currentLevel: 'elementary',
    isBlocked: false,
    createdAt: nowIso,
    lastLoginAt: nowIso,
    stats: {
      streakDays: 1,
      lastActiveDate: todayKey,
      totalCompleted: 0,
      averageAccuracy: 0,
      estimatedBand: 4.5,
    },
  };

  await setDoc(userRef, newUser);
  return newUser;
}

let authUnsubscribe: (() => void) | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  isLoading: true,
  initialized: false,

  setUser: (user) => {
    set({ user, loading: false, isLoading: false, initialized: true });
  },

  initAuth: () => {
    if (authUnsubscribe) return authUnsubscribe;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        set({ user: null, loading: false, isLoading: false, initialized: true });
        return;
      }
      try {
        const appUser = await syncUserProfile(
          fbUser.uid,
          fbUser.email || '',
          fbUser.displayName || '',
          fbUser.phoneNumber || undefined
        );
        set({ user: appUser, loading: false, isLoading: false, initialized: true });
      } catch {
        set({ user: null, loading: false, isLoading: false, initialized: true });
      }
    });
    authUnsubscribe = unsub;
    return unsub;
  },

  loginWithIdentifier: async (identifier, password) => {
    set({ loading: true, isLoading: true });
    try {
      let loginEmail = identifier.trim();

      if (!loginEmail.includes('@')) {
        const formattedPhone = normalizeUzPhone(loginEmail);
        const q = query(collection(db, 'users'), where('phone', '==', formattedPhone));
        const snap = await getDocs(q);
        if (snap.empty) {
          throw new Error('Bu telefon raqami bilan ro‘yxatdan o‘tgan foydalanuvchi topilmadi.');
        }
        const foundData = snap.docs[0].data() as AppUser;
        if (!foundData.email) {
          throw new Error('Ushbu raqamga email biriktirilmagan. SMS kod orqali kiring.');
        }
        loginEmail = foundData.email;
      }

      const cred = await signInWithEmailAndPassword(auth, loginEmail, password);
      const user = await syncUserProfile(
        cred.user.uid,
        cred.user.email || loginEmail,
        cred.user.displayName || ''
      );
      set({ user, loading: false, isLoading: false, initialized: true });
      return user;
    } catch (err) {
      set({ loading: false, isLoading: false });
      throw err;
    }
  },

  registerWithCredentials: async ({ fullName, email, phone, password }) => {
    set({ loading: true, isLoading: true });
    try {
      const formattedPhone = normalizeUzPhone(phone);
      let cred;
      try {
        cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      } catch (authErr: unknown) {
        const errCode = (authErr as { code?: string })?.code;
        if (errCode === 'auth/email-already-in-use') {
          try {
            cred = await signInWithEmailAndPassword(auth, email.trim(), password);
            const existingDoc = await getDoc(doc(db, 'users', cred.user.uid));
            if (existingDoc.exists()) {
              throw new Error('Bu email allaqachon ro‘yxatdan o‘tgan. Kirish (Login) bo‘limidan kiring.');
            }
          } catch (signInErr) {
            if (signInErr instanceof Error && signInErr.message.includes('allaqachon')) {
              throw signInErr;
            }
            throw new Error('Bu email avval ro‘yxatdan o‘tgan. Kirish (Login) bo‘limidan kiring yoki parolni tiklang.');
          }
        } else {
          throw authErr;
        }
      }

      const phoneQ = query(collection(db, 'users'), where('phone', '==', formattedPhone));
      const phoneSnap = await getDocs(phoneQ);
      if (!phoneSnap.empty) {
        await cred.user.delete().catch(() => {});
        throw new Error('Bu telefon raqami allaqachon ro‘yxatdan o‘tgan.');
      }

      const user = await syncUserProfile(
        cred.user.uid,
        email.trim(),
        fullName.trim(),
        formattedPhone
      );
      set({ user, loading: false, isLoading: false, initialized: true });
      return user;
    } catch (err) {
      set({ loading: false, isLoading: false });
      throw err;
    }
  },

  loginWithGoogle: async () => {
    set({ loading: true, isLoading: true });
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const user = await syncUserProfile(
        cred.user.uid,
        cred.user.email || '',
        cred.user.displayName || ''
      );
      set({ user, loading: false, isLoading: false, initialized: true });
      return user;
    } catch (err) {
      set({ loading: false, isLoading: false });
      throw err;
    }
  },

  sendEmailPasswordReset: async (email) => {
    const cleanEmail = email.trim();
    if (!cleanEmail) throw new Error('Email manzilingizni kiriting.');
    await sendPasswordResetEmail(auth, cleanEmail);
  },

  sendPhoneRecoveryCode: async (phoneRaw, recaptchaContainerId) => {
    const formattedPhone = normalizeUzPhone(phoneRaw);
    const q = query(collection(db, 'users'), where('phone', '==', formattedPhone));
    const snap = await getDocs(q);
    if (snap.empty) {
      throw new Error('Bu telefon raqami tizimda topilmadi. Avval ro‘yxatdan o‘ting.');
    }

    const win = window as unknown as { recaptchaVerifier?: RecaptchaVerifier };
    if (win.recaptchaVerifier) {
      try {
        win.recaptchaVerifier.clear();
      } catch {}
    }

    const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: 'invisible',
    });
    win.recaptchaVerifier = verifier;

    return await signInWithPhoneNumber(auth, formattedPhone, verifier);
  },

  confirmPhoneAndResetPassword: async (confirmation, smsCode, newPassword) => {
    set({ loading: true, isLoading: true });
    try {
      const phoneCred = await confirmation.confirm(smsCode.trim());
      const phoneNumber = phoneCred.user.phoneNumber || '';

      const q = query(collection(db, 'users'), where('phone', '==', phoneNumber));
      const snap = await getDocs(q);

      let targetProfile: AppUser | null = null;
      if (!snap.empty) {
        const docSnap = snap.docs[0];
        targetProfile = { id: docSnap.id, ...docSnap.data() } as AppUser;
      }

      if (targetProfile?.email && newPassword.trim().length >= 6) {
        try {
          const emailCred = EmailAuthProvider.credential(targetProfile.email, newPassword.trim());
          await linkWithCredential(phoneCred.user, emailCred);
        } catch {
          try {
            await updatePassword(phoneCred.user, newPassword.trim());
          } catch {}
        }
      }

      const finalUser = targetProfile
        ? targetProfile
        : await syncUserProfile(
            phoneCred.user.uid,
            phoneCred.user.email || '',
            'O‘quvchi',
            phoneNumber
          );

      set({ user: finalUser, loading: false, isLoading: false, initialized: true });
      return finalUser;
    } catch (err) {
      set({ loading: false, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    await signOut(auth);
    set({ user: null });
  },

  changeLevel: async (level: ProficiencyLevel) => {
    const current = get().user;
    if (!current) return;
    const updatedUser = { ...current, currentLevel: level };
    set({ user: updatedUser });
    await setDoc(doc(db, 'users', current.id), { currentLevel: level }, { merge: true });
  },
}));

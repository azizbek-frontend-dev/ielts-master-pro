import { signInWithPopup, signOut as fbSignOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebaseClient';
import type { IAuthRepository } from '../interfaces/repositories';
import type { AppUser, ProficiencyLevel, UserRole } from '@/types/domain';

const SUPER_ADMINS = ['azizbekprogrammer77@gmail.com'];

function resolveRole(email: string, existingRole?: UserRole): UserRole {
  if (SUPER_ADMINS.includes(email.toLowerCase())) return 'superadmin';
  return existingRole || 'user';
}

export class FirebaseAuthAdapter implements IAuthRepository {
  async signInWithGoogle(): Promise<AppUser> {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;
    const email = fbUser.email || '';
    const userRef = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(userRef);
    const nowIso = new Date().toISOString();
    const todayKey = nowIso.slice(0, 10);

    if (!snap.exists()) {
      const role = resolveRole(email);
      const newProfile: AppUser = {
        id: fbUser.uid,
        email,
        fullName: fbUser.displayName || 'IELTS Student',
        ...(fbUser.photoURL ? { avatarUrl: fbUser.photoURL } : {}),
        role,
        currentLevel: 'elementary',
        isBlocked: false,
        stats: {
          streakDays: 1,
          lastActiveDate: todayKey,
          averageAccuracy: 0,
          estimatedBand: 4.5,
          totalCompleted: 0,
        },
        createdAt: nowIso,
        lastLoginAt: nowIso,
      };
      await setDoc(userRef, newProfile);
      return newProfile;
    }

    const existing = snap.data() as AppUser;
    const role = resolveRole(email, existing.role);
    await updateDoc(userRef, { lastLoginAt: nowIso, role });
    return { ...existing, id: fbUser.uid, role, lastLoginAt: nowIso };
  }

  async signOut(): Promise<void> {
    await fbSignOut(auth);
  }

  onAuthStateChanged(callback: (user: AppUser | null) => void): () => void {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        callback(null);
        return;
      }

      const email = fbUser.email || '';
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);
      const nowIso = new Date().toISOString();
      const todayKey = nowIso.slice(0, 10);

      if (snap.exists()) {
        const data = snap.data() as AppUser;
        const role = resolveRole(email, data.role);
        if (role !== data.role) {
          await updateDoc(userRef, { role });
        }
        callback({ ...data, id: fbUser.uid, role });
      } else {
        const role = resolveRole(email);
        const fallback: AppUser = {
          id: fbUser.uid,
          email,
          fullName: fbUser.displayName || 'IELTS Student',
          ...(fbUser.photoURL ? { avatarUrl: fbUser.photoURL } : {}),
          role,
          currentLevel: 'elementary',
          isBlocked: false,
          stats: {
            streakDays: 1,
            lastActiveDate: todayKey,
            averageAccuracy: 0,
            estimatedBand: 4.5,
            totalCompleted: 0,
          },
          createdAt: nowIso,
          lastLoginAt: nowIso,
        };
        await setDoc(userRef, fallback);
        callback(fallback);
      }
    });
  }

  async updateUserLevel(userId: string, level: ProficiencyLevel): Promise<void> {
    await updateDoc(doc(db, 'users', userId), { currentLevel: level });
  }
}
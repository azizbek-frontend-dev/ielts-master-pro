import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  getDoc,
  increment,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from './firebaseClient';
import { DEFAULT_CURRICULUM } from '@/constants/curriculum';
import type { IStudyRepository, IAdminRepository } from '../interfaces/repositories';
import type {
  ProficiencyLevel,
  LevelTopic,
  LearningModule,
  AppUser,
  UserRole,
  AdminDashboardStats,
  UserFeedback,
  AppNotification,
  NotificationTargetType,
  NotificationCategory,
  FeedbackStatus,
  DailyAnalyticsPoint,
} from '@/types/domain';

export interface EnrichedAdminStats extends AdminDashboardStats {
  allUsersList: AppUser[];
  dauUsersList: AppUser[];
  mauUsersList: AppUser[];
  allTopicsList: LevelTopic[];
  officialTopicsCount: number;
  aiTopicsCount: number;
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export class FirebaseStudyAndAdminAdapter implements IStudyRepository, IAdminRepository {
  async getTopicsByLevel(level: ProficiencyLevel, userId?: string): Promise<LevelTopic[]> {
    const q = query(collection(db, 'levelTopics'), where('level', '==', level));
    const snap = await getDocs(q);

    const allTopics = snap.docs.map(
      (d) =>
        ({
          id: d.id,
          ...d.data(),
        }) as LevelTopic
    );

    return allTopics
      .filter((t) => !t.isCustomAI || (userId && t.createdBy === userId))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  async saveCustomTopic(topic: Omit<LevelTopic, 'id' | 'createdAt'>): Promise<LevelTopic> {
    const payload = {
      ...topic,
      createdAt: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, 'levelTopics'), payload);
    return {
      id: docRef.id,
      ...payload,
    };
  }

  async createOfficialTopic(topic: Omit<LevelTopic, 'id' | 'createdAt'>): Promise<LevelTopic> {
    return this.saveCustomTopic({
      ...topic,
      isCustomAI: false,
    });
  }

  async updateTopic(
    topicId: string,
    updates: Partial<Omit<LevelTopic, 'id' | 'createdAt'>>
  ): Promise<void> {
    await updateDoc(doc(db, 'levelTopics', topicId), updates);
  }

  async deleteTopic(topicId: string): Promise<void> {
    await deleteDoc(doc(db, 'levelTopics', topicId));
  }

  async recordUserPresence(userId: string): Promise<void> {
    if (!userId) return;
    const now = new Date();
    const todayKey = getLocalDateKey(now);
    const userRef = doc(db, 'users', userId);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return;

    const userData = snap.data() as AppUser;
    const lastDate = userData.stats?.lastActiveDate || '';
    if (lastDate === todayKey) return;

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = getLocalDateKey(yesterday);
    const currentStreak = userData.stats?.streakDays || 1;
    const nextStreak = lastDate === yesterdayKey ? currentStreak + 1 : 1;

    await updateDoc(userRef, {
      'stats.lastActiveDate': todayKey,
      'stats.streakDays': nextStreak,
    });
  }

  async logModuleActivity(userId: string, module: LearningModule): Promise<void> {
    const now = new Date();
    const nowIso = now.toISOString();
    const dateKey = getLocalDateKey(now);

    await addDoc(collection(db, 'activityLogs'), {
      userId,
      module,
      dateKey,
      timestamp: nowIso,
    });

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const userData = userSnap.data() as AppUser;
      const lastDate = userData.stats?.lastActiveDate || '';
      let nextStreak = userData.stats?.streakDays || 1;

      if (lastDate && lastDate !== dateKey) {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = getLocalDateKey(yesterday);
        nextStreak = lastDate === yesterdayKey ? nextStreak + 1 : 1;
      }

      await updateDoc(userRef, {
        'stats.lastActiveDate': dateKey,
        'stats.streakDays': nextStreak,
        'stats.totalCompleted': increment(1),
      });
    }
  }

  async submitFeedback(
    feedback: Omit<UserFeedback, 'id' | 'status' | 'upvotes' | 'upvotedBy' | 'createdAt'>
  ): Promise<UserFeedback> {
    const payload = {
      ...feedback,
      status: 'new' as FeedbackStatus,
      upvotes: 1,
      upvotedBy: [feedback.userId],
      createdAt: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, 'feedbacks'), payload);
    return {
      id: docRef.id,
      ...payload,
    };
  }

  async getAllFeedbacks(): Promise<UserFeedback[]> {
    const q = query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(
      (d) =>
        ({
          id: d.id,
          ...d.data(),
        }) as UserFeedback
    );
  }

  async getAllFeedback(): Promise<UserFeedback[]> {
    return this.getAllFeedbacks();
  }

  async toggleFeedbackUpvote(feedbackId: string, userId: string): Promise<void> {
    const ref = doc(db, 'feedbacks', feedbackId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;

    const data = snap.data() as UserFeedback;
    const alreadyUpvoted = Array.isArray(data.upvotedBy) && data.upvotedBy.includes(userId);

    if (alreadyUpvoted) {
      await updateDoc(ref, {
        upvotes: increment(-1),
        upvotedBy: arrayRemove(userId),
      });
    } else {
      await updateDoc(ref, {
        upvotes: increment(1),
        upvotedBy: arrayUnion(userId),
      });
    }
  }

  async updateFeedbackStatus(
    feedbackId: string,
    status: FeedbackStatus,
    adminReply?: string
  ): Promise<void> {
    const payload: Record<string, unknown> = { status };
    if (adminReply !== undefined) {
      payload.adminReply = adminReply;
    }
    await updateDoc(doc(db, 'feedbacks', feedbackId), payload);
  }

  async getAllUsers(): Promise<AppUser[]> {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as AppUser)
      .filter((u) => Boolean(u.email))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  async updateUserRole(userId: string, role: UserRole): Promise<void> {
    await updateDoc(doc(db, 'users', userId), { role });
  }

  async toggleUserBlock(userId: string, isBlocked: boolean): Promise<void> {
    await updateDoc(doc(db, 'users', userId), { isBlocked });
  }

  async sendNotification(payload: {
    targetType: NotificationTargetType;
    targetUserId?: string;
    targetUserName?: string;
    category: NotificationCategory;
    title: string;
    message: string;
    senderName: string;
  }): Promise<AppNotification> {
    const docData = {
      ...payload,
      readBy: [],
      createdAt: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, "notifications"), docData);
    return {
      id: docRef.id,
      ...docData,
    };
  }

  async getAllNotifications(): Promise<AppNotification[]> {
    const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map(
      (d) =>
        ({
          id: d.id,
          ...d.data(),
        }) as AppNotification
    );
  }

  async deleteNotification(notificationId: string): Promise<void> {
    await deleteDoc(doc(db, "notifications", notificationId));
  }

  async markNotificationRead(notificationId: string, userId: string): Promise<void> {
    await updateDoc(doc(db, "notifications", notificationId), {
      readBy: arrayUnion(userId),
    });
  }

  async getDashboardStats(): Promise<EnrichedAdminStats> {
    const [usersSnap, topicsSnap, logsSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'levelTopics')),
      getDocs(collection(db, 'activityLogs')),
    ]);

    const validUsers = usersSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as AppUser)
      .filter((u) => Boolean(u.email));

    const dbTopics = topicsSnap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as LevelTopic
    );

    // Bazadagi mavzular + hali bazaga yuklanmagan standart dastur mavzulari
    const mergedTopics: LevelTopic[] = [...dbTopics];
    (Object.keys(DEFAULT_CURRICULUM) as ProficiencyLevel[]).forEach((lvl) => {
      (DEFAULT_CURRICULUM[lvl] || []).forEach((seed, idx) => {
        const existsInDb = dbTopics.some(
          (t) => t.level === lvl && t.title.toLowerCase().trim() === seed.title.toLowerCase().trim()
        );
        if (!existsInDb) {
          mergedTopics.push({
            id: `seed__${lvl}__${idx}`,
            level: lvl,
            title: seed.title,
            formula: seed.formula,
            explanationUz: seed.explanationUz,
            examples: seed.examples,
            isCustomAI: false,
            createdBy: 'system',
            createdAt: '',
          });
        }
      });
    });

    const aiTopicsCount = mergedTopics.filter((t) => t.isCustomAI).length;
    const officialTopicsCount = mergedTopics.length - aiTopicsCount;

    const moduleUsage: Record<LearningModule, number> = {
      translation: 0,
      vocabulary: 0,
      reading: 0,
      listening: 0,
      writing: 0,
      speaking: 0,
      'ai-chat': 0,
    };

    const today = new Date();
    const todayKey = getLocalDateKey(today);
    const monthPrefix = todayKey.slice(0, 7);

    const dauUserIds = new Set<string>();
    const mauUserIds = new Set<string>();

    const last7DaysMap = new Map<string, { users: Set<string>; sessions: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = getLocalDateKey(d);
      last7DaysMap.set(key, { users: new Set<string>(), sessions: 0 });
    }

    // 1. User profilidagi lastActiveDate va createdAt bo'yicha DAU/MAU ni qo'shish
    validUsers.forEach((u) => {
      const activeDay = u.stats?.lastActiveDate || (u.createdAt ? u.createdAt.slice(0, 10) : '');
      if (activeDay === todayKey) {
        dauUserIds.add(u.id);
      }
      if (activeDay.startsWith(monthPrefix)) {
        mauUserIds.add(u.id);
      }
      const bucket = last7DaysMap.get(activeDay);
      if (bucket) {
        bucket.users.add(u.id);
      }
    });

    // 2. activityLogs kolleksiyasidagi mashqlar va sessiyalarni qo'shish
    logsSnap.docs.forEach((docSnap) => {
      const log = docSnap.data() as { userId?: string; module?: LearningModule; dateKey?: string };
      if (log.module && log.module in moduleUsage) {
        moduleUsage[log.module] += 1;
      }

      if (log.dateKey && log.userId) {
        if (log.dateKey === todayKey) dauUserIds.add(log.userId);
        if (log.dateKey.startsWith(monthPrefix)) mauUserIds.add(log.userId);

        const dayBucket = last7DaysMap.get(log.dateKey);
        if (dayBucket) {
          dayBucket.users.add(log.userId);
          dayBucket.sessions += 1;
        }
      }
    });

    const dailyTrend: DailyAnalyticsPoint[] = Array.from(last7DaysMap.entries()).map(
      ([dateKey, bucket]) => ({
        dateKey,
        activeUsers: bucket.users.size,
        sessionsCount: Math.max(bucket.sessions, bucket.users.size),
      })
    );

    const dauUsersList = validUsers.filter((u) => dauUserIds.has(u.id));
    const mauUsersList = validUsers.filter((u) => mauUserIds.has(u.id));

    return {
      totalUsers: validUsers.length,
      dauToday: dauUsersList.length,
      mauThisMonth: mauUsersList.length,
      totalCustomTopics: mergedTopics.length,
      officialTopicsCount,
      aiTopicsCount,
      moduleUsage,
      dailyTrend,
      allUsersList: validUsers,
      dauUsersList,
      mauUsersList,
      allTopicsList: mergedTopics,
    };
  }
}

export {
  FirebaseStudyAndAdminAdapter as FirebaseStudyAdapter,
  FirebaseStudyAndAdminAdapter as FirebaseFeedbackAdapter,
  FirebaseStudyAndAdminAdapter as FirebaseAdminAdapter,
};
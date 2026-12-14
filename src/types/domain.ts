export type UserRole = 'user' | 'admin' | 'superadmin';

export type ProficiencyLevel =
  | 'elementary'
  | 'pre-intermediate'
  | 'intermediate'
  | 'upper-intermediate'
  | 'advanced';

export type LearningModule =
  | 'translation'
  | 'vocabulary'
  | 'reading'
  | 'listening'
  | 'writing'
  | 'speaking'
  | 'ai-chat';

export interface AppUser {
  id: string;
  email: string;
  phone?: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  currentLevel: ProficiencyLevel;
  isBlocked: boolean;
  stats: {
    streakDays: number;
    lastActiveDate: string;
    averageAccuracy: number;
    estimatedBand: number;
    totalCompleted: number;
  };
  createdAt: string;
  lastLoginAt: string;
}

export type UserProfile = AppUser;

export interface LevelTopic {
  id: string;
  level: ProficiencyLevel;
  title: string;
  formula: string;
  explanationUz: string;
  examples: {
    en: string;
    uz: string;
  }[];
  isCustomAI: boolean;
  createdBy?: string;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  userId: string;
  module: LearningModule;
  dateKey: string; // Masalan: "2026-12-12"
  timestamp: string;
}

export interface DailyAnalyticsPoint {
  dateKey: string;
  activeUsers: number;
  sessionsCount: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  dauToday: number;
  mauThisMonth: number;
  totalCustomTopics: number;
  moduleUsage: Record<LearningModule, number>;
  dailyTrend: DailyAnalyticsPoint[];
}

export type FeedbackCategory = 'feature' | 'bug' | 'content' | 'other';
export type FeedbackStatus = 'new' | 'in_progress' | 'completed' | 'rejected';

export interface UserFeedback {
  id: string;
  userId: string;
  userName: string;
  category: FeedbackCategory;
  title: string;
  description: string;
  status: FeedbackStatus;
  upvotes: number;
  upvotedBy: string[];
  adminReply?: string;
  createdAt: string;
}

export type FeedbackItem = UserFeedback;

export type NotificationTargetType = 'all' | 'single';
export type NotificationCategory = 'holiday' | 'announcement' | 'personal';

export interface AppNotification {
  id: string;
  targetType: NotificationTargetType;
  targetUserId?: string;
  targetUserName?: string;
  category: NotificationCategory;
  title: string;
  message: string;
  senderName: string;
  readBy: string[];
  createdAt: string;
}

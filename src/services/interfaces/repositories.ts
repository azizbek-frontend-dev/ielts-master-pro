import type {
  AppUser,
  UserRole,
  ProficiencyLevel,
  LevelTopic,
  LearningModule,
  AdminDashboardStats,
  UserFeedback,
  FeedbackCategory,
  FeedbackStatus,
} from '@/types/domain';

export interface IAuthRepository {
  signInWithGoogle(): Promise<AppUser>;
  signOut(): Promise<void>;
  onAuthStateChanged(callback: (user: AppUser | null) => void): () => void;
  updateUserLevel(userId: string, level: ProficiencyLevel): Promise<void>;
}

export interface IStudyRepository {
  getTopicsByLevel(level: ProficiencyLevel, userId: string): Promise<LevelTopic[]>;
  saveCustomTopic(topic: Omit<LevelTopic, 'id' | 'createdAt'>): Promise<LevelTopic>;
  deleteTopic(topicId: string): Promise<void>;
  logModuleActivity(userId: string, module: LearningModule): Promise<void>;
}

export interface IFeedbackRepository {
  getAllFeedback(): Promise<UserFeedback[]>;
  createFeedback(payload: {
    userId: string;
    userName: string;
    category: FeedbackCategory;
    title: string;
    description: string;
  }): Promise<UserFeedback>;
  toggleUpvote(feedbackId: string, userId: string): Promise<void>;
  updateFeedbackStatus(
    feedbackId: string,
    status: FeedbackStatus,
    adminReply?: string
  ): Promise<void>;
}

export interface IAdminRepository {
  getDashboardStats(): Promise<AdminDashboardStats>;
  getAllUsers(): Promise<AppUser[]>;
  updateUserRole(targetUserId: string, newRole: UserRole): Promise<void>;
  toggleUserBlock(targetUserId: string, isBlocked: boolean): Promise<void>;
  createOfficialTopic(topic: Omit<LevelTopic, 'id' | 'createdAt'>): Promise<LevelTopic>;
}
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  timezone?: string;
  isPremium?: boolean;
  subscriptionStatus?: 'free' | 'premium' | 'canceled';
  fcmTokens?: Array<{
    token: string;
    deviceType: string;
    lastActive: string;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}

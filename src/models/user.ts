export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  timezone?: string;
  pushSubscriptions?: Array<{
    endpoint: string;
    expirationTime: number | null;
    keys: { p256dh: string; auth: string };
    createdAt: string;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}

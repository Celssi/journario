import { sendNotification, setVapidDetails } from 'web-push';

export interface StoredPushSubscription {
  endpoint: string;
  expirationTime: number | null;
  keys: { p256dh: string; auth: string };
  createdAt: string;
}

let configured = false;

/** Sets VAPID details once; returns false when the keys are missing. */
export function configureWebPush(): boolean {
  if (configured) return true;
  const publicKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.NEXT_PUBLIC_BASE_URL;
  if (!publicKey || !privateKey || !subject) return false;
  setVapidDetails(subject, publicKey, privateKey);
  configured = true;
  return true;
}

/** Sends one notification; returns 'gone' when the subscription has expired. */
export async function sendPush(
  subscription: StoredPushSubscription,
  payload: { title: string; body: string; data?: Record<string, string> }
): Promise<'sent' | 'gone' | 'failed'> {
  try {
    await sendNotification(subscription, JSON.stringify(payload), { TTL: 60 * 60 });
    return 'sent';
  } catch (error) {
    const status =
      error && typeof error === 'object' && 'statusCode' in error
        ? (error as { statusCode?: number }).statusCode
        : undefined;
    if (status === 404 || status === 410) return 'gone';
    console.error('Web push failed:', error);
    return 'failed';
  }
}

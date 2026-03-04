/**
 * Firebase Cloud Messaging - only available in browser.
 * getMessaging() throws if called on server, so we lazy-initialize.
 */
import { type Messaging, getMessaging } from 'firebase/messaging';

import { app } from '@/lib/firebase';

let messaging: Messaging | null = null;

export function getMessagingSafe(): Messaging | null {
  if (typeof window === 'undefined') return null;
  if (!messaging) {
    try {
      messaging = getMessaging(app);
    } catch {
      return null;
    }
  }
  return messaging;
}

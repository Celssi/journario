'use client';

import { type User, onAuthStateChanged } from 'firebase/auth';

import { useSyncExternalStore } from 'react';

import { auth } from '@/lib/firebase';

type AuthSnapshot = { user: User | null; ready: boolean };

const SERVER_SNAPSHOT: AuthSnapshot = { user: null, ready: false };
let snapshot: AuthSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();
let unsubscribeAuth: (() => void) | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!unsubscribeAuth) {
    unsubscribeAuth = onAuthStateChanged(auth, user => {
      snapshot = { user, ready: true };
      listeners.forEach(notify => notify());
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Firebase auth state that distinguishes "not resolved yet" from "signed out", and renders the
 * unresolved state on the server and during hydration (no logged-out flash, no mismatch).
 */
export function useAuthUser(): { user: User | null; loading: boolean } {
  const state = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => SERVER_SNAPSHOT
  );
  return { user: state.user, loading: !state.ready };
}

'use client';

import { format } from 'date-fns';

import { useSyncExternalStore } from 'react';

function subscribeNoop() {
  return () => {};
}

function getTodayDateString(): string {
  // Local calendar day (not UTC), so late-night/early-morning users get the right date.
  return format(new Date(), 'yyyy-MM-dd');
}

function getServerTodayDateString(): string {
  return '';
}

export function useTodayDateString(): string {
  return useSyncExternalStore(subscribeNoop, getTodayDateString, getServerTodayDateString);
}

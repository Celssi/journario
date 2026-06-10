'use client';

import { useSyncExternalStore } from 'react';

function subscribeNoop() {
  return () => {};
}

function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

function getServerTodayDateString(): string {
  return '';
}

export function useTodayDateString(): string {
  return useSyncExternalStore(subscribeNoop, getTodayDateString, getServerTodayDateString);
}

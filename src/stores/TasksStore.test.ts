import { getDocs } from 'firebase/firestore';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import TasksStore from './TasksStore';

vi.mock('firebase/firestore', () => ({
  addDoc: vi.fn(),
  collection: vi.fn(() => ({})),
  deleteDoc: vi.fn(),
  doc: vi.fn(() => ({})),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  limit: vi.fn(() => ({})),
  orderBy: vi.fn(() => ({})),
  query: vi.fn((...parts: unknown[]) => ({ parts })),
  updateDoc: vi.fn(),
  where: vi.fn(() => ({})),
}));

vi.mock('@/lib/firebase', () => ({
  auth: { currentUser: { uid: 'user-1' } },
  db: {},
}));
vi.mock('@/lib/toast', () => ({ showError: vi.fn(), showSuccess: vi.fn() }));
vi.mock('@/lib/sanitizeFirebaseData', () => ({
  sanitizeForFirebase: <T>(data: T): T => data,
}));
vi.mock('@/i18n/config', () => ({ default: { t: (key: string) => key } }));
vi.mock('./ErrorStore', () => ({ default: { addError: vi.fn() } }));

const task = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  title: id,
  completed: false,
  skipped: false,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
  ...overrides,
});

const queryDocs = (docs: { id: string; data: () => Record<string, unknown> }[]) => ({
  docs,
  empty: docs.length === 0,
});

describe('TasksStore.getOpenTasks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    TasksStore.setTasks([]);
  });

  it('returns open tasks in store order, excluding completed and skipped ones', () => {
    TasksStore.setTasks([
      task('a', { completed: true }),
      task('b'),
      task('c', { skipped: true }),
      task('d'),
    ]);

    expect(TasksStore.getOpenTasks().map(t => t.id)).toEqual(['b', 'd']);
  });

  it('limits the selection to tasks carrying the given tag', () => {
    TasksStore.setTasks([task('a', { tags: ['home'] }), task('b', { tags: ['work'] }), task('c')]);

    expect(TasksStore.getOpenTasks({ tag: 'home' }).map(t => t.id)).toEqual(['a']);
  });
});

describe('TasksStore.updateTaskStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    TasksStore.setTasks([]);
    vi.mocked(getDocs).mockResolvedValue(queryDocs([]) as never);
  });

  it('marks a task completed and updates the stored list', async () => {
    const { getDoc, updateDoc } = await import('firebase/firestore');
    vi.mocked(getDoc).mockResolvedValue({
      data: () => ({ title: 'Water plants' }),
    } as never);

    TasksStore.setTasks([task('t1')]);
    const ok = await TasksStore.updateTaskStatus('t1', true);

    expect(ok).toBe(true);
    expect(updateDoc).toHaveBeenCalledOnce();
    expect(TasksStore.tasks[0].completed).toBe(true);
  });

  it('reports failure and leaves the task unchanged when the write fails', async () => {
    const { getDoc, updateDoc } = await import('firebase/firestore');
    vi.mocked(getDoc).mockResolvedValue({
      data: () => ({ title: 'Water plants' }),
    } as never);
    vi.mocked(updateDoc).mockRejectedValue(new Error('offline'));

    TasksStore.setTasks([task('t1')]);
    const ok = await TasksStore.updateTaskStatus('t1', true);

    expect(ok).toBe(false);
    expect(TasksStore.tasks[0].completed).toBe(false);
    expect(TasksStore.error).toBe('app.tasks.errors.updateFailed');
  });
});

describe('TasksStore.fetchTasks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getDocs).mockResolvedValue(queryDocs([]) as never);
  });

  it('flags hidden tasks when the open list is empty but tasks exist', async () => {
    vi.mocked(getDocs).mockResolvedValueOnce(queryDocs([]) as never); // open query
    vi.mocked(getDocs).mockResolvedValueOnce(queryDocs([{ id: 'x', data: () => ({}) }]) as never); // any task

    await TasksStore.fetchTasks();

    expect(TasksStore.hasHiddenTasks).toBe(true);
  });

  it('does not flag hidden tasks when the user has no tasks at all', async () => {
    vi.mocked(getDocs)
      .mockResolvedValueOnce(queryDocs([]) as never) // open query
      .mockResolvedValueOnce(queryDocs([]) as never); // any task

    await TasksStore.fetchTasks();

    expect(TasksStore.hasHiddenTasks).toBe(false);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TasksStore } from '@/stores';

import { skipTask } from './taskCompletion';

vi.mock('@/stores', () => ({
  TasksStore: {
    addTask: vi.fn(),
    updateTaskSkipped: vi.fn(),
    updateTaskStatus: vi.fn(),
  },
}));

const addTask = vi.mocked(TasksStore.addTask);
const updateTaskSkipped = vi.mocked(TasksStore.updateTaskSkipped);

const recurringTask = (overrides: Record<string, unknown> = {}) => ({
  id: 'task-1',
  title: 'Water the plants',
  completed: false,
  skipped: false,
  dueDate: new Date(2026, 11, 7),
  dueTime: '09:00',
  recurrence: { frequency: 'weekly' as const, interval: 1, scheduleType: 'fromDueDate' as const },
  ...overrides,
});

describe('skipTask', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    addTask.mockResolvedValue('task-2');
    updateTaskSkipped.mockResolvedValue(true);
  });

  it('creates the next occurrence and marks the original as skipped', async () => {
    await expect(skipTask(recurringTask())).resolves.toBe(true);

    expect(addTask).toHaveBeenCalledTimes(1);
    const created = addTask.mock.calls[0][0];
    expect(created).not.toHaveProperty('id');
    expect(created).toMatchObject({
      title: 'Water the plants',
      completed: false,
      skipped: false,
      dueDate: new Date(2026, 11, 14),
      dueTime: '09:00',
    });
    expect(updateTaskSkipped).toHaveBeenCalledWith('task-1', true);
  });

  it('only marks the task skipped when the recurrence has ended', async () => {
    const task = recurringTask({
      recurrence: { frequency: 'weekly', interval: 1, endDate: new Date(2026, 11, 10) },
    });

    await expect(skipTask(task)).resolves.toBe(true);

    expect(addTask).not.toHaveBeenCalled();
    expect(updateTaskSkipped).toHaveBeenCalledWith('task-1', true);
  });

  it('only marks the task skipped when it does not repeat', async () => {
    await expect(skipTask(recurringTask({ recurrence: null }))).resolves.toBe(true);

    expect(addTask).not.toHaveBeenCalled();
    expect(updateTaskSkipped).toHaveBeenCalledWith('task-1', true);
  });

  it('leaves the original untouched when creating the next occurrence fails', async () => {
    addTask.mockResolvedValue(null);

    await expect(skipTask(recurringTask())).resolves.toBe(false);

    expect(updateTaskSkipped).not.toHaveBeenCalled();
  });
});

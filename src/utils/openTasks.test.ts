import { describe, expect, it } from 'vitest';

import type { Task } from '@/models/task';

import { getOpenTasks, isOpenTask } from './openTasks';

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: 'Task',
    completed: false,
    skipped: false,
    createdAt: new Date('2026-12-01T10:00:00'),
    updatedAt: new Date('2026-12-01T10:00:00'),
    ...overrides,
  };
}

/** A task stored before the completed/skipped flags existed (both undefined). */
function makeLegacyTask(id: string): Task {
  const task = makeTask({ id });
  task.completed = undefined as unknown as Task['completed'];
  task.skipped = undefined as unknown as Task['skipped'];
  return task;
}

describe('isOpenTask', () => {
  it('treats a plain open task as open', () => {
    expect(isOpenTask(makeTask({ id: 'a' }))).toBe(true);
  });

  it('treats completed and skipped tasks as not open', () => {
    expect(isOpenTask(makeTask({ id: 'a', completed: true }))).toBe(false);
    expect(isOpenTask(makeTask({ id: 'b', skipped: true }))).toBe(false);
    expect(isOpenTask(makeTask({ id: 'c', completed: true, skipped: true }))).toBe(false);
  });

  it('treats missing completed/skipped flags as open', () => {
    expect(isOpenTask(makeLegacyTask('d'))).toBe(true);
  });
});

describe('getOpenTasks', () => {
  const tasks = [
    makeTask({ id: 'first', completed: false }),
    makeTask({ id: 'completed', completed: true }),
    makeTask({ id: 'skipped', skipped: true }),
    makeTask({ id: 'last', completed: false }),
  ];

  it('returns open tasks and excludes completed and skipped ones', () => {
    const open = getOpenTasks(tasks);
    expect(open.map(task => task.id)).toEqual(['first', 'last']);
  });

  it('keeps the order of the input list', () => {
    const reordered = [tasks[3], tasks[2], tasks[1], tasks[0]];
    expect(getOpenTasks(reordered).map(task => task.id)).toEqual(['last', 'first']);
  });

  it('returns an empty array for an empty input', () => {
    expect(getOpenTasks([])).toEqual([]);
  });

  it('returns an empty array when every task is completed or skipped', () => {
    const closed = tasks.filter(task => task.completed || task.skipped);
    expect(getOpenTasks(closed)).toEqual([]);
  });

  it('treats tasks without completed/skipped flags as open', () => {
    expect(getOpenTasks([makeLegacyTask('legacy')]).map(task => task.id)).toEqual(['legacy']);
  });

  it('filters by tag when one is given', () => {
    const tagged = [
      makeTask({ id: 'with-tag', tags: ['home', 'errands'] }),
      makeTask({ id: 'other-tag', tags: ['work'] }),
      makeTask({ id: 'completed-tagged', tags: ['home'], completed: true }),
    ];
    expect(getOpenTasks(tagged, { tag: 'home' }).map(task => task.id)).toEqual(['with-tag']);
    expect(getOpenTasks(tagged, { tag: 'missing' })).toEqual([]);
  });

  it('ignores the tag option when it is undefined', () => {
    const tagged = [makeTask({ id: 'a', tags: ['home'] }), makeTask({ id: 'b' })];
    expect(getOpenTasks(tagged, { tag: undefined }).map(task => task.id)).toEqual(['a', 'b']);
  });

  it('does not mutate the input list', () => {
    const input = [tasks[0], tasks[1]];
    const open = getOpenTasks(input, { tag: 'anything' });
    expect(input.map(task => task.id)).toEqual(['first', 'completed']);
    expect(open).toEqual([]);
  });
});

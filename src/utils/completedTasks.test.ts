import { describe, expect, it } from 'vitest';

import { groupCompletedTasks } from './completedTasks';

describe('groupCompletedTasks', () => {
  it('groups completed tasks by completion day, newest first', () => {
    const groups = groupCompletedTasks([
      {
        id: 'open',
        title: 'Still open',
        completed: false,
        createdAt: new Date('2026-10-14T10:00:00'),
      },
      {
        id: 'later',
        title: 'Done later',
        completed: true,
        completedAt: new Date('2026-10-13T14:00:00'),
      },
      {
        id: 'earlier',
        title: 'Done earlier',
        completed: true,
        completedAt: new Date('2026-10-13T09:00:00'),
      },
      {
        id: 'yesterday',
        title: 'Older',
        completed: true,
        updatedAt: new Date('2026-10-12T18:00:00'),
      },
    ]);

    expect(groups.map(group => group.dateKey)).toEqual(['2026-10-13', '2026-10-12']);
    expect(groups[0].tasks.map(task => task.id)).toEqual(['later', 'earlier']);
  });
});

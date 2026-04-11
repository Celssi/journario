import { describe, expect, it } from 'vitest';

import { omitTaskId } from './task';

describe('omitTaskId', () => {
  it('returns object without id', () => {
    const task = {
      id: 'task-1',
      title: 'Buy milk',
      completed: false,
      skipped: false,
    };
    expect(omitTaskId(task)).toEqual({
      title: 'Buy milk',
      completed: false,
      skipped: false,
    });
  });
});

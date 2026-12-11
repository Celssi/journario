import type { Task } from '@/models/task';

/** Options for {@link getOpenTasks}. */
export interface GetOpenTasksOptions {
  /**
   * When given, only tasks whose `tags` include this tag are considered
   * open. Leave undefined for an unfiltered selection.
   */
  tag?: string;
}

/**
 * Whether a task is open (not yet completed or skipped). Tasks created before
 * the `completed`/`skipped` flags were written may have them undefined; those
 * are treated as open, matching how the task list filters them.
 */
export function isOpenTask(task: Task): boolean {
  return !task.completed && !task.skipped;
}

/**
 * Returns the open tasks from `tasks`, keeping the input order — pass the
 * list in whatever order the task list renders (e.g. TasksStore.tasks, which
 * is already sorted by `TasksStore.sortBy`/`sortOrder`). Completed and
 * skipped tasks are excluded, so they never reappear in the open set.
 *
 * An empty input (or no open tasks in it) yields an empty array; the return
 * value is never null or undefined.
 *
 * @param tasks - Tasks in display order, e.g. TasksStore.tasks.
 * @param options.tag - Optional tag filter; only tasks carrying the tag count.
 * @returns The open tasks, in the same order as they appear in `tasks`.
 */
function taskHasTag(task: Task, tag: string): boolean {
  const tags = task.tags;
  if (!tags) return false;
  for (const item of tags) {
    if (item === tag) return true;
  }
  return false;
}

export function getOpenTasks(tasks: Task[], options: GetOpenTasksOptions = {}): Task[] {
  const { tag } = options;
  return tasks.filter(task => {
    if (!isOpenTask(task)) return false;
    if (tag !== undefined) return taskHasTag(task, tag);
    return true;
  });
}

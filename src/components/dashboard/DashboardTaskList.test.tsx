// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import i18next from 'i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { I18nextProvider } from 'react-i18next';

import { Task } from '@/models/task';

import { DashboardTaskList } from './DashboardTaskList';

// Mock the stores and side-effect helpers so importing the component does not
// pull in Firebase or touch the DOM outside of testing-library's render.
vi.mock('@/stores', () => ({
  ErrorStore: { addError: vi.fn() },
  TagStore: { getTagColor: vi.fn(() => null) },
  TasksStore: { fetchTasks: vi.fn(), getOpenTasks: vi.fn(() => []) },
  UIStore: { isLoading: vi.fn(() => false), setLoading: vi.fn() },
}));

vi.mock('@/utils/taskCompletion', () => ({
  setTaskCompleted: vi.fn(),
}));

vi.mock('@/lib/toast', () => ({
  showError: vi.fn(),
}));

function createTestI18n() {
  const i18n = i18next.createInstance();
  i18n.init({
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    resources: {
      en: {
        translation: {
          tasks: {
            errors: { statusUpdateFailed: 'Failed to update task status' },
            updateFailed: 'Failed to update task.',
            form: { priority: { high: 'High', medium: 'Medium', low: 'Low' } },
            markComplete: 'Mark complete',
          },
          // The component's t() calls are fully qualified ("app.tasks.*"), matching
          // the merged resource layout in src/i18n/config.ts.
          app: {
            tasks: {
              errors: { statusUpdateFailed: 'Failed to update task status' },
              updateFailed: 'Failed to update task.',
              form: { priority: { high: 'High', medium: 'Medium', low: 'Low' } },
              groups: {
                overdue: 'Overdue',
                today: 'Today',
                tomorrow: 'Tomorrow',
                future: 'Upcoming',
                noDueDate: 'No due date',
              },
              list: { duePrefix: 'Due', noDueDate: 'No due date' },
              markComplete: 'Mark complete',
            },
          },
          dashboard: {
            pendingTasks: {
              allDone: 'No pending tasks – all done 🎉',
              noTasks: 'No pending tasks',
              title: 'Pending tasks',
              viewAll: 'View All',
              goToTasks: 'Go to Tasks',
              createFirst: 'Create your first task',
            },
          },
        },
      },
    },
  });
  return i18n;
}

function renderTaskList(props: Partial<React.ComponentProps<typeof DashboardTaskList>> = {}) {
  const i18n = createTestI18n();
  const baseProps: React.ComponentProps<typeof DashboardTaskList> = {
    title: 'Pending tasks',
    viewAllText: 'View All',
    viewAllHref: '/app/tasks',
    goToTasksText: 'Go to Tasks',
    goToTasksHref: '/app/tasks',
    tasks: [],
    allTasksDone: false,
    createFirstText: 'Create your first task',
    onCreateFirst: vi.fn(),
    icon: <span data-testid="icon" />,
    ...props,
  };
  return render(
    <I18nextProvider i18n={i18n}>
      <DashboardTaskList {...baseProps} />
    </I18nextProvider>
  );
}

const task: Task = {
  id: 'task-1',
  title: 'Water the plants',
  priority: 'high',
  completed: false,
  skipped: false,
  createdAt: new Date('2026-12-01T10:00:00Z'),
  updatedAt: new Date('2026-12-01T10:00:00Z'),
};

/** A task whose text would overflow if the row did not wrap and shrink. */
const longTextTask: Task = {
  id: 'task-long',
  title: 'A very long task title that keeps going on and on without any line breaks at all',
  priority: 'high',
  completed: false,
  skipped: false,
  tags: ['a-really-long-tag-name-that-could-overflow'],
  createdAt: new Date('2026-12-01T10:00:00Z'),
  updatedAt: new Date('2026-12-01T10:00:00Z'),
};

describe('DashboardTaskList', () => {
  afterEach(cleanup);

  it('links to the full tasks overview from the task list footer', () => {
    renderTaskList({ tasks: [task] });

    const link = screen.getByTestId('dashboard-go-to-tasks-list');
    expect(link).toBeInTheDocument();
    expect(link).toHaveTextContent('Go to Tasks');
    expect(link).toHaveAttribute('href', '/app/tasks');
  });

  it('links to the full tasks overview in the empty state', () => {
    renderTaskList({ tasks: [], allTasksDone: false });

    const link = screen.getByTestId('dashboard-go-to-tasks-empty');
    expect(link).toBeInTheDocument();
    expect(link).toHaveTextContent('Go to Tasks');
    expect(link).toHaveAttribute('href', '/app/tasks');
  });

  it('links to the full tasks overview when every task is done', () => {
    renderTaskList({ tasks: [], allTasksDone: true });

    const link = screen.getByTestId('dashboard-go-to-tasks-empty');
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/app/tasks');
  });

  it('gives the complete button a touch target of at least 44px', () => {
    const { container } = renderTaskList({ tasks: [task] });

    const button = screen.getByRole('button', { name: 'Mark complete' });
    // h-11 w-11 = 44px; the classes must survive the component's other classes.
    expect(button.className).toContain('h-11');
    expect(button.className).toContain('w-11');
    expect(button).not.toHaveAttribute('disabled');
    // The visible ring stays inside the touch target.
    const ring = button.querySelector('span[aria-hidden="true"]');
    expect(ring?.className).toContain('h-5');
    expect(ring?.className).toContain('w-5');
    // The complete button comes before the task links in each row.
    expect(container.querySelector('button:not([class*="cursor-pointer"])')).toBe(button);
  });

  it('lets long task titles and tags wrap instead of overflowing', () => {
    renderTaskList({ tasks: [longTextTask] });

    const title = screen.getByText(longTextTask.title);
    // break-words + min-w-0 keep a long title inside the row on narrow screens.
    expect(title.className).toContain('min-w-0');
    expect(title.className).toContain('break-words');

    const tag = screen.getByText(longTextTask.tags![0]);
    expect(tag.closest('div')?.className).toContain('flex-wrap');
  });

  it('keeps the task rows and links from stretching wider than the card', () => {
    const { container } = renderTaskList({ tasks: [longTextTask] });

    // Each task row is a flex item that must be able to shrink inside the card
    // (min-w-0), so neither the row nor a long title can widen the page.
    const rows = Array.from(container.querySelectorAll('a[href="/app/tasks/task-long"]'))
      .map(link => link.parentElement)
      .filter((el): el is HTMLElement => el !== null);
    expect(rows.length).toBe(1);
    expect(rows[0].className).toContain('flex');
    expect(rows[0].className).toContain('min-w-0');
  });
});

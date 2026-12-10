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
        translation: {},
        app: {
          tasks: {
            errors: { statusUpdateFailed: 'Failed to update task status' },
            updateFailed: 'Failed to update task.',
            form: { priority: { high: 'High', medium: 'Medium', low: 'Low' } },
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
});

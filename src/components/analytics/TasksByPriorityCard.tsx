import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

type Translate = (key: string) => string;

interface Props {
  tasksByPriority: Record<string, number>;
  getPriorityLabel: (priority: string) => string;
  t: Translate;
}

export function TasksByPriorityCard({ tasksByPriority, getPriorityLabel, t }: Props) {
  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/10 dark:bg-blue-400/15 rounded-xl">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-blue-600 dark:text-blue-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
              />
            </svg>
          </div>
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('app.analytics.sections.tasksByPriority')}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(tasksByPriority).map(([priority, count]) => (
            <div key={priority} className="flex items-center justify-between py-1">
              <span className="text-sm text-gray-900 dark:text-gray-100 capitalize">
                {getPriorityLabel(priority)}
              </span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                {count}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

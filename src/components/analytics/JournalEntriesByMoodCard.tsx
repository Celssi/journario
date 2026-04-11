import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { moodEmojis } from '@/lib/moods';

type Translate = (key: string) => string;

interface Props {
  entriesByMood: Record<string, number>;
  getMoodLabel: (mood: string) => string;
  t: Translate;
}

export function JournalEntriesByMoodCard({ entriesByMood, getMoodLabel, t }: Props) {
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
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('app.analytics.sections.journalEntriesByMood')}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(entriesByMood).map(([mood, count]) => (
            <div key={mood} className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <span className="text-xl" role="img" aria-label={mood}>
                  {moodEmojis[mood.toLowerCase()] || '😐'}
                </span>
                <span className="text-sm text-gray-900 dark:text-gray-100 capitalize">
                  {getMoodLabel(mood)}
                </span>
              </div>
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

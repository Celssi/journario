'use client';

import { Button } from '@/components/ui/Button';
import { CardContent } from '@/components/ui/Card';
import { CollapsibleContent } from '@/components/ui/CollapsibleContent';

const TAG_COLORS = [
  'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400',
  'bg-violet-600/15 dark:bg-violet-400/20 text-violet-600 dark:text-violet-400',
  'bg-amber-500/20 dark:bg-amber-400/20 text-amber-600 dark:text-amber-400',
];

interface TaskCardContentProps {
  description?: string;
  tags?: string[];
  isCompleted: boolean;
  isSkipped: boolean;
  hasRecurrence: boolean;
  onSkip: () => void;
  skipLabel: string;
}

export function TaskCardContent({
  description,
  tags,
  isCompleted,
  isSkipped,
  hasRecurrence,
  onSkip,
  skipLabel,
}: TaskCardContentProps) {
  return (
    <CardContent>
      {description && description.trim() !== '<p></p>' && (
        <CollapsibleContent
          content={description}
          className="text-gray-600 dark:text-gray-300 text-sm prose prose-sm dark:prose-invert"
          buttonClassName="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
        />
      )}
      <div className="flex items-center justify-between mt-3">
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag: string, index: number) => (
              <span
                key={tag}
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${TAG_COLORS[index % TAG_COLORS.length]}`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {!isCompleted && !isSkipped && hasRecurrence && (
          <Button variant="outline" size="sm" onClick={onSkip}>
            {skipLabel}
          </Button>
        )}
      </div>
    </CardContent>
  );
}

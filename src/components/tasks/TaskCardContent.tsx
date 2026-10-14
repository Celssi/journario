'use client';

import { Button } from '@/components/ui/Button';
import { CardContent } from '@/components/ui/Card';
import { CollapsibleContent } from '@/components/ui/CollapsibleContent';
import { TagChip } from '@/components/ui/TagChip';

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
              <TagChip key={tag} tag={tag} index={index} />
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

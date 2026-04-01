import { Pencil, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import React from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useConfirm } from '@/hooks/useConfirm';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';
import { TagStore } from '@/stores';

// Using the Tag interface from TagStore instead of the basic one in models/tag.ts
interface Tag {
  name: string;
  count: number;
  usedIn: {
    journal: number;
    tasks: number;
  };
}

interface TagCardProps {
  tag: Tag;
  className?: string;
}

export const TagCard: React.FC<TagCardProps> = observer(({ tag, className }) => {
  const { t } = useTranslation();
  const { confirm } = useConfirm();

  const startRenameTag = (tagName: string) => {
    TagStore.startEditingTag(tagName);
  };

  const cancelRenameTag = () => {
    TagStore.cancelEditingTag();
  };

  const saveRenameTag = async () => {
    await TagStore.renameTag();
  };

  const deleteTag = async (tagName: string) => {
    const confirmed = await confirm({
      title: t('app.tags.deleteTitle'),
      description: t('app.tags.deleteConfirm'),
      confirmText: t('app.tags.delete'),
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    await TagStore.deleteTag(tagName);
  };

  return (
    <Card
      className={cn(
        'rounded-lg border-slate-200 dark:border-slate-700',
        'shadow-[0_1px_2px_-1px_rgb(15_23_42_/_0.07),0_1px_3px_0_rgb(15_23_42_/_0.05)]',
        'dark:shadow-[0_1px_2px_-1px_rgb(0_0_0_/_0.28),0_1px_3px_0_rgb(0_0_0_/_0.22)]',
        'hover:shadow-[0_4px_6px_-2px_rgb(15_23_42_/_0.08),0_2px_4px_-2px_rgb(15_23_42_/_0.05)]',
        'dark:hover:shadow-[0_4px_6px_-2px_rgb(0_0_0_/_0.35),0_2px_4px_-2px_rgb(0_0_0_/_0.25)]',
        'transition-shadow duration-300',
        className
      )}
    >
      <CardContent className="p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            {TagStore.editingTag?.original === tag.name ? (
              <Input
                type="text"
                value={TagStore.editingTag.new}
                onChange={e => TagStore.updateEditingTagName(e.target.value)}
                className="w-full"
              />
            ) : (
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate">
                {tag.name}
              </h3>
            )}
            {TagStore.editingTag?.original !== tag.name && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 space-x-2">
                <span>{t('app.tags.usedIn.journal', { count: tag.usedIn.journal })}</span>
                <span>·</span>
                <span>{t('app.tags.usedIn.tasks', { count: tag.usedIn.tasks })}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {TagStore.editingTag?.original === tag.name ? (
              <>
                <Button
                  variant="text"
                  size="sm"
                  onClick={saveRenameTag}
                  disabled={TagStore.isCreating}
                  className="h-7 px-2 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                  {t('common.save')}
                </Button>
                <Button
                  variant="text"
                  size="sm"
                  onClick={cancelRenameTag}
                  className="h-7 px-2 text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300"
                >
                  {t('common.cancel')}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => startRenameTag(tag.name)}
                  className="h-10 w-10 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
                >
                  <Pencil className="h-5 w-5" />
                </Button>
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => deleteTag(tag.name)}
                  disabled={TagStore.isCreating}
                  className="h-10 w-10 text-gray-500 hover:text-red-500"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

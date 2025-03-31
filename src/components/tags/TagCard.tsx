import { Pencil, Trash2 } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import React from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useConfirm } from '@/hooks/useConfirm';
import { useTranslation } from '@/hooks/useTranslation';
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
      className={`bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-800/10 shadow-sm hover:shadow-md transition-all duration-300 rounded-lg border border-indigo-100/20 dark:border-indigo-700/20 ${className || ''}`}
    >
      <CardContent className="p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            {TagStore.editingTag?.original === tag.name ? (
              <Input
                type="text"
                value={TagStore.editingTag.new}
                onChange={e => TagStore.updateEditingTagName(e.target.value)}
                className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 focus:border-violet-500 dark:focus:border-violet-500 text-gray-800 dark:text-gray-100 placeholder-gray-700 dark:placeholder-gray-400"
              />
            ) : (
              <h3 className="text-base font-medium text-indigo-700 dark:text-indigo-200 truncate">
                {tag.name}
              </h3>
            )}
            {TagStore.editingTag?.original !== tag.name && (
              <div className="text-xs text-indigo-600/70 dark:text-indigo-300/70 mt-0.5 space-x-2">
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
                  className="h-7 px-2 text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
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
                  className="h-10 w-10 text-indigo-500/70 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  <Pencil className="h-5 w-5" />
                </Button>
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => deleteTag(tag.name)}
                  disabled={TagStore.isCreating}
                  className="h-10 w-10 text-indigo-500/70 hover:text-rose-500 dark:text-indigo-400 dark:hover:text-rose-400"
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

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
      className={`bg-earth-surface dark:bg-earth-surface-dark shadow-sm hover:shadow-md transition-all duration-300 rounded-lg border-earth-accent/40 dark:border-earth-accent-dark/40 ${className || ''}`}
    >
      <CardContent className="p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            {TagStore.editingTag?.original === tag.name ? (
              <Input
                type="text"
                value={TagStore.editingTag.new}
                onChange={e => TagStore.updateEditingTagName(e.target.value)}
                className="bg-white/90 dark:bg-gray-800/90 border-gray-300 dark:border-gray-800 text-gray-800 dark:text-gray-100 placeholder-gray-700 dark:placeholder:text-gray-300"
              />
            ) : (
              <h3 className="text-base font-medium text-earth-primary dark:text-earth-primary-dark truncate">
                {tag.name}
              </h3>
            )}
            {TagStore.editingTag?.original !== tag.name && (
              <div className="text-xs text-earth-primary/80 dark:text-gray-300 mt-0.5 space-x-2">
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
                  className="h-7 px-2 text-earth-secondary hover:text-earth-secondary-dark dark:text-earth-secondary-dark dark:hover:text-earth-secondary"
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
                  className="h-10 w-10 text-gray-500 hover:text-blue-500"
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

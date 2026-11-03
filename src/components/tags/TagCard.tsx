import { Check, Pencil, Trash2, X } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import React from 'react';

import { TagColorPicker } from '@/components/tags/TagColorPicker';
import { Input } from '@/components/ui/Input';
import { useConfirm } from '@/hooks/useConfirm';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';
import { TagStore } from '@/stores';
import { type TagColorId } from '@/utils/tagColors';

interface Tag {
  name: string;
  count: number;
  color?: string | null;
  usedIn: {
    journal: number;
    tasks: number;
  };
}

interface TagCardProps {
  tag: Tag;
  className?: string;
  selected?: boolean;
  onToggleSelected?: () => void;
}

const iconBtn =
  'inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100';

/** One row in the tags list: select · colour · name · usage · actions. */
export const TagCard: React.FC<TagCardProps> = observer(
  ({ tag, className, selected = false, onToggleSelected }) => {
    const { t } = useTranslation();
    const { confirm } = useConfirm();
    const editing = TagStore.editingTag?.original === tag.name;

    const deleteTag = async (tagName: string) => {
      const confirmed = await confirm({
        title: t('app.tags.deleteTitle'),
        description: t('app.tags.deleteConfirm'),
        confirmText: t('app.tags.delete'),
        variant: 'danger',
      });
      if (!confirmed) return;
      await TagStore.deleteTag(tagName);
    };

    return (
      <li
        className={cn(
          'flex items-center gap-1 px-2 py-1 transition-colors sm:gap-2 sm:px-3',
          selected
            ? 'bg-blue-50 dark:bg-blue-400/10'
            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50',
          className
        )}
      >
        {onToggleSelected ? (
          <label className="flex h-11 w-11 flex-shrink-0 cursor-pointer items-center justify-center">
            <input
              type="checkbox"
              checked={selected}
              onChange={onToggleSelected}
              aria-label={tag.name}
              className="h-4 w-4 rounded border-slate-300 accent-blue-600 dark:border-slate-600"
            />
          </label>
        ) : null}

        <TagColorPicker
          value={tag.color}
          tagName={tag.name}
          disabled={TagStore.isCreating}
          onChange={(color: TagColorId) => {
            void TagStore.setTagColor(tag.name, color);
          }}
        />

        <div className="min-w-0 flex-1 py-1.5">
          {editing ? (
            <Input
              type="text"
              value={TagStore.editingTag?.new ?? ''}
              onChange={e => TagStore.updateEditingTagName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) void TagStore.renameTag();
                if (e.key === 'Escape') TagStore.cancelEditingTag();
              }}
              aria-label={t('app.tags.newName')}
              autoFocus
              className="w-full"
            />
          ) : (
            <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-3">
              <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                {tag.name}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t('app.tags.usedIn.journal', { count: tag.usedIn.journal })}
                {tag.usedIn.tasks > 0 &&
                  ` · ${t('app.tags.usedIn.tasks', { count: tag.usedIn.tasks })}`}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-shrink-0 items-center">
          {editing ? (
            <>
              <button
                type="button"
                onClick={() => void TagStore.renameTag()}
                disabled={TagStore.isCreating}
                aria-label={t('common.save')}
                title={t('common.save')}
                className={cn(iconBtn, 'text-blue-600 dark:text-blue-400')}
              >
                <Check className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => TagStore.cancelEditingTag()}
                aria-label={t('common.cancel')}
                title={t('common.cancel')}
                className={iconBtn}
              >
                <X className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => TagStore.startEditingTag(tag.name)}
                aria-label={t('app.tags.rename')}
                title={t('app.tags.rename')}
                className={iconBtn}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => deleteTag(tag.name)}
                disabled={TagStore.isCreating}
                aria-label={t('app.tags.delete')}
                title={t('app.tags.delete')}
                className={cn(iconBtn, 'hover:text-red-600 dark:hover:text-red-400')}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </li>
    );
  }
);

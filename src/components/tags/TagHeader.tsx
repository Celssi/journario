import React from 'react';

import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';
import { TagStore } from '@/stores';

interface TagHeaderProps {
  className?: string;
  onCreateTag?: () => void;
}

export const TagHeader: React.FC<TagHeaderProps> = ({ className, onCreateTag }) => {
  const { t } = useTranslation();

  const handleCreateClick = () => {
    if (onCreateTag) {
      onCreateTag();
    } else {
      TagStore.setIsCreating(true);
    }
  };

  return (
    <div className={`flex items-center justify-between ${className || ''}`}>
      <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-amber-400 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
        {t('app.tags.title')}
      </h1>
      <Button
        variant="primary"
        className="flex items-center gap-2 bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
        onClick={handleCreateClick}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        {t('app.tags.newTag')}
      </Button>
    </div>
  );
};

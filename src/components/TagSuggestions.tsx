import { observer } from 'mobx-react-lite';

import { useEffect } from 'react';

import { Tag } from '@/models/tag';
import { TagStore } from '@/stores';

interface TagSuggestionsProps {
  currentTags: string;
  onTagSelect: (tag: string) => void;
  onTagsLoaded: (tags: Tag[]) => void;
  currentPartialTag?: string;
  className?: string;
}

export const TagSuggestions = observer(
  ({
    currentTags = '',
    onTagSelect,
    onTagsLoaded,
    currentPartialTag = '',
    className = '',
  }: TagSuggestionsProps) => {
    // Use the centralized TagStore
    useEffect(() => {
      const loadTags = async () => {
        // Only fetch tags if they haven't been loaded yet
        if (TagStore.tags.length === 0 && !TagStore.loading) {
          await TagStore.fetchTags();
        }
        onTagsLoaded(TagStore.tags);
      };

      loadTags();
    }, [onTagsLoaded]);

    // Show nothing while loading tags
    if (TagStore.loading) return null;

    // Ensure currentTags is a string
    const safeCurrentTags = currentTags || '';

    // Get suggested tags directly from TagStore
    let suggestedTags = TagStore.getAvailableTagSuggestions(safeCurrentTags);

    // Further filter by partial tag if provided
    if (currentPartialTag) {
      suggestedTags = suggestedTags.filter(tag =>
        tag.name.toLowerCase().includes(currentPartialTag.toLowerCase())
      );
    }

    if (suggestedTags.length === 0) return null;

    return (
      <div className={`flex flex-wrap gap-2 mt-2 ${className}`}>
        {suggestedTags.map(tag => (
          <button
            key={tag.name}
            type="button" // Explicitly set to button type to avoid form submission
            onClick={() => onTagSelect(tag.name)}
            className="px-2 py-1 text-xs rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors"
          >
            {tag.name}
          </button>
        ))}
      </div>
    );
  }
);

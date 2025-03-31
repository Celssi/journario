import { observer } from 'mobx-react-lite';

import { ChangeEvent, KeyboardEvent, useState } from 'react';

import { TagSuggestions } from '@/components/TagSuggestions';
import { Input } from '@/components/ui/Input';
import { Tag } from '@/models/tag';

interface TagInputProps {
  tags?: Tag[] | string;
  value?: string | Tag[];
  onChange: (tags: Tag[] | string) => void;
  placeholder?: string;
  className?: string;
}

export const TagInput = observer(
  ({
    tags,
    value,
    onChange,
    placeholder = 'Separate tags with commas',
    className = '',
  }: TagInputProps) => {
    const [allTags, setAllTags] = useState<Tag[]>([]);

    // Handle both tags and value props for backward compatibility
    const inputValue = value !== undefined ? value : tags;

    // Convert to Tag[] format if it's a string
    const getTagsArray = (): Tag[] => {
      if (!inputValue) return [];

      if (typeof inputValue === 'string') {
        return inputValue
          .split(',')
          .map(name => ({ name: name.trim() }) as Tag)
          .filter(tag => tag.name);
      }

      return Array.isArray(inputValue) ? inputValue : [];
    };

    // Ensure we have an array of Tag objects
    const safeTags = getTagsArray();

    const handleTagSelect = (selectedTag: string) => {
      const currentTags = safeTags.map(tag => tag.name).filter(Boolean);
      if (!currentTags.includes(selectedTag)) {
        const newTags = [...currentTags, selectedTag].join(', ');

        // Return in the same format as input
        if (typeof inputValue === 'string') {
          onChange(newTags);
        } else {
          onChange(newTags.split(', ').map(name => ({ name }) as Tag));
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        // Only prevent default to stop form submission
        e.preventDefault();

        // Get all tags except the last one (which is being typed)
        const tagsArray = safeTags.map(tag => tag.name).filter(Boolean);
        const currentTagInput = tagsArray.pop()?.trim() || '';

        // If there's a current tag being typed, try to find a matching suggestion
        if (currentTagInput) {
          const matchingTags = allTags.filter(
            tag =>
              tag.name.toLowerCase().includes(currentTagInput.toLowerCase()) &&
              !tagsArray.includes(tag.name)
          );

          if (matchingTags.length === 1) {
            // If there's exactly one matching tag, use it
            const newTags = [...tagsArray, matchingTags[0].name].join(', ');

            // Return in the same format as input
            if (typeof inputValue === 'string') {
              onChange(newTags);
            } else {
              onChange(newTags.split(', ').map(name => ({ name }) as Tag));
            }
          }
        }
      }
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const newTagsString = e.target.value;

      // Return in the same format as input
      if (typeof inputValue === 'string') {
        onChange(newTagsString);
      } else {
        onChange(newTagsString.split(', ').map(name => ({ name }) as Tag));
      }
    };

    // Get a string representation of tags for display and suggestions
    const tagsString = safeTags.map(tag => tag.name).join(', ');

    return (
      <div className={className}>
        <Input
          type="text"
          value={tagsString}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="bg-white/50 dark:bg-white/5 border-indigo-200/50 dark:border-indigo-200/10 focus:border-indigo-300 dark:focus:border-indigo-300/20"
        />
        <p className="mt-1 text-xs text-indigo-600/70 dark:text-indigo-200/70 py-2">
          {placeholder}
        </p>
        <TagSuggestions
          currentTags={tagsString}
          onTagSelect={handleTagSelect}
          onTagsLoaded={setAllTags}
        />
      </div>
    );
  }
);

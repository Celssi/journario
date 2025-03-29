import { KeyboardEvent, useState } from 'react';

import { TagSuggestions } from '@/components/TagSuggestions';
import { Input } from '@/components/ui/Input';

interface Tag {
  name: string;
  count: number;
}

interface TagInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function TagInput({
  value,
  onChange,
  placeholder = 'Separate tags with commas',
  className = '',
}: TagInputProps) {
  const [allTags, setAllTags] = useState<Tag[]>([]);

  const handleTagSelect = (selectedTag: string) => {
    const currentTags = value
      .split(',')
      .map(tag => tag.trim())
      .filter(Boolean);
    if (!currentTags.includes(selectedTag)) {
      const newTags = [...currentTags, selectedTag].join(', ');
      onChange(newTags);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();

      // Get all tags except the last one (which is being typed)
      const tagsArray = value
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean);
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
          onChange(newTags);
        }
      }
    }
  };

  return (
    <div className={className}>
      <Input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="bg-white/50 dark:bg-white/5 border-indigo-200/50 dark:border-indigo-200/10 focus:border-indigo-300 dark:focus:border-indigo-300/20"
      />
      <p className="mt-1 text-xs text-indigo-600/70 dark:text-indigo-200/70 py-2">{placeholder}</p>
      <TagSuggestions currentTags={value} onTagSelect={handleTagSelect} onTagsLoaded={setAllTags} />
    </div>
  );
}

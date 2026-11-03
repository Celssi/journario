import { observer } from 'mobx-react-lite';

import { ChangeEvent, KeyboardEvent, useEffect, useState } from 'react';

import { TagSuggestions } from '@/components/TagSuggestions';
import { Input } from '@/components/ui/Input';
import { Tag } from '@/models/tag';
import { FormStore, TagStore } from '@/stores';

interface TagInputProps {
  tags?: Tag[] | string;
  value?: string | Tag[];
  onChange: (tags: Tag[] | string) => void;
  placeholder?: string;
  hint?: string;
  className?: string;
  formId?: string;
  fieldName?: string;
}

export const TagInput = observer(
  ({
    tags,
    value,
    onChange,
    placeholder = 'Separate tags with commas',
    hint,
    className = '',
    formId,
    fieldName,
  }: TagInputProps) => {
    // Handle both tags and value props for backward compatibility
    const inputValue = value !== undefined ? value : tags;

    // Initialize currentInputValue from props
    const [currentInputValue, setCurrentInputValue] = useState(() => {
      if (typeof inputValue === 'string') {
        return inputValue;
      } else if (Array.isArray(inputValue)) {
        return inputValue.map(tag => tag.name).join(', ');
      }
      return '';
    });

    // Update currentInputValue when props change
    useEffect(() => {
      if (typeof inputValue === 'string') {
        setCurrentInputValue(inputValue);
      } else if (Array.isArray(inputValue)) {
        setCurrentInputValue(inputValue.map(tag => tag.name).join(', '));
      }
    }, [inputValue]);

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

    const handleTagSelect = (selectedTag: string) => {
      // Get current tags
      const currentTagsArray = getTagsArray().flatMap(tag => (tag.name ? [tag.name] : []));

      // Get the partial tag the user is currently typing (if any)
      let partialTag: string;
      if (currentInputValue.includes(',')) {
        const parts = currentInputValue.split(',');
        partialTag = parts[parts.length - 1].trim();
      } else {
        partialTag = currentInputValue.trim();
      }

      // If user is typing a partial tag, replace it with the selected tag
      let newTagsArray;
      if (partialTag) {
        // Remove the partial tag from the input value
        const inputWithoutPartialTag = currentInputValue
          .substring(0, currentInputValue.length - partialTag.length)
          .replace(/,\s*$/, '');

        // Create the new input value with the selected tag
        const newInputValue = inputWithoutPartialTag
          ? `${inputWithoutPartialTag}, ${selectedTag}`
          : selectedTag;

        setCurrentInputValue(newInputValue);

        // Split by comma to get all tags
        newTagsArray = newInputValue.split(',').flatMap(tag => {
          const trimmed = tag.trim();
          return trimmed ? [trimmed] : [];
        });
      } else {
        // If no partial tag, just add the selected tag
        newTagsArray = [...currentTagsArray, selectedTag];
        setCurrentInputValue(newTagsArray.join(', '));
      }

      // Update form store if formId and fieldName are provided
      if (formId && fieldName) {
        if (typeof inputValue === 'string') {
          FormStore.updateField(formId, fieldName, newTagsArray.join(', '));
        } else {
          FormStore.updateField(
            formId,
            fieldName,
            newTagsArray.map(name => ({ name }) as Tag)
          );
        }
      }

      // Return in the same format as input
      if (typeof inputValue === 'string') {
        onChange(newTagsArray.join(', '));
      } else {
        onChange(newTagsArray.map(name => ({ name }) as Tag));
      }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.nativeEvent.isComposing) return;
      if (e.key === 'Enter') {
        // Only prevent default to stop form submission
        e.preventDefault();

        // Get the partial tag the user is currently typing
        let partialTag = '';
        if (currentInputValue.includes(',')) {
          const parts = currentInputValue.split(',');
          partialTag = parts[parts.length - 1].trim();
        } else {
          partialTag = currentInputValue.trim();
        }

        // If there's a current tag being typed, try to find a matching suggestion
        if (partialTag) {
          // Use TagStore directly instead of relying on allTags state
          const matchingTags = TagStore.tags.filter(tag =>
            tag.name.toLowerCase().includes(partialTag.toLowerCase())
          );

          // Get tags that are already in the input
          const existingTagNames = new Set(getTagsArray().map(tag => tag.name));

          // Filter out tags that are already selected
          const availableTags = matchingTags.filter(tag => !existingTagNames.has(tag.name));

          if (availableTags.length === 1) {
            // If there's exactly one matching tag, use it
            handleTagSelect(availableTags[0].name);
          }
        }
      }
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const newTagsString = e.target.value;
      setCurrentInputValue(newTagsString);

      // Update form store if formId and fieldName are provided
      if (formId && fieldName) {
        if (typeof inputValue === 'string') {
          FormStore.updateField(formId, fieldName, newTagsString);
        } else {
          FormStore.updateField(
            formId,
            fieldName,
            newTagsString
              .split(',')
              .map(name => ({ name: name.trim() }) as Tag)
              .filter(tag => tag.name)
          );
        }
      }

      // Return in the same format as input
      if (typeof inputValue === 'string') {
        onChange(newTagsString);
      } else {
        onChange(
          newTagsString
            .split(',')
            .map(name => ({ name: name.trim() }) as Tag)
            .filter(tag => tag.name)
        );
      }
    };

    // Get the current partial tag being typed for search filtering
    let currentPartialTag = '';
    if (currentInputValue) {
      if (currentInputValue.includes(',')) {
        const parts = currentInputValue.split(',');
        currentPartialTag = parts[parts.length - 1].trim();
      } else {
        currentPartialTag = currentInputValue.trim();
      }
    }

    return (
      <div className={className}>
        <Input
          type="text"
          value={currentInputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="bg-white/50 dark:bg-white/5"
        />
        <p className="mt-1 py-1 text-xs text-slate-600 dark:text-slate-400">
          {hint ?? placeholder}
        </p>
        <TagSuggestions
          currentTags={currentInputValue}
          onTagSelect={handleTagSelect}
          onTagsLoaded={() => {}}
          currentPartialTag={currentPartialTag}
        />
      </div>
    );
  }
);

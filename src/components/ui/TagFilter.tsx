'use client';

import { Tag } from 'lucide-react';

import { useId, useState } from 'react';

import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

interface TagFilterProps {
  value: string | null;
  tags: string[];
  onChange: (tag: string | null) => void;
  placeholder: string;
  ariaLabel: string;
  className?: string;
}

/** Searchable tag filter: type to narrow the list, pick a suggestion, clear to show all. */
export function TagFilter({
  value,
  tags,
  onChange,
  placeholder,
  ariaLabel,
  className,
}: TagFilterProps) {
  const listId = useId();
  const [text, setText] = useState(value ?? '');
  const [lastValue, setLastValue] = useState(value);

  if (value !== lastValue) {
    setLastValue(value);
    setText(value ?? '');
  }

  const handleChange = (next: string) => {
    setText(next);
    const trimmed = next.trim().toLowerCase();
    if (!trimmed) {
      onChange(null);
      return;
    }
    const match = tags.find(tag => tag.toLowerCase() === trimmed);
    if (match) onChange(match);
  };

  return (
    <div className={cn('relative w-full', className)}>
      <Tag
        className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <Input
        type="search"
        list={listId}
        value={text}
        onChange={e => handleChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoComplete="off"
        className="w-full pl-9"
      />
      <datalist id={listId}>
        {tags.map(tag => (
          <option key={tag} value={tag} />
        ))}
      </datalist>
    </div>
  );
}

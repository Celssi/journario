'use client';

import { FormEvent } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';

// Define mood options with emojis
export const moods = [
  { value: 'happy', label: 'Happy', emoji: '😊' },
  { value: 'excited', label: 'Excited', emoji: '🤩' },
  { value: 'grateful', label: 'Grateful', emoji: '🙏' },
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'neutral', label: 'Neutral', emoji: '😐' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'anxious', label: 'Anxious', emoji: '😰' },
  { value: 'sad', label: 'Sad', emoji: '😢' },
  { value: 'angry', label: 'Angry', emoji: '😠' },
];

interface JournalEntryFormProps {
  title: string;
  content: string;
  mood: string;
  tags: string;
  error?: string;
  isSubmitting: boolean;
  onSubmit: (e: FormEvent) => Promise<void>;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onMoodChange: (value: string) => void;
  onTagsChange: (value: string) => void;
  submitButtonText: string;
  cancelButtonText: string;
  cancelButtonHref: string;
  isEdit?: boolean;
}

export function JournalEntryForm({
  title,
  content,
  mood,
  tags,
  error,
  isSubmitting,
  onSubmit,
  onTitleChange,
  onContentChange,
  onMoodChange,
  onTagsChange,
  submitButtonText,
  cancelButtonText,
  cancelButtonHref,
  isEdit = false,
}: JournalEntryFormProps) {
  return (
    <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
      <form onSubmit={onSubmit} className="space-y-3 sm:space-y-6">
        <CardContent className="p-2 sm:p-6 flex flex-col gap-4">
          {error && (
            <div className="bg-rose-100/50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-200 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-1"
            >
              Title {isEdit && <span className="text-rose-500">*</span>}
            </label>
            <Input
              id="title"
              type="text"
              value={title}
              onChange={e => onTitleChange(e.target.value)}
              placeholder="Give your entry a title"
              required={isEdit}
              className="bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20"
            />
          </div>

          <div>
            <label
              htmlFor="content"
              className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-1"
            >
              Content <span className="text-rose-500">*</span>
            </label>
            <Textarea
              id="content"
              value={content}
              onChange={e => onContentChange(e.target.value)}
              placeholder="Write your thoughts..."
              rows={10}
              className="bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20 px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-2">
              Mood
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {moods.map(moodOption => (
                <button
                  key={moodOption.value}
                  type="button"
                  onClick={() => onMoodChange(moodOption.value)}
                  className={`py-2 px-3 rounded-md text-sm flex flex-col items-center ${
                    mood === moodOption.value
                      ? 'bg-rose-200/50 dark:bg-rose-200/10 text-rose-700 dark:text-rose-200 ring-2 ring-rose-300 dark:ring-rose-300/20'
                      : 'bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/5'
                  }`}
                >
                  <span className="text-2xl mb-1">{moodOption.emoji}</span>
                  <span>{moodOption.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="tags"
              className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-1"
            >
              Tags
            </label>
            <Input
              id="tags"
              type="text"
              value={tags}
              onChange={e => onTagsChange(e.target.value)}
              placeholder="personal, thoughts, ideas"
              className="bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20"
            />
            <p className="mt-1 text-xs text-rose-600/70 dark:text-rose-200/70">
              Separate tags with commas
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-4 p-6 pt-0">
          <a href={cancelButtonHref}>
            <Button
              type="button"
              variant="outline"
              className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
            >
              {cancelButtonText}
            </Button>
          </a>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-rose-100 hover:bg-rose-200 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-700 dark:text-rose-200"
          >
            {isSubmitting ? 'Saving...' : submitButtonText}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

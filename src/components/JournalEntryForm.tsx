'use client';

import { observer } from 'mobx-react-lite';

import { FormEvent, useEffect, useState } from 'react';

import { TagInput } from '@/components/TagInput';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { Textarea } from '@/components/ui/Textarea';
import { Tag } from '@/models/tag';
import { ErrorStore, FormStore, UIStore } from '@/stores';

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
  onSubmitAction: (e: FormEvent) => Promise<void | null | string>;
  onTitleChangeAction: (value: string) => void;
  onContentChangeAction: (value: string) => void;
  onMoodChangeAction: (value: string) => void;
  onTagsChangeAction: (value: string | Tag[]) => void;
  submitButtonText: string;
  cancelButtonText: string;
  cancelButtonHref: string;
  isEdit?: boolean;
  formId?: string; // Add formId to use with FormStore
}

export const JournalEntryForm = observer(
  ({
    title,
    content,
    mood,
    tags,
    error,
    isSubmitting,
    onSubmitAction,
    onTitleChangeAction,
    onContentChangeAction,
    onMoodChangeAction,
    onTagsChangeAction,
    submitButtonText,
    cancelButtonText,
    cancelButtonHref,
    isEdit = false,
    formId,
  }: JournalEntryFormProps) => {
    const [showLimitDialog, setShowLimitDialog] = useState(false);

    // Initialize the form in the FormStore if formId is provided
    useEffect(() => {
      if (formId) {
        FormStore.initForm(formId, {
          title,
          content,
          mood,
          tags,
          isSubmitting: false,
        });
      }
    }, [formId, title, content, mood, tags]);

    // Handle form submission that synchronizes with FormStore
    const handleSubmit = async (e: FormEvent) => {
      e.preventDefault();

      if (formId) {
        FormStore.setSubmitting(formId, true);
        UIStore.setLoading(`journalForm_${formId}`, true);
      }

      try {
        const result = await onSubmitAction(e);
        // Check if we hit a limit
        if (result === 'limit-reached') {
          setShowLimitDialog(true);
        }
      } catch (err) {
        // Use ErrorStore to handle errors
        const error = err instanceof Error ? err.message : 'Failed to submit journal entry';
        ErrorStore.addError(error, 'JournalEntryForm', 'error');

        if (formId) {
          // Set error in the form
          FormStore.setError(formId, 'form', error);
        }
      } finally {
        if (formId) {
          FormStore.setSubmitting(formId, false);
          UIStore.setLoading(`journalForm_${formId}`, false);
        }
      }
    };

    // Handlers that update both local state via props and FormStore if available
    const handleTitleChange = (value: string) => {
      onTitleChangeAction(value);
      if (formId) {
        FormStore.updateField(formId, 'title', value);
      }
    };

    const handleContentChange = (value: string) => {
      onContentChangeAction(value);
      if (formId) {
        FormStore.updateField(formId, 'content', value);
      }
    };

    const handleMoodChange = (value: string) => {
      onMoodChangeAction(value);
      if (formId) {
        FormStore.updateField(formId, 'mood', value);
      }
    };

    const handleTagsChange = (value: string | Tag[]) => {
      onTagsChangeAction(value);
      if (formId) {
        FormStore.updateJournalTags(formId, value);
      }
    };

    // Use either the direct prop or the value from FormStore
    const getFormValue = (
      field: string,
      defaultValue: string | number | boolean | string[] | Tag[]
    ) => {
      if (formId) {
        const value = FormStore.getField(formId, field);
        return value !== undefined ? value : defaultValue;
      }
      return defaultValue;
    };

    // Get form values, preferring FormStore if formId is available
    const formTitle = getFormValue('title', title) as string;
    const formContent = getFormValue('content', content) as string;
    const formMood = getFormValue('mood', mood) as string;
    const formTags = getFormValue('tags', tags) as string | Tag[];
    const formError = error || (formId ? FormStore.getField(formId, 'error') : '');
    const formIsSubmitting =
      isSubmitting || (formId ? UIStore.isLoading(`journalForm_${formId}`) : false);

    return (
      <>
        <SubscriptionLimitDialog
          isOpen={showLimitDialog}
          onClose={() => setShowLimitDialog(false)}
          limitType="journal"
        />
        <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
            <CardContent className="p-2 sm:p-6 flex flex-col gap-4">
              {typeof formError === 'string' && formError && (
                <div className="bg-rose-100/50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-200 p-3 rounded-lg text-sm">
                  {formError}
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
                  value={formTitle}
                  onChange={e => handleTitleChange(e.target.value)}
                  placeholder="Give your entry a title"
                  required={isEdit}
                  className="bg-white/90 dark:bg-white/5 border-rose-300 dark:border-rose-200/10 focus:border-rose-400 dark:focus:border-rose-300/20 text-rose-800 dark:text-rose-200 placeholder-rose-600 dark:placeholder-rose-300/50"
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
                  value={formContent}
                  onChange={e => handleContentChange(e.target.value)}
                  placeholder="Write your thoughts..."
                  rows={10}
                  className="bg-white/90 dark:bg-white/5 border-rose-300 dark:border-rose-200/10 focus:border-rose-400 dark:focus:border-rose-300/20 text-rose-800 dark:text-rose-200 placeholder-rose-600 dark:placeholder-rose-300/50 px-3 py-2"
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
                      onClick={() => handleMoodChange(moodOption.value)}
                      className={`py-2 px-3 rounded-md text-sm flex flex-col items-center ${
                        formMood === moodOption.value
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
                <TagInput
                  value={formTags}
                  onChange={handleTagsChange}
                  placeholder="personal, thoughts, ideas"
                  formId={formId}
                  fieldName="tags"
                />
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
                disabled={formIsSubmitting}
                className="bg-rose-100 hover:bg-rose-200 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-700 dark:text-rose-200"
              >
                {formIsSubmitting ? 'Saving...' : submitButtonText}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </>
    );
  }
);

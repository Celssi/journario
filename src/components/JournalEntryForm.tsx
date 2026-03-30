'use client';

import { observer } from 'mobx-react-lite';

import { FormEvent, useEffect, useState } from 'react';

import { TagInput } from '@/components/TagInput';
import { TiptapEditor } from '@/components/TiptapEditor';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { Tag } from '@/models/tag';
import { ErrorStore, FormStore, UIStore } from '@/stores';

// Define mood options with emojis
export const moods = [
  { value: 'happy', emoji: '😊' },
  { value: 'excited', emoji: '🤩' },
  { value: 'grateful', emoji: '🙏' },
  { value: 'calm', emoji: '😌' },
  { value: 'neutral', emoji: '😐' },
  { value: 'tired', emoji: '😴' },
  { value: 'anxious', emoji: '😰' },
  { value: 'sad', emoji: '😢' },
  { value: 'angry', emoji: '😠' },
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
    const { t } = useTranslation();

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
        <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
            <CardContent className="p-2 sm:p-6 flex flex-col gap-4">
              {typeof formError === 'string' && formError && (
                <div className="bg-earth-secondary/20 dark:bg-earth-secondary-dark/20 text-earth-secondary-dark dark:text-earth-secondary p-3 rounded-lg text-sm">
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
                >
                  {t('app.journal.new.title')} {isEdit && <span className="text-earth-secondary">*</span>}
                </label>
                <Input
                  id="title"
                  type="text"
                  value={formTitle}
                  onChange={e => handleTitleChange(e.target.value)}
                  placeholder={t('app.journal.new.titlePlaceholder')}
                  required={isEdit}
                  className="bg-white/90 dark:bg-white/5 text-gray-800 dark:text-gray-200"
                />
              </div>

              <div>
                <label
                  htmlFor="content"
                  className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
                >
                  {t('app.journal.new.content')} <span className="text-earth-secondary">*</span>
                </label>
                <TiptapEditor
                  value={formContent}
                  onChange={handleContentChange}
                  className="bg-white/90 dark:bg-white/5 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 rounded-md min-h-[250px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-2">
                  {t('app.journal.new.mood')}
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                  {moods.map(moodOption => (
                    <button
                      key={moodOption.value}
                      type="button"
                      onClick={() => handleMoodChange(moodOption.value)}
                      className={`py-2 px-3 rounded-md text-sm flex flex-col items-center transition-colors ${
                        formMood === moodOption.value
                          ? 'bg-earth-primary/20 dark:bg-earth-primary-dark/20 text-earth-primary dark:text-earth-primary-dark ring-2 ring-earth-primary/40 dark:ring-earth-primary-dark/30'
                          : 'bg-white/50 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-earth-surface/50 dark:hover:bg-earth-surface-dark/50'
                      }`}
                    >
                      <span className="text-2xl mb-1">{moodOption.emoji}</span>
                      <span>{t(`app.journal.moods.${moodOption.value}`)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="tags"
                  className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
                >
                  {t('app.journal.new.tags')}
                </label>
                <TagInput
                  value={formTags}
                  onChange={handleTagsChange}
                  placeholder={t('app.journal.new.tagsPlaceholder')}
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
                  className="border-earth-primary/30 hover:border-earth-primary/50 text-earth-primary dark:text-earth-primary-dark"
                >
                  {cancelButtonText}
                </Button>
              </a>
              <Button type="submit" disabled={formIsSubmitting}>
                {formIsSubmitting ? t('app.journal.new.saving') : submitButtonText}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </>
    );
  }
);

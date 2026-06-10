'use client';

import { observer } from 'mobx-react-lite';

import { FormEvent, useEffect, useState } from 'react';

import { TagInput } from '@/components/TagInput';
import { TiptapEditor } from '@/components/TiptapEditor';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTodayDateString } from '@/hooks/useTodayDateString';
import { useTranslation } from '@/hooks/useTranslation';
import { Tag } from '@/models/tag';
import { ErrorStore, FormStore, UIStore } from '@/stores';

// Define mood options with emojis
const moods = [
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
  formId?: string;
  entryDate?: string;
  onEntryDateChange?: (value: string) => void;
  inModal?: boolean;
  onCancelClick?: () => void;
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
    entryDate,
    onEntryDateChange,
    inModal = false,
    onCancelClick,
  }: JournalEntryFormProps) => {
    const today = useTodayDateString();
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
        const error = err instanceof Error ? err.message : t('app.journal.new.errors.saveError');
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
        <div className={inModal ? '' : undefined}>
          <Card variant={inModal ? 'embedded' : 'default'}>
            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
              <CardContent
                className={inModal ? 'p-0 flex flex-col gap-5' : 'p-3 sm:p-6 flex flex-col gap-5'}
              >
                {typeof formError === 'string' && formError && (
                  <FormErrorAlert>{formError}</FormErrorAlert>
                )}

                <div>
                  <Label htmlFor="title" className="mb-1.5">
                    {t('app.journal.new.titleLabel')}{' '}
                    {isEdit && <span className="text-red-500">*</span>}
                  </Label>
                  <Input
                    id="title"
                    type="text"
                    value={formTitle}
                    onChange={e => handleTitleChange(e.target.value)}
                    placeholder={t('app.journal.new.titlePlaceholder')}
                    required={isEdit}
                    fullWidth
                  />
                </div>

                <div>
                  <Label className="mb-1.5">
                    {t('app.journal.new.content')} <span className="text-red-500">*</span>
                  </Label>
                  <TiptapEditor
                    value={formContent}
                    onChange={handleContentChange}
                    className="min-h-[250px] overflow-hidden rounded-lg border border-slate-300 bg-white text-slate-900 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus-within:border-blue-400 dark:focus-within:ring-blue-400/20"
                  />
                </div>

                <div>
                  <Label className="mb-2">{t('app.journal.new.mood')}</Label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-2">
                    {moods.map(moodOption => (
                      <button
                        key={moodOption.value}
                        type="button"
                        onClick={() => handleMoodChange(moodOption.value)}
                        className={`py-2.5 px-2 rounded-lg text-xs flex flex-col items-center gap-1 transition-all duration-200 ${
                          formMood === moodOption.value
                            ? 'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 ring-2 ring-blue-500/30 dark:ring-blue-400/30'
                            : 'bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/8'
                        }`}
                      >
                        <span className="text-2xl">{moodOption.emoji}</span>
                        <span className="leading-tight">
                          {t(`app.journal.moods.${moodOption.value}`)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="mb-1.5">{t('app.journal.new.tags')}</Label>
                  <TagInput
                    value={formTags}
                    onChange={handleTagsChange}
                    placeholder={t('app.journal.new.tagsPlaceholder')}
                    formId={formId}
                    fieldName="tags"
                  />
                </div>

                {!isEdit && onEntryDateChange && (
                  <div>
                    <Label htmlFor="entryDate" className="mb-1.5">
                      {t('app.journal.new.entryDate')}
                    </Label>
                    <Input
                      id="entryDate"
                      type="date"
                      value={entryDate || ''}
                      onChange={e => onEntryDateChange(e.target.value)}
                      max={today || undefined}
                      fullWidth
                      className="[color-scheme:light_dark]"
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t('app.journal.new.entryDateHint')}
                    </p>
                  </div>
                )}
              </CardContent>

              <CardFooter
                className={
                  inModal ? 'flex justify-end gap-3 pt-4' : 'flex justify-end gap-3 p-6 pt-0'
                }
              >
                {onCancelClick ? (
                  <Button type="button" variant="outline" onClick={onCancelClick}>
                    {cancelButtonText}
                  </Button>
                ) : (
                  <a href={cancelButtonHref}>
                    <Button type="button" variant="outline">
                      {cancelButtonText}
                    </Button>
                  </a>
                )}
                <Button type="submit" disabled={formIsSubmitting}>
                  {formIsSubmitting ? t('app.journal.new.saving') : submitButtonText}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </>
    );
  }
);

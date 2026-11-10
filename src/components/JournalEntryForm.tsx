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
import i18n from '@/i18n/config';
import { moodOptions } from '@/lib/moods';
import { Tag } from '@/models/tag';
import { ErrorStore, FormStore, UIStore } from '@/stores';
import { toDateLocale } from '@/utils/dateLocale';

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

function JournalEntryFormFooter({
  inModal,
  onCancelClick,
  cancelButtonHref,
  cancelButtonText,
  formIsSubmitting,
  submitButtonText,
  savingLabel,
}: {
  inModal: boolean;
  onCancelClick?: () => void;
  cancelButtonHref: string;
  cancelButtonText: string;
  formIsSubmitting: boolean;
  submitButtonText: string;
  savingLabel: string;
}) {
  return (
    <CardFooter
      className={
        inModal
          ? 'sticky bottom-0 z-10 -mx-4 -mb-4 flex justify-end gap-3 border-t border-gray-200 bg-white px-4 py-3 sm:-mx-6 sm:-mb-6 sm:px-6 dark:border-gray-800 dark:bg-slate-800'
          : 'flex justify-end gap-3 p-6 pt-0'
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
        {formIsSubmitting ? savingLabel : submitButtonText}
      </Button>
    </CardFooter>
  );
}

function JournalMoodPicker({
  value,
  onChange,
  t,
}: {
  value: string;
  onChange: (value: string) => void;
  t: (key: string) => string;
}) {
  return (
    <div>
      <Label className="mb-2">{t('app.journal.new.mood')}</Label>
      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-2">
        {moodOptions.map(moodOption => (
          <button
            key={moodOption.value}
            type="button"
            onClick={() => onChange(moodOption.value)}
            className={`py-2.5 px-2 rounded-lg text-xs flex flex-col items-center gap-1 transition-colors duration-200 ${
              value === moodOption.value
                ? 'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 ring-2 ring-blue-500/30 dark:ring-blue-400/30'
                : 'bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/8'
            }`}
          >
            <span className="text-2xl">{moodOption.emoji}</span>
            <span className="leading-tight">{t(`app.journal.moods.${moodOption.value}`)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function useJournalEntryFormSync({
  formId,
  title,
  content,
  mood,
  tags,
  error,
  isSubmitting,
  onTitleChangeAction,
  onContentChangeAction,
  onMoodChangeAction,
  onTagsChangeAction,
}: {
  formId?: string;
  title: string;
  content: string;
  mood: string;
  tags: string;
  error?: string;
  isSubmitting: boolean;
  onTitleChangeAction: (value: string) => void;
  onContentChangeAction: (value: string) => void;
  onMoodChangeAction: (value: string) => void;
  onTagsChangeAction: (value: string | Tag[]) => void;
}) {
  useEffect(() => {
    if (!formId) return;
    FormStore.initForm(formId, {
      title,
      content,
      mood,
      tags,
      isSubmitting: false,
    });
  }, [formId, title, content, mood, tags]);

  const handleTitleChange = (value: string) => {
    onTitleChangeAction(value);
    if (formId) FormStore.updateField(formId, 'title', value);
  };

  const handleContentChange = (value: string) => {
    onContentChangeAction(value);
    if (formId) FormStore.updateField(formId, 'content', value);
  };

  const handleMoodChange = (value: string) => {
    onMoodChangeAction(value);
    if (formId) FormStore.updateField(formId, 'mood', value);
  };

  const handleTagsChange = (value: string | Tag[]) => {
    onTagsChangeAction(value);
    if (formId) FormStore.updateJournalTags(formId, value);
  };

  const storeTitle = formId ? FormStore.getField(formId, 'title') : undefined;
  const storeContent = formId ? FormStore.getField(formId, 'content') : undefined;
  const storeMood = formId ? FormStore.getField(formId, 'mood') : undefined;
  const storeTags = formId ? FormStore.getField(formId, 'tags') : undefined;
  const storeError = formId ? FormStore.getField(formId, 'error') : undefined;

  return {
    handleTitleChange,
    handleContentChange,
    handleMoodChange,
    handleTagsChange,
    formTitle: (storeTitle ?? title) as string,
    formContent: (storeContent ?? content) as string,
    formMood: (storeMood ?? mood) as string,
    formTags: (storeTags ?? tags) as string | Tag[],
    formError: error || storeError || '',
    formIsSubmitting: isSubmitting || (formId ? UIStore.isLoading(`journalForm_${formId}`) : false),
  };
}

function JournalEntryDateField({
  entryDate,
  today,
  onEntryDateChange,
  label,
  hint,
}: {
  entryDate?: string;
  today: string;
  onEntryDateChange: (value: string) => void;
  label: string;
  hint: string;
}) {
  return (
    <div>
      <Label htmlFor="entryDate" className="mb-1.5">
        {label}
      </Label>
      <Input
        id="entryDate"
        type="date"
        lang={toDateLocale(i18n.language)}
        value={entryDate || ''}
        onChange={e => onEntryDateChange(e.target.value)}
        max={today || undefined}
        fullWidth
        className="[color-scheme:light_dark]"
      />
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{hint}</p>
    </div>
  );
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
    const {
      handleTitleChange,
      handleContentChange,
      handleMoodChange,
      handleTagsChange,
      formTitle,
      formContent,
      formMood,
      formTags,
      formError,
      formIsSubmitting,
    } = useJournalEntryFormSync({
      formId,
      title,
      content,
      mood,
      tags,
      error,
      isSubmitting,
      onTitleChangeAction,
      onContentChangeAction,
      onMoodChangeAction,
      onTagsChangeAction,
    });

    const handleSubmit = async (e: FormEvent) => {
      e.preventDefault();

      if (formId) {
        FormStore.setSubmitting(formId, true);
        UIStore.setLoading(`journalForm_${formId}`, true);
      }

      try {
        const result = await onSubmitAction(e);
        if (result === 'limit-reached') {
          setShowLimitDialog(true);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : t('app.journal.new.errors.saveError');
        ErrorStore.addError(message, 'JournalEntryForm', 'error');
        if (formId) {
          FormStore.setError(formId, 'form', message);
        }
      } finally {
        if (formId) {
          FormStore.setSubmitting(formId, false);
          UIStore.setLoading(`journalForm_${formId}`, false);
        }
      }
    };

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
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      ({t('app.journal.new.optional')})
                    </span>
                  </Label>
                  <Input
                    id="title"
                    type="text"
                    value={formTitle}
                    onChange={e => handleTitleChange(e.target.value)}
                    placeholder={t('app.journal.new.titlePlaceholder')}
                    fullWidth
                  />
                </div>

                <div>
                  <Label id="journal-content-label" className="mb-1.5">
                    {t('app.journal.new.content')} <span className="text-red-500">*</span>
                  </Label>
                  <TiptapEditor
                    ariaLabelledBy="journal-content-label"
                    ariaLabel={t('app.journal.new.content')}
                    required
                    value={formContent}
                    onChange={handleContentChange}
                    className="min-h-[250px] overflow-hidden rounded-lg border border-slate-300 bg-white text-slate-900 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus-within:border-blue-400 dark:focus-within:ring-blue-400/20"
                  />
                </div>

                <JournalMoodPicker value={formMood} onChange={handleMoodChange} t={t} />

                <div>
                  <Label className="mb-1.5">{t('app.journal.new.tags')}</Label>
                  <TagInput
                    value={formTags}
                    onChange={handleTagsChange}
                    placeholder={t('app.journal.new.tagsPlaceholder')}
                    hint={t('app.journal.new.tagsHint')}
                    formId={formId}
                    fieldName="tags"
                  />
                </div>

                {!isEdit && onEntryDateChange && (
                  <JournalEntryDateField
                    entryDate={entryDate}
                    today={today}
                    onEntryDateChange={onEntryDateChange}
                    label={t('app.journal.new.entryDate')}
                    hint={t('app.journal.new.entryDateHint')}
                  />
                )}
              </CardContent>

              <JournalEntryFormFooter
                inModal={inModal}
                onCancelClick={onCancelClick}
                cancelButtonHref={cancelButtonHref}
                cancelButtonText={cancelButtonText}
                formIsSubmitting={formIsSubmitting}
                submitButtonText={submitButtonText}
                savingLabel={t('app.journal.new.saving')}
              />
            </form>
          </Card>
        </div>
      </>
    );
  }
);

import { makeAutoObservable } from 'mobx';

import { Tag } from '@/models/tag';

import ErrorStore from './ErrorStore';

// Generic form state that can be extended for specific forms
interface FormState {
  [key: string]: unknown;
  errors?: { [key: string]: string };
  isSubmitting?: boolean;
}

class FormStoreClass {
  // Store forms by their unique identifiers
  forms: { [formId: string]: FormState } = {};

  constructor() {
    makeAutoObservable(this);
  }

  // Initialize a form with default values
  initForm(formId: string, initialState: FormState) {
    if (!this.forms[formId]) {
      this.forms[formId] = {
        ...initialState,
        errors: {},
        isSubmitting: false,
      };
    }
  }

  // Update a specific field in a form
  updateField(formId: string, field: string, value: unknown) {
    if (this.forms[formId]) {
      this.forms[formId] = {
        ...this.forms[formId],
        [field]: value,
      };
    }
  }

  // Get a field value
  getField(formId: string, field: string) {
    return this.forms[formId]?.[field];
  }

  // Set an error for a specific field
  setError(formId: string, field: string, error: string) {
    if (this.forms[formId]) {
      const errors = { ...(this.forms[formId].errors || {}) };
      errors[field] = error;
      this.forms[formId].errors = errors;

      // Also add to ErrorStore with context
      if (error) {
        ErrorStore.addError(error, `Form-${formId}-${field}`, 'error');
      }
    }
  }

  // Set submission status
  setSubmitting(formId: string, isSubmitting: boolean) {
    if (this.forms[formId]) {
      this.forms[formId].isSubmitting = isSubmitting;
    }
  }

  // For journal forms specifically to handle tag input
  updateJournalTags(formId: string, tags: Tag[] | string) {
    this.updateField(formId, 'tags', tags);
  }
}

const FormStore = new FormStoreClass();
export default FormStore;

import { makeAutoObservable } from 'mobx';

interface ErrorItem {
  id: string;
  message: string;
  timestamp: number;
  context?: string;
  severity: 'error' | 'warning' | 'info';
  handled: boolean;
}

class ErrorStoreClass {
  errors: ErrorItem[] = [];

  constructor() {
    makeAutoObservable(this);
  }

  addError(message: string, context?: string, severity: 'error' | 'warning' | 'info' = 'error') {
    console.log(`Adding ${severity} message: ${message} (${context})`); // Debug log
    const id = `error_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
    this.errors.push({
      id,
      message,
      timestamp: Date.now(),
      context,
      severity,
      handled: false,
    });

    // Return error ID so it can be referenced later
    return id;
  }
}

const ErrorStore = new ErrorStoreClass();
export default ErrorStore;

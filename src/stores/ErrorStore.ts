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

  markAsHandled(id: string) {
    const error = this.errors.find(e => e.id === id);
    if (error) {
      error.handled = true;
    }
  }

  // Get all unhandled errors
  get unhandledErrors(): ErrorItem[] {
    return this.errors.filter(e => !e.handled).sort((a, b) => b.timestamp - a.timestamp);
  }
}

const ErrorStore = new ErrorStoreClass();
export default ErrorStore;

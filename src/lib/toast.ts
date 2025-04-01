import { ToastOptions, TypeOptions, toast } from 'react-toastify';


// Default toast configuration
const defaultOptions: ToastOptions = {
  position: 'bottom-right',
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

/**
 * Show a toast notification
 * @param message Message to display
 * @param type Toast type (success, error, info, warning)
 * @param options Optional toast configuration
 */
export const showToast = (
  message: string,
  type: TypeOptions = 'success',
  options?: ToastOptions
) => {
  toast(message, {
    ...defaultOptions,
    ...options,
    type,
  });
};

// Convenience methods
export const showSuccess = (message: string, options?: ToastOptions) =>
  showToast(message, 'success', options);

export const showError = (message: string, options?: ToastOptions) =>
  showToast(message, 'error', options);

export const showInfo = (message: string, options?: ToastOptions) =>
  showToast(message, 'info', options);

export const showWarning = (message: string, options?: ToastOptions) =>
  showToast(message, 'warning', options);

'use client';

import { ToastContainer } from 'react-toastify';

import { useTheme } from '@/context/ThemeContext';

export function ToastContainerWrapper() {
  const { theme } = useTheme();
  const toastTheme = theme === 'dark' ? 'dark' : 'light';

  return (
    <ToastContainer
      position="bottom-right"
      autoClose={5000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={toastTheme}
    />
  );
}

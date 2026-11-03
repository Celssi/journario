'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

import React from 'react';

import { useTranslation } from '@/hooks/useTranslation';

import { Button } from './Button';

interface ConfirmModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  onCancel?: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  children?: React.ReactNode;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onOpenChange,
  onConfirm,
  onCancel,
  title,
  description,
  confirmText,
  cancelText,
  variant = 'danger',
  children,
}) => {
  const { t } = useTranslation();

  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onOpenChange(false);
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          background: 'bg-red-50 dark:bg-red-950/90',
          border: 'border-red-300 dark:border-red-800',
          confirmButton: 'bg-red-600 hover:bg-red-700 text-white font-medium',
          icon: 'text-red-600 dark:text-red-400',
          title: 'text-red-800 dark:text-red-200',
          description: 'text-red-700/90 dark:text-red-300/90',
        };
      case 'warning':
        return {
          background: 'bg-amber-50 dark:bg-amber-950/90',
          border: 'border-amber-300 dark:border-amber-800',
          confirmButton: 'bg-amber-600 hover:bg-amber-700 text-white font-medium',
          icon: 'text-amber-600 dark:text-amber-400',
          title: 'text-amber-800 dark:text-amber-200',
          description: 'text-amber-700/90 dark:text-amber-300/90',
        };
      case 'info':
      default:
        return {
          background: 'bg-blue-50 dark:bg-blue-950/90',
          border: 'border-blue-300 dark:border-blue-800',
          confirmButton: 'bg-blue-600 hover:bg-blue-700 text-white font-medium',
          icon: 'text-blue-600 dark:text-blue-400',
          title: 'text-blue-800 dark:text-blue-200',
          description: 'text-blue-700/90 dark:text-blue-300/90',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 transition-opacity duration-200" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-50 transform -translate-x-1/2 -translate-y-1/2 
            ${styles.background} p-7 shadow-2xl rounded-xl border-2 ${styles.border} w-full max-w-md 
            max-h-[85vh] overflow-y-auto transition-all duration-200 ease-out scale-100`}
        >
          <div className="flex flex-col space-y-5">
            <div className="flex justify-between items-start">
              <Dialog.Title className={`text-xl font-bold ${styles.title}`}>{title}</Dialog.Title>
              <Dialog.Close asChild>
                <Button
                  variant="text"
                  size="sm"
                  className="h-10 w-10 rounded-full -mr-2 -mt-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100/50 
                  dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <X className="h-6 w-6" />
                </Button>
              </Dialog.Close>
            </div>
            <Dialog.Description
              className={`text-base ${styles.description || 'text-gray-600 dark:text-gray-300'}`}
            >
              {description}
            </Dialog.Description>
            {children && <div className="mt-3">{children}</div>}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                className="px-5 py-2.5 text-sm font-medium"
              >
                {cancelText || t('common.cancel')}
              </Button>
              <Button
                className={`${styles.confirmButton} px-5 py-2.5 text-sm shadow-sm`}
                size="sm"
                onClick={handleConfirm}
              >
                {confirmText || t('common.confirm')}
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

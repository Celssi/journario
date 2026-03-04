'use client';

import React, { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'outlined' | 'filled';
}

export function Card({ className, children, variant = 'default', ...props }: CardProps) {
  const variantStyles = {
    default:
      'bg-earth-surface dark:bg-earth-surface-dark backdrop-blur-sm border border-earth-primary/20 dark:border-earth-primary-dark/20 shadow-lg hover:shadow-xl transition-all duration-300',
    outlined:
      'border-2 border-earth-primary/30 dark:border-earth-primary-dark/30 bg-transparent hover:bg-earth-primary/5 dark:hover:bg-earth-primary-dark/5 transition-colors duration-200',
    filled:
      'bg-earth-surface dark:bg-earth-surface-dark shadow-md hover:shadow-lg transition-all duration-300',
  };

  return (
    <div
      className={cn('rounded-lg p-4 backdrop-blur-sm', variantStyles[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CardHeader({ className, children, ...props }: CardHeaderProps) {
  return (
    <div className={cn('mb-2 flex flex-col space-y-1.5', className)} {...props}>
      {children}
    </div>
  );
}

interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
}

export function CardTitle({ className, children, ...props }: CardTitleProps) {
  return (
    <h3
      className={cn('text-lg font-semibold text-gray-900 dark:text-gray-100', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CardContent({ className, children, ...props }: CardContentProps) {
  return (
    <div className={cn('pt-0', className)} {...props}>
      {children}
    </div>
  );
}

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div className={cn('flex items-center pt-4', className)} {...props}>
      {children}
    </div>
  );
}

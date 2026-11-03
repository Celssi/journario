'use client';

import React, { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'outlined' | 'filled' | 'embedded';
}

const variantStyles = {
  default:
    'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/[0.06] shadow-[0_1px_2px_rgb(12_18_22_/_0.04),0_4px_16px_-6px_rgb(12_18_22_/_0.08)] dark:shadow-[0_1px_0_rgb(255_255_255_/_0.03)_inset,0_8px_24px_-12px_rgb(0_0_0_/_0.6)] transition-shadow duration-200',
  outlined:
    'border border-slate-200 dark:border-slate-700 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors duration-200',
  filled: 'bg-slate-50 dark:bg-slate-800 shadow-sm',
  embedded: 'border-0 bg-transparent p-0 shadow-none dark:bg-transparent',
};

export function Card({ className, children, variant = 'default', ...props }: CardProps) {
  return (
    <div className={cn('rounded-2xl p-4 sm:p-5', variantStyles[variant], className)} {...props}>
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
      className={cn('text-lg font-semibold text-slate-900 dark:text-slate-100', className)}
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

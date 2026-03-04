'use client';

import { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  variant?: 'default' | 'muted' | 'large';
  as?: 'p' | 'span' | 'div';
}

export function Text({
  className,
  variant = 'default',
  as: Component = 'p',
  children,
  ...props
}: TextProps) {
  const variantStyles = {
    default: 'text-gray-600 dark:text-gray-300 leading-relaxed mb-8',
    muted: 'text-gray-500 dark:text-gray-300 text-sm leading-relaxed',
    large: 'text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-8',
  };

  return (
    <Component className={cn(variantStyles[variant], className)} {...props}>
      {children}
    </Component>
  );
}

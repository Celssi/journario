import type { HTMLAttributes, LabelHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export const labelClassName = 'block text-sm font-medium text-slate-700 dark:text-slate-300';

type LabelAsLabel = LabelHTMLAttributes<HTMLLabelElement> & {
  htmlFor: string;
};

type LabelAsSpan = HTMLAttributes<HTMLSpanElement> & {
  htmlFor?: undefined;
};

export type LabelProps = LabelAsLabel | LabelAsSpan;

export function Label(props: LabelProps) {
  const { className, children, ...rest } = props;
  const merged = cn(labelClassName, className);

  if ('htmlFor' in rest && rest.htmlFor !== undefined) {
    const { htmlFor, ...labelProps } = rest as LabelAsLabel;
    return (
      <label htmlFor={htmlFor} className={merged} {...labelProps}>
        {children}
      </label>
    );
  }

  return (
    <span className={merged} {...(rest as HTMLAttributes<HTMLSpanElement>)}>
      {children}
    </span>
  );
}

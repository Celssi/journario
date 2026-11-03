import Image from 'next/image';

import { cn } from '@/lib/utils';

interface BrandMarkProps {
  size?: number;
  className?: string;
  priority?: boolean;
}

/** Journario hedgehog mark (rounded cream square). Decorative: pair it with the wordmark. */
export function BrandMark({ size = 36, className, priority = false }: BrandMarkProps) {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      aria-hidden
      width={size}
      height={size}
      priority={priority}
      className={cn(
        'shrink-0 rounded-[22%] shadow-sm ring-1 ring-black/5 dark:ring-white/10',
        className
      )}
    />
  );
}

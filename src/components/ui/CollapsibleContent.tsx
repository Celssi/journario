'use client';

import parse from 'html-react-parser';

import { useLayoutEffect, useRef, useState } from 'react';

import { useTranslation } from '@/hooks/useTranslation';
import { sanitizeHtml } from '@/lib/sanitizeHtml';

interface CollapsibleContentProps {
  content: string;
  maxHeight?: string;
  className?: string;
  showMoreText?: string;
  showLessText?: string;
  buttonClassName?: string;
}

export function CollapsibleContent({
  content,
  maxHeight = 'max-h-24',
  className = '',
  showMoreText,
  showLessText,
  buttonClassName = 'mt-1 text-xs font-medium hover:underline',
}: CollapsibleContentProps) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    // Debounce function to prevent too many updates
    let timeoutId: NodeJS.Timeout;

    // Check if content overflows the container
    const checkOverflow = () => {
      clearTimeout(timeoutId);

      timeoutId = setTimeout(() => {
        if (contentRef.current) {
          // Compare scrollHeight (total content height) with clientHeight (visible height)
          setHasOverflow(contentRef.current.scrollHeight > contentRef.current.clientHeight + 5);
        }
      }, 50);
    };

    // Initial check
    checkOverflow();

    // Add event listener for window resize
    window.addEventListener('resize', checkOverflow);

    // Cleanup
    return () => {
      window.removeEventListener('resize', checkOverflow);
      clearTimeout(timeoutId);
    };
  }, []);

  // Run overflow check when content changes
  useLayoutEffect(() => {
    if (!content) return;

    // Small delay to ensure DOM is updated
    const timeoutId = setTimeout(() => {
      if (contentRef.current) {
        setHasOverflow(contentRef.current.scrollHeight > contentRef.current.clientHeight + 5);
      }
    }, 50);

    return () => clearTimeout(timeoutId);
  }, [content, content.length]);

  return (
    <div className="relative">
      <div
        ref={contentRef}
        className={`overflow-hidden transition-all duration-300 ${
          isExpanded ? 'max-h-full' : maxHeight
        } ${hasOverflow && !isExpanded ? 'mask-bottom-fade' : ''} ${className}`}
      >
        {parse(sanitizeHtml(content))}
      </div>
      {hasOverflow && (
        <button
          type="button"
          onClick={e => {
            e.preventDefault();
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className={buttonClassName}
        >
          {isExpanded
            ? (showLessText ?? t('common.showLess'))
            : (showMoreText ?? t('common.showMore'))}
        </button>
      )}
    </div>
  );
}

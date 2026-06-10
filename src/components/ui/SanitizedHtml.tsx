import parse from 'html-react-parser';

import { sanitizeHtml } from '@/lib/sanitizeHtml';

interface SanitizedHtmlProps {
  html: string;
  className?: string;
}

export function SanitizedHtml({ html, className }: SanitizedHtmlProps) {
  if (!html) return null;

  return <div className={className}>{parse(sanitizeHtml(html))}</div>;
}

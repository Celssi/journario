import { buttonClassName } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';

interface PatreonButtonProps {
  className?: string;
}

export default function PatreonButton({ className = '' }: PatreonButtonProps) {
  const { t } = useTranslation();

  return (
    // Plain <a> on purpose: /api/auth/patreon redirects to Patreon OAuth, so a Next <Link>
    // prefetch (RSC fetch) would hit Patreon cross-origin and log CORS / ERR_FAILED errors.
    // eslint-disable-next-line next/no-html-link-for-pages -- API route (OAuth redirect), not a page
    <a
      href="/api/auth/patreon"
      className={buttonClassName(
        'primary',
        'md',
        cn('w-full flex items-center justify-center gap-2', className)
      )}
    >
      <svg
        aria-hidden
        className="h-5 w-5 text-[#FF424D]"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M14.82 2.41c3.96 0 7.18 3.24 7.18 7.21 0 3.96-3.22 7.18-7.18 7.18-3.97 0-7.21-3.22-7.21-7.18 0-3.97 3.24-7.21 7.21-7.21M2 21.6h3.5V2.41H2V21.6z" />
      </svg>
      <span>{t('pricing.connectPatreon')}</span>
    </a>
  );
}

import Link from "next/link";

interface PatreonButtonProps {
  className?: string;
}

export default function PatreonButton({ className = "" }: PatreonButtonProps) {
  return (
    <Link
      href="/api/auth/patreon"
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 ${className}`}
    >
      <svg
        className="h-5 w-5 text-[#FF424D]"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M14.82 2.41c3.96 0 7.18 3.24 7.18 7.21 0 3.96-3.22 7.18-7.18 7.18-3.97 0-7.21-3.22-7.21-7.18 0-3.97 3.24-7.21 7.21-7.21M2 21.6h3.5V2.41H2V21.6z" />
      </svg>
      <span>Connect with Patreon</span>
    </Link>
  );
}


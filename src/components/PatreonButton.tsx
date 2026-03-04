import Link from "next/link";
import { cn } from "@/lib/utils";

interface PatreonButtonProps {
  className?: string;
}

export default function PatreonButton({ className = "" }: PatreonButtonProps) {
  return (
    <Link
      href="/api/auth/patreon"
      className={cn(
        "inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-earth-primary text-white font-medium px-4 shadow-sm transition-all duration-200 hover:bg-earth-primary/90 hover:shadow-md hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:bg-earth-primary-dark dark:hover:bg-earth-primary-dark/90",
        className
      )}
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


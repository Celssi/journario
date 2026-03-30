import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-800 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
          {/* Product Column */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Product</h4>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/app/dashboard"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/app/journal"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Journal
                </Link>
              </li>
              <li>
                <Link
                  href="/app/tasks"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Tasks
                </Link>
              </li>
              <li>
                <Link
                  href="/app/analytics"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Analytics
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Resources</h4>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/docs"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Documentation
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/news"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  News
                </Link>
              </li>
              <li>
                <Link
                  href="/changelog"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Changelog
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Legal</h4>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-service"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/cookie-policy"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Other Projects Column */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Other Projects</h4>
            <ul className="space-y-1.5">
              <li>
                <a
                  href="https://laurimukkala.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  LauriMukkala.com — fantasy stories & webbooks.
                </a>
              </li>
              <li>
                <a
                  href="https://wryterio.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Wryterio
                </a>
              </li>
              <li>
                <a
                  href="https://esotericwitch.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Esoteric Witch
                </a>
              </li>
              <li>
                <a
                  href="https://celssi.fi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Celssi
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">
            Journario
          </h3>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-2">
            Your amazing digital space for journaling and task management.
          </p>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-4 text-sm">
            Premium on Journario also unlocks Wryterio, our companion writing app for authors, and
            my fantasy stories at{' '}
            <a
              href="https://laurimukkala.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-earth-primary dark:hover:text-earth-primary-dark"
            >
              laurimukkala.com
            </a>
            .
          </p>
          <p className="text-center text-gray-600 dark:text-gray-400">
            © {currentYear} Journario. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Maps a pathname to its localized page title key (common.pageTitles.*), or null if the page sets its own. */
export function pageTitleKeyForPath(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, '') || '/';
  const exact: Record<string, string> = {
    '/': 'home',
    '/home': 'home',
    '/pricing': 'pricing',
    '/blog': 'blog',
    '/login': 'login',
    '/register': 'register',
    '/forgot-password': 'forgotPassword',
    '/profile': 'profile',
    '/privacy-policy': 'privacyPolicy',
    '/terms-of-service': 'termsOfService',
    '/cookie-policy': 'cookiePolicy',
    '/app': 'dashboard',
    '/app/journal': 'journal',
    '/app/tasks': 'tasks',
    '/app/tags': 'tags',
    '/app/analytics': 'analytics',
  };
  if (exact[path]) return `common.pageTitles.${exact[path]}`;
  if (/^\/app\/journal\/[^/]+\/edit$/.test(path)) return 'common.pageTitles.journalEdit';
  if (/^\/app\/journal\/[^/]+$/.test(path)) return 'common.pageTitles.journalEntry';
  if (/^\/app\/tasks\/[^/]+\/edit$/.test(path)) return 'common.pageTitles.taskEdit';
  if (/^\/app\/tasks\/[^/]+$/.test(path)) return 'common.pageTitles.task';
  return null;
}

export function formatPageTitle(title: string): string {
  return `${title} | Journario`;
}

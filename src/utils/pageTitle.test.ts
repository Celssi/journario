import { describe, expect, it } from 'vitest';

import { formatPageTitle, pageTitleKeyForPath } from './pageTitle';

describe('pageTitleKeyForPath', () => {
  it('maps known routes', () => {
    expect(pageTitleKeyForPath('/app')).toBe('common.pageTitles.dashboard');
    expect(pageTitleKeyForPath('/profile/')).toBe('common.pageTitles.profile');
    expect(pageTitleKeyForPath('/app/journal/abc')).toBe('common.pageTitles.journalEntry');
    expect(pageTitleKeyForPath('/app/tasks/abc/edit')).toBe('common.pageTitles.taskEdit');
  });

  it('leaves unknown routes (blog posts, 404) alone', () => {
    expect(pageTitleKeyForPath('/blog/some-post')).toBeNull();
    expect(pageTitleKeyForPath('/nope')).toBeNull();
  });

  it('formats titles', () => {
    expect(formatPageTitle('Tehtävät')).toBe('Tehtävät | Journario');
  });
});

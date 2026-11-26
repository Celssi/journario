'use client';

import { CalendarDays, Copy } from 'lucide-react';

import { Suspense, use, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useAuthUser } from '@/hooks/useAuthUser';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { showError, showSuccess } from '@/lib/toast';

type Method = 'GET' | 'POST' | 'DELETE';

async function callFeedApi(method: Method): Promise<{ url?: string | null }> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  const idToken = await user.getIdToken();
  const response = await fetch('/api/calendar/feed', {
    method,
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!response.ok) throw new Error(`Calendar feed request failed: ${response.status}`);
  return response.json();
}

/** One request per signed-in user, read with `use()` so no effect is needed. */
const savedUrlRequests = new Map<string, Promise<string | null>>();

function loadSavedUrl(uid: string): Promise<string | null> {
  let request = savedUrlRequests.get(uid);
  if (!request) {
    request = callFeedApi('GET')
      .then(data => data.url ?? null)
      .catch(error => {
        console.error(error);
        savedUrlRequests.delete(uid);
        return null;
      });
    savedUrlRequests.set(uid, request);
  }
  return request;
}

export function CalendarFeedCard() {
  const { t } = useTranslation();
  const { user } = useAuthUser();

  return (
    <Card className="border-gray-200 dark:border-gray-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
          {t('auth.profile.calendar.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('auth.profile.calendar.description')}
        </p>
        {user && (
          <Suspense fallback={null}>
            <CalendarFeedControls uid={user.uid} />
          </Suspense>
        )}
      </CardContent>
    </Card>
  );
}

function CalendarFeedControls({ uid }: { uid: string }) {
  const { t } = useTranslation();
  const [url, setUrl] = useState<string | null>(use(loadSavedUrl(uid)));
  const [busy, setBusy] = useState(false);

  const run = async (method: 'POST' | 'DELETE') => {
    try {
      setBusy(true);
      const data = await callFeedApi(method);
      if (method === 'DELETE') {
        setUrl(null);
        savedUrlRequests.set(uid, Promise.resolve(null));
        showSuccess(t('auth.profile.calendar.disabled'));
      } else {
        setUrl(data.url ?? null);
        savedUrlRequests.set(uid, Promise.resolve(data.url ?? null));
      }
    } catch (error) {
      console.error(error);
      showError(t('auth.profile.calendar.error'));
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      showSuccess(t('auth.profile.calendar.copied'));
    } catch {
      showError(t('auth.profile.calendar.error'));
    }
  };

  return (
    <>
      {!url && (
        <Button variant="primary" onClick={() => run('POST')} disabled={busy}>
          {busy ? t('auth.profile.calendar.creating') : t('auth.profile.calendar.create')}
        </Button>
      )}

      {url && (
        <>
          <div className="space-y-2">
            <Label htmlFor="calendar-feed-url">{t('auth.profile.calendar.linkLabel')}</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="calendar-feed-url"
                value={url}
                readOnly
                onFocus={event => event.currentTarget.select()}
                className="font-mono text-xs"
              />
              <Button variant="outline" onClick={copy} className="shrink-0">
                <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {t('auth.profile.calendar.copy')}
              </Button>
            </div>
            <p className="text-xs text-amber-700 dark:text-amber-300">
              {t('auth.profile.calendar.privacy')}
            </p>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t('auth.profile.calendar.howTo')}{' '}
            <a
              href="https://calendar.google.com/calendar/r/settings/addbyurl"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 hover:underline dark:text-blue-300"
            >
              {t('auth.profile.calendar.openGoogle')}
            </a>
          </p>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => {
                if (window.confirm(t('auth.profile.calendar.rotateConfirm'))) run('POST');
              }}
            >
              {t('auth.profile.calendar.rotate')}
            </Button>
            <Button
              variant="text"
              disabled={busy}
              onClick={() => {
                if (window.confirm(t('auth.profile.calendar.disableConfirm'))) run('DELETE');
              }}
            >
              {t('auth.profile.calendar.disable')}
            </Button>
          </div>
        </>
      )}
    </>
  );
}

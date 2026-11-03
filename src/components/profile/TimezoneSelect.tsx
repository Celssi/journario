'use client';

import { useMemo, useState } from 'react';

import { Input } from '@/components/ui/Input';
import { useTranslation } from '@/hooks/useTranslation';
import {
  COMMON_TIMEZONES,
  filterTimezones,
  getAllTimezones,
  timezoneLabel,
} from '@/utils/timezones';

interface TimezoneSelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

export function TimezoneSelect({ id, value, onChange }: TimezoneSelectProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  const { common, rest } = useMemo(() => {
    const all = getAllTimezones();
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const commonSet = new Set([value, detected, ...COMMON_TIMEZONES].filter(Boolean));
    const commonList = filterTimezones([...commonSet], query);
    const restList = filterTimezones(
      all.filter(zone => !commonSet.has(zone)),
      query
    );
    return { common: commonList, rest: restList };
  }, [query, value]);

  const noResults = common.length === 0 && rest.length === 0;

  return (
    <div className="space-y-2">
      <Input
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder={t('auth.profile.timezoneSearch')}
        aria-label={t('auth.profile.timezoneSearch')}
        aria-controls={id}
        className="w-full"
      />
      {noResults ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t('auth.profile.timezoneNoResults')}
        </p>
      ) : (
        <select
          id={id}
          value={value}
          aria-label={t('auth.profile.timezone')}
          onChange={e => onChange(e.target.value)}
          className="h-11 w-full appearance-auto rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        >
          {common.length > 0 && (
            <optgroup label={t('auth.profile.timezoneCommon')}>
              {common.map(zone => (
                <option key={zone} value={zone}>
                  {timezoneLabel(zone)}
                </option>
              ))}
            </optgroup>
          )}
          {rest.length > 0 && (
            <optgroup label={t('auth.profile.timezoneAll')}>
              {rest.map(zone => (
                <option key={zone} value={zone}>
                  {timezoneLabel(zone)}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      )}
    </div>
  );
}

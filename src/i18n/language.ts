export type SupportedLanguage = 'en' | 'fi';

export const LANGUAGE_COOKIE = 'i18next';

export function normalizeLanguage(value?: string | null): SupportedLanguage {
  return value?.toLowerCase().startsWith('fi') ? 'fi' : 'en';
}

/** Picks the UI language from the language cookie, falling back to Accept-Language. */
export function resolveRequestLanguage(
  cookieValue?: string | null,
  acceptLanguage?: string | null
): SupportedLanguage {
  if (cookieValue) return normalizeLanguage(cookieValue);
  if (!acceptLanguage) return 'en';
  const preferred = acceptLanguage
    .split(',')
    .map(part => part.split(';')[0]?.trim().toLowerCase())
    .find(code => code?.startsWith('fi') || code?.startsWith('en'));
  return normalizeLanguage(preferred);
}

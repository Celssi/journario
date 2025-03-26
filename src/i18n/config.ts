export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'fi', name: 'Finnish (Suomi)' },
  { code: 'sv', name: 'Swedish (Svenska)' },
  { code: 'no', name: 'Norwegian (Norsk)' },
  { code: 'pl', name: 'Polish (Polski)' },
  { code: 'et', name: 'Estonian (Eesti)' },
  { code: 'es', name: 'Spanish (Español)' },
  { code: 'fr', name: 'French (Français)' },
  { code: 'ru', name: 'Russian (Русский)' },
  { code: 'uk', name: 'Ukrainian (Українська)' },
  { code: 'pt', name: 'Portuguese (Português)' },
  { code: 'de', name: 'German (Deutsch)' },
  { code: 'it', name: 'Italian (Italiano)' },
  { code: 'da', name: 'Danish (Dansk)' },
];

export const DEFAULT_LANGUAGE = 'en';

export async function getMessages(locale: string) {
  try {
    // This is a dynamic import, which enables code-splitting
    return (await import(`./${locale}.json`)).default;
  } catch (error) {
    console.error(`Failed to load messages for locale: ${locale}`, error);
    // Fallback to English if the requested locale is not available
    return (await import(`./en.json`)).default;
  }
}

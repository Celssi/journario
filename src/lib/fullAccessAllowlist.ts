export const FULL_ACCESS_EMAILS = new Set(
  ['henna.ahqlvist@gmail.com', 'leevi.mukkala@gmail.com'].map(e => e.toLowerCase().trim())
);

export function hasFullAccessEmail(email?: string | null): boolean {
  if (!email) return false;
  return FULL_ACCESS_EMAILS.has(email.toLowerCase().trim());
}

export const clean = (s: string) => (s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
/** Supabase needs an email-shaped login. We build a private one from the name; no email is ever sent. */
export const toEmail = (first: string, last: string) => `${clean(first)}.${clean(last)}@students.lostfound.app`;

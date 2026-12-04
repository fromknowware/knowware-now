// The pre-order waiting list: a person leaves an email, once, to be told when
// pre-orders open. Single purpose, stored in KV, never sent anywhere else.
// A new sign-up gets a welcome email and the author gets a heads-up; a repeat
// sign-up sends nothing. The author exports the list when the pre-order opens.

import { EMAIL_RE, clean, sha256 } from './guard.js';
import { sendWaitlistWelcome, notifyAuthor } from './resend.js';

export const CONSENT_TEXT = 'Email me once, when pre-orders open.';

export function readSubmission(data) {
  const email = clean(data.email, 254).toLowerCase();
  return { email, valid: EMAIL_RE.test(email), trap: Boolean(clean(data.company, 200)) };
}

// Idempotent: a second sign-up with the same address changes nothing and says nothing different.
export async function addToWaitlist(env, email, now = new Date().toISOString(), source = 'order-page') {
  const key = `waitlist:${await sha256(email)}`;
  if (await env.CLAIMS.get(key)) return { created: false };
  await env.CLAIMS.put(key, JSON.stringify({ email, createdAt: now, consent: { text: CONSENT_TEXT, at: now }, source }));
  await Promise.all([
    sendWaitlistWelcome(env, email),
    notifyAuthor(env, {
      subject: `[knowware] waiting list: ${email}`,
      lines: ['Someone joined the pre-order waiting list.', `Email: ${email}`, `Source: ${source}`, `At: ${now}`],
    }),
  ]);
  return { created: true };
}

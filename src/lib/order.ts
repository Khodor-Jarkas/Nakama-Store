// Order-code helpers with no DOM access. Erasable TypeScript only, so `npm test` can run it.
// The UPI link and QR code live in `upi.ts` and the /how-to-pay page.

// No 0, O, 1, I or L, so a code read out or typed by hand is not misread.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** `NK-` plus 6 characters chosen from random bytes (crypto.getRandomValues in the browser). */
export function makeOrderCode(randomBytes: Uint8Array): string {
  if (randomBytes.length < 6) throw new Error('need at least 6 random bytes');
  let out = 'NK-';
  for (let i = 0; i < 6; i++) out += CODE_ALPHABET[randomBytes[i] % CODE_ALPHABET.length];
  return out;
}

/** Identifies an order by what is in it, so the same cart keeps the same order code. */
export function orderFingerprint(
  items: { code: string; size: string | null; qty: number }[],
  method: string,
): string {
  const lines = items.map((i) => `${i.code}|${i.size ?? ''}|${i.qty}`).sort();
  return [method, ...lines].join(';');
}

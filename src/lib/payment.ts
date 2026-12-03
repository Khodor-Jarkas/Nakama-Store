// Payment helpers with no DOM access. Erasable TypeScript only, so `npm test` can run it.

/** Where the customer pays. These values are the seller's own and will come from the
 *  `settings` table in Neon, never from the repository (it is public). */
export interface UpiSettings { upiId: string; payeeName: string }
export interface BankSettings { accountName: string; accountNumber: string; ifsc: string }
export interface PaymentSettings { upi: UpiSettings | null; bank: BankSettings | null }

/**
 * The UPI Linking Specification gives no format for the payee address, so this only
 * checks the shape `name@handle` with no spaces. (Source: NPCI UPI Linking
 * Specification v1.6 draft, which uses examples such as `bivek@npci`.)
 */
export function isValidUpiId(id: string): boolean {
  return /^[^\s@]+@[^\s@]+$/.test(id);
}

/**
 * RBI NEFT FAQ: the IFSC "is an 11-digit code with the first 4 alpha characters
 * representing the bank, and the last 6 characters representing the branch. The 5th
 * character is 0 (zero)." https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=60
 */
export function isValidIfsc(ifsc: string): boolean {
  return /^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(ifsc);
}

export interface UpiLinkInput {
  upiId: string;
  payeeName: string;
  amountPaise: number;
  orderCode: string;
}

/**
 * `upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...&tr=...`
 * pa and pn are mandatory; am is the amount in decimal format; cu is INR only; tn is a
 * short note; tr is the transaction reference (NPCI UPI Linking Specification v1.6 draft).
 * Values are percent-encoded, so a space becomes %20 as the specification asks.
 * Returns null when the inputs cannot make a valid link.
 */
export function buildUpiLink(input: UpiLinkInput): string | null {
  const { upiId, payeeName, amountPaise, orderCode } = input;
  if (!isValidUpiId(upiId) || payeeName.trim() === '' || orderCode === '') return null;
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) return null;
  const am = (amountPaise / 100).toFixed(2);
  const q = [
    ['pa', upiId],
    ['pn', payeeName.trim()],
    ['am', am],
    ['cu', 'INR'],
    ['tn', `Order ${orderCode}`],
    ['tr', orderCode],
  ];
  return 'upi://pay?' + q.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
}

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

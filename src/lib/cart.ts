// Cart logic with no DOM access, so it can be unit-tested with `npm test`.
// Keep this file to erasable TypeScript (no enums or parameter properties) so
// Node can run the tests directly.

/** Money is stored in paise (integers) so totals never pick up float errors. */
export interface CartItem {
  code: string;
  name: string;
  size: string | null;
  unitPrice: number; // paise
  qty: number;
}

export type PaymentMethod = 'upi' | 'bank' | 'cod';

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  upi: 'UPI',
  bank: 'Bank transfer (IMPS/NEFT)',
  cod: 'Cash on delivery',
};

/** Input sanity guard, not a business rule. */
export const MAX_QTY = 99;
const MAX_TEXT = 200;

export function itemKey(item: Pick<CartItem, 'code' | 'size'>): string {
  return `${item.code}|${item.size ?? ''}`;
}

function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 0;
  return Math.min(MAX_QTY, Math.max(0, Math.floor(qty)));
}

/** Adds an item, merging with an existing line for the same code and size. */
export function addItem(items: CartItem[], item: CartItem): CartItem[] {
  const qty = clampQty(item.qty);
  if (qty === 0) return items;
  const key = itemKey(item);
  const existing = items.find((i) => itemKey(i) === key);
  if (!existing) return [...items, { ...item, qty }];
  return items.map((i) => (itemKey(i) === key ? { ...i, qty: clampQty(i.qty + qty) } : i));
}

/** Sets a line's quantity. A quantity of 0 or less removes the line. */
export function setQty(items: CartItem[], key: string, qty: number): CartItem[] {
  const q = clampQty(qty);
  if (q === 0) return items.filter((i) => itemKey(i) !== key);
  return items.map((i) => (itemKey(i) === key ? { ...i, qty: q } : i));
}

export function removeItem(items: CartItem[], key: string): CartItem[] {
  return items.filter((i) => itemKey(i) !== key);
}

export function subtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
}

/** Cash on delivery adds `codCharge` as its own line; other methods add nothing. */
export function codLine(method: PaymentMethod, codCharge: number): number {
  return method === 'cod' ? codCharge : 0;
}

export function total(items: CartItem[], method: PaymentMethod, codCharge: number): number {
  return subtotal(items) + codLine(method, codCharge);
}

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

/** Reads a cart from stored JSON. Anything malformed is dropped, never trusted. */
export function parseCart(json: string | null): CartItem[] {
  if (!json) return [];
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const out: CartItem[] = [];
  for (const raw of data) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const size = r.size === null || r.size === undefined ? null : r.size;
    if (
      typeof r.code !== 'string' || r.code === '' || r.code.length > MAX_TEXT ||
      typeof r.name !== 'string' || r.name === '' || r.name.length > MAX_TEXT ||
      (size !== null && (typeof size !== 'string' || size.length > MAX_TEXT)) ||
      typeof r.unitPrice !== 'number' || !Number.isInteger(r.unitPrice) || r.unitPrice < 0 ||
      typeof r.qty !== 'number'
    ) continue;
    const qty = clampQty(r.qty);
    if (qty === 0) continue;
    out.push({ code: r.code, name: r.name, size: size as string | null, unitPrice: r.unitPrice, qty });
  }
  return out;
}

/**
 * The message the customer pastes into the seller's Instagram DM.
 * Meta documents no way to pre-fill message text in an ig.me link, so the
 * customer pastes this themselves.
 */
export function buildOrderText(
  storeName: string,
  items: CartItem[],
  method: PaymentMethod,
  codCharge: number,
  orderCode?: string,
): string {
  const lines: string[] = [`Hi! I would like to order from ${storeName}:`];
  if (orderCode) lines.push(`Order code: ${orderCode}`);
  lines.push('');
  items.forEach((i, n) => {
    const size = i.size ? `, size ${i.size}` : '';
    lines.push(`${n + 1}. ${i.name} (${i.code})${size} x ${i.qty} = ${formatINR(i.unitPrice * i.qty)}`);
  });
  lines.push('');
  lines.push(`Subtotal: ${formatINR(subtotal(items))}`);
  const cod = codLine(method, codCharge);
  if (cod > 0) lines.push(`Cash on delivery charge: ${formatINR(cod)}`);
  lines.push(`Total: ${formatINR(total(items, method, codCharge))}`);
  lines.push(`Payment: ${PAYMENT_LABELS[method]}`);
  return lines.join('\n');
}

/**
 * `https://ig.me/m/<username>` opens a DM with the account. Returns null for an
 * empty or unsafe username so a bad config never builds a broken or odd link.
 */
export function buildDmUrl(username: string): string | null {
  const name = username.trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9._]{1,30}$/.test(name)) return null;
  return `https://ig.me/m/${name}`;
}

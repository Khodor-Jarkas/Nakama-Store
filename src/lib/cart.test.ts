import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addItem, setQty, removeItem, subtotal, total, formatINR, parseCart,
  buildOrderText, buildDmUrl, itemKey, MAX_QTY, type CartItem,
} from './cart.ts';

const tee: CartItem = { code: 'NK-001', name: 'Straw Hat Tee', size: 'M', unitPrice: 59900, qty: 1 };
const keychain: CartItem = { code: 'NK-002', name: 'Keychain', size: null, unitPrice: 14950, qty: 2 };

test('addItem merges the same code and size, keeps different sizes apart', () => {
  let cart = addItem([], tee);
  cart = addItem(cart, { ...tee, qty: 2 });
  assert.equal(cart.length, 1);
  assert.equal(cart[0].qty, 3);
  cart = addItem(cart, { ...tee, size: 'L' });
  assert.equal(cart.length, 2);
});

test('addItem ignores zero or invalid quantities and caps at MAX_QTY', () => {
  assert.deepEqual(addItem([], { ...tee, qty: 0 }), []);
  assert.deepEqual(addItem([], { ...tee, qty: NaN }), []);
  assert.equal(addItem([tee], { ...tee, qty: 500 })[0].qty, MAX_QTY);
});

test('setQty updates, and removes the line at 0', () => {
  const cart = [tee, keychain];
  assert.equal(setQty(cart, itemKey(tee), 4)[0].qty, 4);
  assert.deepEqual(setQty(cart, itemKey(tee), 0), [keychain]);
  assert.deepEqual(removeItem(cart, itemKey(keychain)), [tee]);
});

test('subtotal and total use integer paise; COD adds its charge, others do not', () => {
  const cart = [tee, keychain];
  assert.equal(subtotal(cart), 59900 + 2 * 14950);
  assert.equal(total(cart, 'upi', 5000), 89800);
  assert.equal(total(cart, 'bank', 5000), 89800);
  assert.equal(total(cart, 'cod', 5000), 94800);
});

test('formatINR uses Indian digit grouping', () => {
  assert.equal(formatINR(59900), '₹599');
  assert.equal(formatINR(14950), '₹149.50');
  assert.equal(formatINR(12345600), '₹1,23,456');
});

test('parseCart drops malformed data instead of trusting it', () => {
  assert.deepEqual(parseCart(null), []);
  assert.deepEqual(parseCart('not json'), []);
  assert.deepEqual(parseCart('{"a":1}'), []);
  const good = JSON.stringify([tee]);
  assert.deepEqual(parseCart(good), [tee]);
  const mixed = JSON.stringify([
    tee,
    { code: 'X', name: 'Bad price', size: null, unitPrice: -1, qty: 1 },
    { code: 'Y', name: 'Float price', size: null, unitPrice: 10.5, qty: 1 },
    { code: '', name: 'No code', size: null, unitPrice: 100, qty: 1 },
    { code: 'Z', name: 'Zero qty', size: null, unitPrice: 100, qty: 0 },
    null, 'str', 5,
  ]);
  assert.deepEqual(parseCart(mixed), [tee]);
});

test('buildOrderText lists lines, shows the COD charge only for COD', () => {
  const cart = [tee, keychain];
  const cod = buildOrderText('Nakama Store', cart, 'cod', 5000);
  assert.equal(
    cod,
    [
      'Hi! I would like to order from Nakama Store:',
      '',
      '1. Straw Hat Tee (NK-001), size M x 1 = ₹599',
      '2. Keychain (NK-002) x 2 = ₹299',
      '',
      'Subtotal: ₹898',
      'Cash on delivery charge: ₹50',
      'Total: ₹948',
      'Payment: Cash on delivery',
    ].join('\n'),
  );
  const upi = buildOrderText('Nakama Store', cart, 'upi', 5000);
  assert.ok(!upi.includes('Cash on delivery charge'));
  assert.ok(upi.includes('Total: ₹898'));
  assert.ok(upi.endsWith('Payment: UPI'));
});

test('buildOrderText includes the order code when given', () => {
  const text = buildOrderText('Nakama Store', [tee], 'upi', 0, 'NK-ABC234');
  assert.equal(text.split('\n')[1], 'Order code: NK-ABC234');
});

test('buildDmUrl accepts a handle and rejects anything that could alter the URL', () => {
  assert.equal(buildDmUrl('nakama.store'), 'https://ig.me/m/nakama.store');
  assert.equal(buildDmUrl(' @nakama_store '), 'https://ig.me/m/nakama_store');
  assert.equal(buildDmUrl(''), null);
  assert.equal(buildDmUrl('a/b'), null);
  assert.equal(buildDmUrl('a?ref=x'), null);
  assert.equal(buildDmUrl('x'.repeat(31)), null);
});

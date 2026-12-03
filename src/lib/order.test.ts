import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeOrderCode, orderFingerprint } from './order.ts';

test('makeOrderCode maps bytes to unambiguous characters', () => {
  assert.equal(makeOrderCode(new Uint8Array([0, 1, 2, 3, 4, 5])), 'NK-ABCDEF');
  const code = makeOrderCode(new Uint8Array([255, 255, 255, 255, 255, 255]));
  assert.match(code, /^NK-[A-HJKMNP-Z2-9]{6}$/);
  assert.throws(() => makeOrderCode(new Uint8Array(3)));
});

test('orderFingerprint is the same for the same cart in any order, different when it changes', () => {
  const a = { code: 'A', size: 'M', qty: 1 };
  const b = { code: 'B', size: null, qty: 2 };
  assert.equal(orderFingerprint([a, b], 'upi'), orderFingerprint([b, a], 'upi'));
  assert.notEqual(orderFingerprint([a, b], 'upi'), orderFingerprint([a, { ...b, qty: 3 }], 'upi'));
  assert.notEqual(orderFingerprint([a, b], 'upi'), orderFingerprint([a, b], 'cod'));
});

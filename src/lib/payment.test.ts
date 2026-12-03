import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildUpiLink, isValidIfsc, isValidUpiId, makeOrderCode, orderFingerprint } from './payment.ts';
import { qrSvg } from './qr.ts';

test('buildUpiLink has the specified parameters, 2-decimal amount, %20 for spaces', () => {
  const link = buildUpiLink({ upiId: 'shop@upi', payeeName: 'Nakama Store', amountPaise: 94800, orderCode: 'NK-ABC234' });
  assert.equal(
    link,
    'upi://pay?pa=shop%40upi&pn=Nakama%20Store&am=948.00&cu=INR&tn=Order%20NK-ABC234&tr=NK-ABC234',
  );
  const u = new URL(link!);
  assert.equal(u.searchParams.get('pa'), 'shop@upi');
  assert.equal(u.searchParams.get('cu'), 'INR');
});

test('buildUpiLink keeps paise and encodes unusual characters', () => {
  const link = buildUpiLink({ upiId: 'a.b@bank', payeeName: 'A & B', amountPaise: 104750, orderCode: 'NK-X' });
  assert.ok(link!.includes('am=1047.50'));
  assert.ok(link!.includes('pn=A%20%26%20B'));
});

test('buildUpiLink refuses invalid input', () => {
  const ok = { upiId: 'shop@upi', payeeName: 'Nakama', amountPaise: 100, orderCode: 'NK-X' };
  assert.equal(buildUpiLink({ ...ok, upiId: 'no-at-sign' }), null);
  assert.equal(buildUpiLink({ ...ok, upiId: 'has space@upi' }), null);
  assert.equal(buildUpiLink({ ...ok, payeeName: '  ' }), null);
  assert.equal(buildUpiLink({ ...ok, amountPaise: 0 }), null);
  assert.equal(buildUpiLink({ ...ok, amountPaise: 10.5 }), null);
  assert.equal(buildUpiLink({ ...ok, orderCode: '' }), null);
});

test('isValidIfsc follows the RBI shape: 4 letters, a zero, 6 more characters', () => {
  assert.ok(isValidIfsc('SBIN0001234'));
  assert.ok(isValidIfsc('HDFC0ABC123'));
  assert.ok(!isValidIfsc('SBIN1001234'));
  assert.ok(!isValidIfsc('SBI00012345'));
  assert.ok(!isValidIfsc('SBIN000123'));
  assert.ok(!isValidIfsc('SBIN00012345'));
});

test('isValidUpiId checks only the name@handle shape', () => {
  assert.ok(isValidUpiId('bivek@npci'));
  assert.ok(isValidUpiId('9876543210@ybl'));
  assert.ok(!isValidUpiId('bivek'));
  assert.ok(!isValidUpiId('a@b@c'));
  assert.ok(!isValidUpiId('a b@c'));
});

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

test('qrSvg returns an svg and grows with the data', () => {
  const small = qrSvg('hi');
  const link = qrSvg('upi://pay?pa=shop%40upi&pn=Nakama%20Store&am=948.00&cu=INR&tn=Order%20NK-ABC234&tr=NK-ABC234');
  assert.ok(small.startsWith('<svg'));
  assert.ok(link.length > small.length);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  discountPercent, findProduct, productsIn, sortProducts, usedLabels, validateCatalogue,
  type Product,
} from './catalog.ts';

const base: Product = {
  code: 'A1', name: 'A', category: 'keychains', theme: null, price: 29900, compareAtPrice: 79900,
  description: '', sizes: [], images: [], soldOut: false,
};
const a = base;
const b: Product = { ...base, code: 'B2', category: 'rings', theme: 'bleach', price: 10000, compareAtPrice: null };
const c: Product = { ...base, code: 'C3', price: 50000, compareAtPrice: null, soldOut: true };

test('discountPercent rounds and ignores missing or non-discounts', () => {
  assert.equal(discountPercent(a), 63); // (79900-29900)/79900 = 62.6%
  assert.equal(discountPercent(b), null);
  assert.equal(discountPercent({ price: 100, compareAtPrice: 100 }), null);
  assert.equal(discountPercent({ price: 100, compareAtPrice: 50 }), null);
});

test('findProduct and productsIn', () => {
  assert.equal(findProduct([a, b], 'B2'), b);
  assert.equal(findProduct([a, b], 'zz'), undefined);
  assert.deepEqual(productsIn([a, b, c], { category: 'keychains' }), [a, c]);
  assert.deepEqual(productsIn([a, b, c], { theme: 'bleach' }), [b]);
  assert.deepEqual(productsIn([a, b, c], {}), [a, b, c]);
});

test('sortProducts returns a sorted copy and keeps data order for newest', () => {
  const list = [a, b, c];
  assert.deepEqual(sortProducts(list, 'price-asc').map((p) => p.code), ['B2', 'A1', 'C3']);
  assert.deepEqual(sortProducts(list, 'price-desc').map((p) => p.code), ['C3', 'A1', 'B2']);
  assert.deepEqual(sortProducts(list, 'newest'), list);
  assert.deepEqual(list.map((p) => p.code), ['A1', 'B2', 'C3']);
});

test('usedLabels drops unused labels and keeps label order', () => {
  const labels = [{ slug: 'x', name: 'X' }, { slug: 'y', name: 'Y' }, { slug: 'z', name: 'Z' }];
  assert.deepEqual(usedLabels(labels, ['z', null, 'x']).map((l) => l.slug), ['x', 'z']);
});

test('validateCatalogue reports data mistakes', () => {
  const cats = [{ slug: 'keychains', name: 'Keychains' }, { slug: 'rings', name: 'Rings' }];
  const thms = [{ slug: 'bleach', name: 'Bleach' }];
  assert.deepEqual(validateCatalogue([a, b], cats, thms), []);
  const errs = validateCatalogue(
    [a, { ...a }, { ...b, category: 'nope', theme: 'nope', price: 1.5 }, { ...c, code: 'bad code' }],
    cats, thms,
  );
  assert.equal(errs.length, 5);
});

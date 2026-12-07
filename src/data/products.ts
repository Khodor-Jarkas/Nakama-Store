// The catalogue. This file is the source until the Neon database is connected;
// after that the same shape is read from the database at build time (see
// src/lib/catalogue-source.ts). Prices are in paise: Rs. 299 is 29900.
//
// Rules: every `category` must exist in `categories`, every non-null `theme` in
// `themes`, and `code` must be unique (letters, digits, dashes). A mistake fails
// the build with a message saying which product is wrong.
//
// Add real products here only with the seller's confirmed name, price and photos.
// The category and theme lists below come from the reference store
// (hinokamistoreindia.com) and are a starting point for the seller to trim.

import type { Label, Product } from '../lib/catalog';

export const categories: Label[] = [
  { slug: 'keychains', name: 'Keychains' },
  { slug: 'rings', name: 'Rings' },
  { slug: 'figures', name: 'Figures' },
  { slug: 'bracelets', name: 'Bracelets' },
  { slug: 'earrings', name: 'Earrings' },
  { slug: 'necklaces', name: 'Necklaces' },
  { slug: 'sunglasses', name: 'Sunglasses' },
  { slug: 'watches', name: 'Watches' },
  { slug: 'stickers', name: 'Stickers' },
  { slug: 'lamps', name: 'Lamps' },
  { slug: 'wall-scrolls', name: 'Wall scrolls' },
  { slug: 'deskmats', name: 'Deskmats' },
];

export const themes: Label[] = [
  { slug: 'one-piece', name: 'One Piece' },
  { slug: 'demon-slayer', name: 'Demon Slayer' },
  { slug: 'bleach', name: 'Bleach' },
  { slug: 'attack-on-titan', name: 'Attack on Titan' },
  { slug: 'death-note', name: 'Death Note' },
  { slug: 'jujutsu-kaisen', name: 'Jujutsu Kaisen' },
  { slug: 'pokemon', name: 'Pokemon' },
];

// Newest first.
export const products: Product[] = [];

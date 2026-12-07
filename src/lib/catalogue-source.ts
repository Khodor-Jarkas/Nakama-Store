// The one place pages get the catalogue from. Today it is the static file in
// src/data/products.ts. When Neon is connected, this function reads the database
// at build time using DATABASE_URL (an environment variable, never committed) and
// the pages do not change.
import { categories, themes, products } from '../data/products';
import { validateCatalogue, type Label, type Product } from './catalog';

export interface Catalogue { products: Product[]; categories: Label[]; themes: Label[] }

export async function loadCatalogue(): Promise<Catalogue> {
  const errors = validateCatalogue(products, categories, themes);
  if (errors.length > 0) throw new Error(`Catalogue data is invalid:\n${errors.join('\n')}`);
  return { products, categories, themes };
}

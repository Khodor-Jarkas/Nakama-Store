// One place for store-wide facts. Components read from here so a change is made once.
// Only add a link to `nav` or `footerLinks` when its page exists: dead links are a
// flaw seen on the reference store.

export const store = {
  name: 'Nakama Store',
  tagline: 'Anime merch, delivered across India',
  description: 'Anime merchandise shipped across India. Order in an Instagram DM and pay by UPI, bank transfer or cash on delivery.',
  // Shown in the announcement bar. Keep it to facts that are decided.
  announcement: 'Shipping across India. Order on Instagram, pay by UPI, bank transfer or cash on delivery.',
  // The seller's Instagram handle, without the @. Left empty until the seller gives it;
  // while empty, the cart shows no "Order on Instagram" button.
  instagramUsername: '',
  // Cash on delivery extra charge, in paise. It moves to the `settings` table in Neon
  // (`cod_charge`) so the seller can change it. While 0, no COD line is shown.
  codCharge: 0,
} as const;

export interface NavLink { label: string; href: string }

export const nav: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Cart', href: '/cart' },
];

export const footerLinks: NavLink[] = [];

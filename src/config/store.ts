// One place for store-wide facts. Components read from here so a change is made once.
// Only add a link to `nav` or `footerLinks` when its page exists: dead links are a
// flaw seen on the reference store.

export const store = {
  name: 'Nakama Store',
  tagline: 'Anime merch, delivered across India',
  description: 'Anime merchandise shipped across India. Order in an Instagram DM and pay by UPI, bank transfer or cash on delivery.',
  // Shown in the announcement bar. Keep it to facts that are decided.
  announcement: 'Shipping across India. Order on Instagram, pay by UPI, bank transfer or cash on delivery.',
} as const;

export interface NavLink { label: string; href: string }

export const nav: NavLink[] = [
  { label: 'Home', href: '/' },
];

export const footerLinks: NavLink[] = [];

import { defineConfig } from 'astro/config';

// Static output. The Cloudflare adapter is only needed once a page or route
// renders on demand (the admin upload route, added in a later PR).
export default defineConfig({});

import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hacksagon-2027.vercel.app',
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  // fonts stay separate files, so a page only fetches the ones it uses
  vite: { build: { assetsInlineLimit: 0 } },
});

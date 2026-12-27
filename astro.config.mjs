import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hacksagon-2027.vercel.app',
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  // styles travel inside each page, so the first picture waits for one file only
  build: { inlineStylesheets: 'always' },
  // fonts stay separate files, so a page only fetches the ones it uses
  vite: { build: { assetsInlineLimit: 0 } },
});

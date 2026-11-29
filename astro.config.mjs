import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// Set `site` to your real URL once you deploy (e.g. https://cozy.pages.dev)
export default defineConfig({
  site: 'https://cozyhq.workers.dev',
  output: 'server',
  adapter: cloudflare({ imageService: 'compile' }),
  session: false,
  compressHTML: true,
});

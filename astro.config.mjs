import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// The public address, used for canonical and share links
export default defineConfig({
  site: 'https://cozyhq.me',
  output: 'server',
  session: false,
  adapter: cloudflare({ imageService: 'compile' }),
  compressHTML: true,
});

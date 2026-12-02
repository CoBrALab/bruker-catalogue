import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { assertLocalPreviewAllowed, isLocalPreviewEnv } from './src/lib/buildMode.mjs';

try {
  assertLocalPreviewAllowed(process.env);
} catch (err) {
  console.error(`FATAL: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}

const isLocalPreview = isLocalPreviewEnv(process.env);

export default defineConfig({
  site: 'https://cobralab.github.io',
  base: '/bruker-catalogue',
  trailingSlash: 'always',
  outDir: isLocalPreview ? '../dist-local' : './dist',
  integrations: [preact(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});

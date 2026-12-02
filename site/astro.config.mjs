import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const isLocalPreview = process.env.INCLUDE_LOCAL_CONTACTS === '1';
const isCi =
  (process.env.CI ?? '').toLowerCase() === 'true' || process.env.CI === '1';
const isPublicBuild = process.env.PUBLIC_BUILD === '1';

if (isLocalPreview && (isCi || isPublicBuild)) {
  console.error(
    'FATAL: Local Preview Build (INCLUDE_LOCAL_CONTACTS=1) cannot run when CI=true or PUBLIC_BUILD=1.'
  );
  process.exit(1);
}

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

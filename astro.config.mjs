import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL?.trim() || undefined;
const basePath = process.env.SITE_BASE?.trim().replace(/^\/+|\/+$/g, '');

export default defineConfig({
  site,
  base: basePath ? `/${basePath}` : '/',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});

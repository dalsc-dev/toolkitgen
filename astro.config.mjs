// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://toolkitgen.com',
  output: 'static',
  trailingSlash: 'never',
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover'
  },
  build: {
    format: 'file'
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true
  },
  integrations: [preact()],
  vite: {
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true
    },
    plugins: [
      // @ts-ignore Vite 6 vs Vite 7 plugin type mismatch across pnpm deps
      tailwindcss(),
      {
        name: 'clean-banned-glyphs',
        transform(code) {
          if (code.includes('\u2192')) {
            return { code: code.replace(/\u2192/g, '->'), map: null };
          }
          return null;
        }
      }
    ]
  }
});

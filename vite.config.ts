import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import type { Plugin } from 'vite';

// Segurança: no build final, o app só carrega scripts, estilos, fontes e imagens dele mesmo.
// (Fica fora do modo dev porque o Vite injeta estilos inline durante o desenvolvimento.)
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "manifest-src 'self'",
  "worker-src 'self'",
].join('; ');

const csp = (): Plugin => ({
  name: 'pics-csp',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
  ],
});

// GitHub Pages serve o app em /pics-cuida/
export default defineConfig({
  base: '/pics-cuida/',
  define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.1.0') },
  plugins: [
    preact(),
    csp(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // registramos em src/main.tsx
      manifest: false, // usamos public/manifest.webmanifest
      workbox: {
        // tudo que o app precisa para funcionar offline
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,webmanifest}'],
        // personagens: guardados quando aparecem pela primeira vez (economiza dados na instalação)
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/companions/'),
            handler: 'CacheFirst',
            options: { cacheName: 'companions', expiration: { maxEntries: 40 } },
          },
        ],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: { target: 'es2020', cssMinify: true, assetsInlineLimit: 0 },
});

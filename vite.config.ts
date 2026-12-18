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
// PREVIEW=1 gera uma cópia com caminhos relativos para prévias fora do GitHub Pages
const PREVIEW = process.env.PREVIEW === '1';

export default defineConfig({
  base: PREVIEW ? './' : '/pics-cuida/',
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.1.0'),
    __PREVIEW__: JSON.stringify(PREVIEW),
  },
  plugins: [
    preact(),
    ...(PREVIEW ? [] : [csp()]),
    VitePWA({
      registerType: 'prompt', // o app avisa que há versão nova; o usuário escolhe quando atualizar
      injectRegister: false, // registramos em src/main.tsx
      manifest: false, // usamos public/manifest.webmanifest
      workbox: {
        // tudo que o app precisa para funcionar offline
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,webmanifest}'],
        // personagens: guardados quando aparecem pela primeira vez (economiza dados na instalação)
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/companions/') || url.pathname.includes('/accessories/') || url.pathname.includes('/house/') || url.pathname.includes('/pethome/'),
            handler: 'CacheFirst',
            options: { cacheName: 'companions', expiration: { maxEntries: 60 } },
          },
        ],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: { target: 'es2020', cssMinify: true, assetsInlineLimit: 0, outDir: PREVIEW ? 'dist-preview' : 'dist' },
});

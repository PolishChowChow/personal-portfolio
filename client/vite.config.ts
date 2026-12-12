import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // rejestracja w src/pwa/registerSW.ts
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'Portfolio | Homelab',
        short_name: 'Homelab',
        description: 'Portfolio: homelab, VPS-y, Tailscale, Docker i wdrożenia jako kod.',
        lang: 'pl',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#0A2342',
        background_color: '#0A2342',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // powłoka aplikacji; ekrany startowe iOS (2,7 MB) celowo poza precache
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['splash/**', 'og-image.png'], // og-image: tylko dla podglądu linków
        navigateFallback: '/index.html',
        // /files/: pliki serwuje Caddy; bez tego service worker oddałby index.html zamiast PDF-a
        navigateFallbackDenylist: [/^\/api\//, /^\/health/, /^\/ready/, /^\/files\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // telemetria: zawsze świeża, offline ostatnia znana wartość (max 1 h)
            urlPattern: ({ url }) => url.pathname === '/api/telemetry',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-telemetry',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 1, maxAgeSeconds: 60 * 60 },
            },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-css' },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  server: {
    // /api → NestJS. Lokalnie localhost:3000, w Dockerze http://server:3000 (compose.yaml).
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:3000' },
    // za Caddy (compose.yaml) przeglądarka łączy się z HMR przez https://localhost:443
    hmr: process.env.VITE_HMR_CLIENT_PORT ? { clientPort: Number(process.env.VITE_HMR_CLIENT_PORT) } : undefined,
  },
})

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Long-lived cache headers for static assets. Hashed build output is immutable;
// /images and /fonts keep their filenames, so they get a shorter TTL.
const CACHE_RULES = [
  { test: /^\/assets\//, value: 'public, max-age=31536000, immutable' },
  { test: /^\/images\//, value: 'public, max-age=2592000, stale-while-revalidate=86400' },
  { test: /^\/fonts\/.*\.woff2$/, value: 'public, max-age=2592000' },
  { test: /^\/fonts\/.*\.css$/, value: 'public, max-age=86400' },
  { test: /^\/logo\.svg$/, value: 'public, max-age=604800' },
];

const cacheHeaders = () => {
  const handler = (req, res, next) => {
    const pathname = (req.url || '').split('?')[0];
    const rule = CACHE_RULES.find((r) => r.test.test(pathname));
    if (rule) res.setHeader('Cache-Control', rule.value);
    next();
  };

  return {
    name: 'novafeel-cache-headers',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
};

export default defineConfig({
  plugins: [react(), cacheHeaders()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'axios', 'lucide-react'],
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    watch: {
      usePolling: true
    }
  }
});

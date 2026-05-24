import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const devHost = env.VITE_DEV_HOST || 'localhost';
  const hmrHost = env.VITE_HMR_HOST || 'localhost';
  const hmrProtocol = env.VITE_HMR_PROTOCOL || 'ws';
  const hmrClientPort = Number(env.VITE_HMR_CLIENT_PORT || 8080);
  const hmrPort = Number(env.VITE_HMR_PORT || 8080);
  const usePolling = env.VITE_WATCH_POLLING === 'true' || env.VITE_USE_POLLING === 'true';

  return {
    server: {
      // Default to localhost so HTTP and WS match exactly in local dev.
      // Override with VITE_DEV_HOST=0.0.0.0 if you need LAN/WSL/Docker access.
      host: devHost,
      port: 8080,
      strictPort: true,
      origin: 'http://localhost:8080',
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
      // Proxy /api/* to the Vercel local dev server (default port 3000).
      // Run `vercel dev` alongside `vite` for full local function support,
      // or set VITE_API_PROXY_TARGET to override the target.
      proxy: {
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
          secure: false,
        },
      },
      hmr: {
        host: hmrHost,
        port: hmrPort,
        clientPort: hmrClientPort,
        protocol: hmrProtocol,
      },
      watch: usePolling
        ? {
            usePolling: true,
            interval: 150,
          }
        : undefined,
    },
    plugins: [react(), mode === 'development' && componentTagger()].filter(Boolean),
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@pequemente/shared': path.resolve(__dirname, '../../packages/shared/src'),
        '@pequemente/pedagogy': path.resolve(__dirname, '../../packages/pedagogy/src'),
        '@pequemente/config': path.resolve(__dirname, '../../packages/config/src'),
        '@pequemente/content': path.resolve(__dirname, '../../packages/content/src'),
        '@pequemente/analytics': path.resolve(__dirname, '../../packages/analytics/src'),
      },
    },
  };
});

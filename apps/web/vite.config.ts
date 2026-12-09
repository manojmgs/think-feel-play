import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { searchProjectContext } from "../../scripts/dev-architect-context.mjs";

function createArchitectContextPlugin(repoRoot: string, mode: string): Plugin | null {
  if (mode !== 'development') return null;
  return {
    name: 'dev-architect-context',
    configureServer(server) {
      server.middlewares.use('/__architect/context', (req, res) => {
        const reqUrl = new URL(req.url || '/', 'http://localhost');
        const query = reqUrl.searchParams.get('q') || '';
        const payload = searchProjectContext(repoRoot, query);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(payload));
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const envDir = path.resolve(__dirname, '../..');
  const env = loadEnv(mode, envDir, '');
  const devHost = env.VITE_DEV_HOST || 'localhost';
  // When run as the framework dev server under `vercel dev`, Vercel assigns a free
  // port via PORT (Windows shells do not expand `$PORT`). Honour it cross-platform;
  // fall back to 8080 for the standalone Vite workflow.
  const devPort = Number(process.env.PORT) || 8080;
  const isLanBinding = devHost === '0.0.0.0' || devHost === '::';
  const configuredOrigin = env.VITE_DEV_ORIGIN?.trim();
  const hmrHost = env.VITE_HMR_HOST || (isLanBinding ? undefined : 'localhost');
  const hmrProtocol = env.VITE_HMR_PROTOCOL || 'ws';
  const hmrClientPort = Number(env.VITE_HMR_CLIENT_PORT || devPort);
  const hmrPort = Number(env.VITE_HMR_PORT || devPort);
  const usePolling = env.VITE_WATCH_POLLING === 'true' || env.VITE_USE_POLLING === 'true';

  // Attempt to load `lovable-tagger` only in development and only if installed.
  // This avoids failing CI/production builds when the optional dev dependency is absent.
  // Use `any` so Vite's `defineConfig` accepts the plugin array type.
  let componentTaggerPlugin: any | undefined;
  if (mode === 'development') {
    try {
      // Use require so missing module does not break TypeScript/ESM resolution at top-level
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const tagger = require('lovable-tagger');
      componentTaggerPlugin = tagger?.componentTagger?.();
    } catch (e) {
      componentTaggerPlugin = undefined;
    }
  }

  return {
    envDir,
    server: {
      // Default to localhost so HTTP and WS match exactly in local dev.
      // Override with VITE_DEV_HOST=0.0.0.0 if you need LAN/WSL/Docker access.
      host: devHost,
      // When run as the framework dev server under `vercel dev`, Vercel assigns a
      // free port via the PORT env var. Honour it cross-platform (Windows shells do
      // not expand `$PORT`); fall back to 8080 for the standalone Vite workflow.
      port: devPort,
      strictPort: true,
      origin: configuredOrigin || (isLanBinding ? undefined : `http://localhost:${devPort}`),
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
        '/ollama': {
          target: env.VITE_OLLAMA_TARGET || 'http://localhost:11434',
          changeOrigin: true,
          secure: false,
          rewrite: (reqPath) => reqPath.replace(/^\/ollama/, ''),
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
    plugins: [
      react(),
      createArchitectContextPlugin(envDir, mode),
      componentTaggerPlugin,
    ].filter(Boolean),
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@pequemente/shared': path.resolve(__dirname, '../../packages/shared/src'),
        '@pequemente/pedagogy': path.resolve(__dirname, '../../packages/pedagogy/src'),
        '@pequemente/config': path.resolve(__dirname, '../../packages/config/src'),
        '@pequemente/content': path.resolve(__dirname, '../../packages/content/src'),
        '@pequemente/analytics': path.resolve(__dirname, '../../packages/analytics/src'),
        '@pequemente/compliance': path.resolve(__dirname, '../../packages/compliance/src'),
        '@pequemente/reflection': path.resolve(__dirname, '../../packages/reflection/src'),
      },
    },
  };
});

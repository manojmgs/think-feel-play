import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      // Let the frontend call `/api/...` in dev without hardcoding ports.
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@pequemente/shared": path.resolve(__dirname, "../../packages/shared/src"),
      "@pequemente/pedagogy": path.resolve(__dirname, "../../packages/pedagogy/src"),
      "@pequemente/config": path.resolve(__dirname, "../../packages/config/src"),
      "@pequemente/content": path.resolve(__dirname, "../../packages/content/src"),
      "@pequemente/analytics": path.resolve(__dirname, "../../packages/analytics/src"),
    },
  },
}));

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';
import * as path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@server-api': path.resolve(__dirname, '../../api'),
      '@pequemente/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@pequemente/pedagogy': path.resolve(__dirname, '../../packages/pedagogy/src'),
      '@pequemente/config': path.resolve(__dirname, '../../packages/config/src'),
      '@pequemente/content': path.resolve(__dirname, '../../packages/content/src'),
      '@pequemente/analytics': path.resolve(__dirname, '../../packages/analytics/src'),
      '@pequemente/compliance': path.resolve(__dirname, '../../packages/compliance/src'),
      '@pequemente/reflection': path.resolve(__dirname, '../../packages/reflection/src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.{idea,git,cache,output,temp}/**',
      '**/e2e/**',
      '**/apps/api/**',
      '**/*.spec.ts',
      '**/*.spec.tsx',
      '**/*.spec.js',
      '**/*.spec.jsx',
      '**/playwright/**',
      '**/LegoBuilder.automation.test.tsx',
    ],
  },
});

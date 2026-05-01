import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: [
      'src/**/__tests__/**/*.test.ts',
      'src/**/__scenarios__/**/*.test.ts',
      'src/**/__snapshots__/**/*.test.ts',
    ],
  },
});


import { defineConfig } from 'vitest/config';
export default defineConfig({
  cacheDir: './node_modules/.vite',
  test: { testTimeout: 20000, hookTimeout: 120000, fileParallelism: false },
});

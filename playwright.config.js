import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    viewport: { width: 1440, height: 1000 },
  },
  webServer: [
    {
      command: 'node server/test/e2e-server.js',
      url: 'http://127.0.0.1:4100/api/health',
      timeout: 120000,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -w client -- --port 4173',
      url: 'http://127.0.0.1:4173',
      env: { API_PROXY_TARGET: 'http://127.0.0.1:4100' },
      reuseExistingServer: false,
    },
  ],
});

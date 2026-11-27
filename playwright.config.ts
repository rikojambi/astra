import { defineConfig, devices } from '@playwright/test';

/**
 * Playbook e2e untuk desktop, ponsel, dan mode IFP/touch.
 * Jalankan: npm run test:e2e (Chromium diunduh sekali dengan npm run playwright:install).
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list']],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    locale: 'id-ID',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      // Chromium + viewport ponsel + sentuh. isMobile dimatikan karena visual viewport
      // headless Chromium menggeser hit-test Playwright pada elemen sticky/fixed.
      use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium', isMobile: false },
    },
    {
      // Interactive Flat Panel: layar besar, input sentuh, tanpa hover.
      name: 'ifp',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 768 },
        hasTouch: true,
        isMobile: false,
      },
    },
  ],
  webServer: {
    // Uji build produksi agar service worker meng-cache bundle nyata, bukan modul Vite dev.
    command: 'npm run build && npm run preview -- --port 3000 --strictPort',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});

import { defineConfig, devices } from '@playwright/test';

// `npm run screens`: draws the main pages on the heavy account into `screens/` (see e2e/screens.capture.ts).
// Its own configuration, so that `npm run e2e` and CI never draw the whole set, and its own port, so that it
// never takes pictures of a server another checkout left running.
const port = 4174;

export default defineConfig({
  testDir: './e2e',
  testMatch: '*.capture.ts',
  outputDir: 'test-results/screens',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${port}`,
    timezoneId: 'Europe/Kyiv',
    // Figures and charts are drawn at once, not caught halfway to their values
    reducedMotion: 'reduce',
  },
  webServer: {
    // The bundle without the type check: the pictures are of what the code draws now, `npm run typecheck` is apart
    command: `npx vite build && npm run preview -- --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});

import { defineConfig, devices } from '@playwright/test'

/** The tests look at the built site, served as Cloudflare serves it. Run `pnpm build` first. */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://127.0.0.1:5199', trace: 'retain-on-failure', viewport: { width: 1280, height: 800 } },
  webServer: { command: 'npx wrangler dev --port 5199 --ip 127.0.0.1 --log-level error', url: 'http://127.0.0.1:5199/docs', reuseExistingServer: !process.env.CI, stdout: 'ignore' },
  projects: [
    // Without a graphics card, Chromium draws WebGL on the processor only when it is asked to.
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, launchOptions: { args: ['--enable-unsafe-swiftshader'] } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } }, testIgnore: /components|registry|mcp/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } }, testIgnore: /components|registry|mcp/ },
  ],
})

import { defineConfig, devices } from "@playwright/test";

// Tests against a production server (`next start`), port 3459 by
// default. Run `npm run build` first; the config starts the server if one
// is not already running there, and reuses it if it is. Never `next dev`.
const PORT = Number(process.env.PORT ?? process.env.SMOKE_PORT ?? 3459);
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  timeout: 20_000,
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 30_000,
  },
});

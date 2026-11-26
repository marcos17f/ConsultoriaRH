import { defineConfig } from "@playwright/test";

// Roda contra a stack no ar (docker compose up) ou `npm run dev` + API.
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000" },
});

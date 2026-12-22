
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Vite and Vitest configuration.
export default defineConfig({
  devtools: {
    // Enable devtools only during development.
    apply: "serve",
  },
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    clearMocks: true,
    restoreMocks: true,
  },
});

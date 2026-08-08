/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Plain Vite + React — no path aliases. Every import inside src/ is a
// relative import, which is what scripts/check-boundaries.mjs walks to
// enforce the core / react / ui / app dependency rules.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = path.dirname(fileURLToPath(import.meta.url));

// Two Vitest projects: "storybook" runs every story through a real browser
// (via the Storybook addon), "unit" runs plain jsdom tests for media-core /
// media-react / media-ui-react logic. `npm test` runs the unit project only
// — fast, no browser needed. `npm run test:storybook` runs the other.
export default defineConfig({
  plugins: [react()],
  build: {
    // Generated output lives outside the project folder (a sibling
    // "media-sdk-web-dist/" next to media-sdk-web/) so the repo itself stays
    // free of build artifacts — see docs:sdk / docs:components for the
    // matching TypeDoc/Storybook output locations.
    outDir: '../media-sdk-web-dist/app',
    emptyOutDir: true,
  },
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(dirname, '.storybook'),
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [
              {
                browser: 'chromium',
              },
            ],
          },
        },
      },
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['./vitest.setup.ts'],
          css: false,
        },
      },
    ],
  },
});

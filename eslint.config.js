import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import eslintConfigPrettier from 'eslint-config-prettier';
import globals from 'globals';

// General code-quality linting (unused code, hooks rules, sane defaults).
// Dependency-direction enforcement stays with scripts/check-boundaries.mjs —
// see the README/tech-stack doc for why that's a separate, simpler script
// rather than an ESLint import-boundary plugin.
export default tseslint.config(
  { ignores: ['dist', 'dist-docs', 'storybook-static', 'node_modules', '.storybook'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'src/test-utils/**', 'src/**/*.stories.tsx'],
    rules: {
      // Test/story files legitimately need `any`-ish casts and non-component exports.
      '@typescript-eslint/no-explicit-any': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Node-context files (build/dev tooling), not app code.
    files: ['scripts/**/*.mjs', '*.config.{js,ts}', 'vitest.setup.ts'],
    languageOptions: { globals: { ...globals.node } },
  },
  eslintConfigPrettier
);

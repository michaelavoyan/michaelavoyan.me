import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const tsFiles = ['src/**/*.{ts,tsx}', 'tests/**/*.ts', 'scripts/**/*.ts', 'vite.config.ts'];

const typedConfigs = [
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
].map((config) => ({...config, files: tsFiles}));

export default tseslint.config(
  {
    ignores: ['dist', '.ssr', 'public', 'node_modules', 'coverage', 'eslint.config.js'],
  },
  {
    files: tsFiles,
    ...js.configs.recommended,
  },
  ...typedConfigs,
  {
    files: tsFiles,
    languageOptions: {
      ecmaVersion: 2022,
      globals: {...globals.browser},
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: [
      'vite.config.ts',
      'scripts/**/*.{ts,mjs}',
      '.opencode/plugins/**/*.js',
      'cloudflare/**/*.js',
    ],
    ...js.configs.recommended,
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {...globals.node, ...globals.browser},
    },
  },
  {
    // The orchestrator runtime deliberately strips control characters from untrusted scope values.
    files: ['.opencode/plugins/**/*.js'],
    rules: {'no-control-regex': 'off'},
  },
);

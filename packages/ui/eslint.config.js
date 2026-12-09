import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'cn',
              message: 'Use internal cn() powered by clsx + tailwind-merge.',
            },
            {
              name: 'next-themes',
              message: '@elovira/ui must not depend on next-themes.',
            },
          ],
          patterns: [
            {
              group: ['@/*', 'apps/*', '**/apps/**'],
              message: '@elovira/ui must not import application code.',
            },
            {
              group: ['@tanstack/*', 'react-router', 'react-router/*', 'zustand', 'echarts-for-react'],
              message: '@elovira/ui must remain router-, store-, and app-wrapper-agnostic.',
            },
          ],
        },
      ],
    },
  },
  // Legacy ported engines (frappe-ui charts & gp-grid data-table) keep strict unused-var
  // and import boundary rules enabled while exempting upstream React Compiler/ref and
  // heterogeneous ColumnDef<TData, any> variance signatures until dedicated refactors.
  {
    files: ['src/components/data-table/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    files: ['src/components/charts/**/*.{ts,tsx}'],
    rules: {
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
]);

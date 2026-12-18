import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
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
              message: 'Import cn from "@elovira/ui" or "@/lib/utils" instead of the external "cn" package.',
            },
            {
              name: 'next-themes',
              message: 'Theme state is managed by useLayoutStore and root .dark classes, not next-themes.',
            },
            {
              name: '@tanstack/react-router',
              message: 'Routing uses react-router. Import navigation primitives from "react-router" or "@/router/navigation".',
            },
            {
              name: 'sonner',
              message: 'Import toast and Toaster from "@elovira/ui" instead of "sonner" directly.',
            },
          ],
          patterns: [
            {
              group: ['@elovira/ui/src/*', '@elovira/design-tokens/src/*', '**/packages/*/src/*'],
              message: 'Import workspace packages exclusively through their public entrypoints (@elovira/ui, @elovira/design-tokens).',
            },
            {
              group: ['@/components/ui/*', '@/components/ui', '@/components/charts/*', '@/components/charts'],
              message: 'Shared UI primitives, DataTable, and Charts live in "@elovira/ui". Import from "@elovira/ui" directly.',
            },
          ],
        },
      ],
    },
  },
])

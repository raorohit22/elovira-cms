import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      '@elovira/shared-types': path.resolve(import.meta.dirname, '../../packages/shared-types/src/index.ts'),
      '@elovira/contracts': path.resolve(import.meta.dirname, '../../packages/contracts/src/index.ts'),
      '@elovira/design-tokens/styles': path.resolve(import.meta.dirname, '../../packages/design-tokens/src/index.css'),
      '@elovira/design-tokens': path.resolve(import.meta.dirname, '../../packages/design-tokens/src/index.ts'),
      '@elovira/ui/charts.css': path.resolve(import.meta.dirname, '../../packages/ui/src/components/charts/charts.css'),
      '@elovira/ui/charts': path.resolve(import.meta.dirname, '../../packages/ui/src/components/charts/index.ts'),
      '@elovira/ui/icons.css': path.resolve(import.meta.dirname, '../../packages/ui/src/components/icons/icons.css'),
      '@elovira/ui/icons': path.resolve(import.meta.dirname, '../../packages/ui/src/components/icons/index.ts'),
      '@elovira/ui/data-table': path.resolve(import.meta.dirname, '../../packages/ui/src/components/data-table/index.ts'),
      '@elovira/ui': path.resolve(import.meta.dirname, '../../packages/ui/src/index.ts'),
    },
  },
})

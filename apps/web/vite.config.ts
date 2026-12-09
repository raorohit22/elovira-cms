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
      '@': path.resolve(__dirname, './src'),
      '@elovira/contracts': path.resolve(__dirname, '../../packages/contracts/src/index.ts'),
      '@elovira/design-tokens/styles': path.resolve(__dirname, '../../packages/design-tokens/src/index.css'),
      '@elovira/design-tokens': path.resolve(__dirname, '../../packages/design-tokens/src/index.ts'),
      '@elovira/ui/charts.css': path.resolve(__dirname, '../../packages/ui/src/components/charts/charts.css'),
      '@elovira/ui/charts': path.resolve(__dirname, '../../packages/ui/src/components/charts/index.ts'),
      '@elovira/ui/data-table': path.resolve(__dirname, '../../packages/ui/src/components/data-table/index.ts'),
      '@elovira/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react({
      babel: { plugins: mode === 'e2e' ? [['istanbul', { include: ['src/**/*'], exclude: ['**/*.test.*'] }]] : [] },
    }),
    tailwind(),
    ...(mode === 'entrega' ? [viteSingleFile()] : []),
  ],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
    watch: { ignored: ['**/coverage/**', '**/.nyc_output/**'] },
  },
  build: mode === 'entrega' ? {
    outDir: 'dist-entrega',
    copyPublicDir: false,
  } : {
    rollupOptions: {
      output: { manualChunks: { graphql: ['graphql'], msw: ['msw', 'msw/browser'] } },
    },
  },
}))

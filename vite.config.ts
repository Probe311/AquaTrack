import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const injectApiKey = false;
    return {
      base: '/',
      publicDir: 'public',
      build: {
        outDir: 'dist',
        target: 'es2020',
        minify: 'esbuild',
        rollupOptions: {
          output: {
            entryFileNames: 'assets/[name]-[hash].js',
            chunkFileNames: 'assets/[name]-[hash].js',
            assetFileNames: 'assets/[name]-[hash][extname]',
            manualChunks: (id) => {
              if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) return 'vendor-react';
              if (id.includes('node_modules/recharts') || id.includes('node_modules/lucide-react')) return 'vendor-ui';
              return null;
            },
          },
        },
        chunkSizeWarningLimit: 600,
      },
      server: {
        port: 5173,
        host: '0.0.0.0',
        proxy: {
          '/api': { target: 'http://localhost:8080', changeOrigin: true },
        },
      },
      plugins: [react(), tailwindcss()],
      define: injectApiKey
        ? {
            'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
            'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
          }
        : {},
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});

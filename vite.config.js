import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          icons: ['lucide-react'],
          'archive-data': [
            './src/data/titles.js',
            './src/data/characters.js',
            './src/data/chronology.js',
          ],
        },
      },
    },
  },
});

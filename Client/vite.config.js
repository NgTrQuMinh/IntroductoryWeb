import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Cổng 5173 (mặc định của Vite), proxy /api sang Express ở cổng 5000
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 6001,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:6000',
        changeOrigin: true
      }
    }
  },
  preview: {
    port: 6001,
    host: true
  },
  define: {
    // Disable host checking in production build
    __DEV__: false,
  }
});

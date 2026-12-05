import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'https://dentalbackend.kyleinfotech.co.in',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react-router-dom',
      '@tanstack/react-table',
      '@tanstack/react-query',
      'recharts',
      'lucide-react',
      'sonner',
    ],
  },
});

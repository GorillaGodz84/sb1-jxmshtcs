import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'motion': ['framer-motion'],
          'charts': ['recharts'],
          'pdf': ['jspdf', 'html2canvas'],
          'supabase': ['@supabase/supabase-js'],
          'paypal': ['@paypal/react-paypal-js']
        }
      }
    },
    chunkSizeWarningLimit: 600
  }
});

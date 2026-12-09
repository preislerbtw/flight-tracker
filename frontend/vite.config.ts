import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Em dev, o Vite encaminha /api para o backend (sem CORS).
// Em produção, defina VITE_API_URL com a URL do backend.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': { target: 'http://localhost:4000', changeOrigin: true },
    },
  },
});
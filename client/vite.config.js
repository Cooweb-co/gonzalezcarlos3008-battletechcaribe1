import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Permite que ngrok (u otros túneles) reenvíen peticiones con un Host
    // distinto de localhost sin que Vite las rechace.
    allowedHosts: true,
  },
});

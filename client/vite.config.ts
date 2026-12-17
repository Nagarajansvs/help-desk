import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Always use 5173, because the server only allows that address (CLIENT_URL)
  server: { port: 5173, strictPort: true },
});

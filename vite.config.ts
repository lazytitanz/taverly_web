import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // 404.html is served by the host for any address that doesn't exist.
      input: { main: 'index.html', notFound: '404.html' },
    },
  },
});

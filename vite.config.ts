import { defineConfig } from 'vite';
export default defineConfig({
  server: { port: 5173 },
  build: { outDir: 'dist', rollupOptions: { input: { main: 'index.html', mobilePdf: 'mobile-pdf-v126.html', pedagogicalPdf: 'pedagogical-pdf-v158.html' } } }
});

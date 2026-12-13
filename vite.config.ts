import { defineConfig } from 'vite';
export default defineConfig({
  define: {__MKS_SITE_URL__: JSON.stringify(process.env.NETLIFY==='true'?process.env.URL||'':'')},
  server: { port: 5173 },
  build: { outDir: 'dist', rollupOptions: { input: { main: 'index.html', mobilePdf: 'mobile-pdf-v126.html', pedagogicalPdf: 'pedagogical-pdf-v158.html' } } }
});

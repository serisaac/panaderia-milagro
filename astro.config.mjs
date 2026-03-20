import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';

export default defineConfig({
  integrations: [tailwind()],
  output: 'server',
  adapter: vercel(),
  // Optimizaciones de performance
  build: {
    // Astro minifica automáticamente en producción
    minify: 'auto',
    // Aumentar inlineStaticAssets para evitar requests adicionales
    inlineStaticAssets: true,
  },
});
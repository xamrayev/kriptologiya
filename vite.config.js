import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// base: './' — ilova istalgan statik hostingda (GitHub Pages, Netlify, USB, lokal tarmoq) ishlaydi
export default defineConfig({
  base: './',
  plugins: [svelte()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    assetsInlineLimit: 2048,
    reportCompressedSize: true
  },
  worker: { format: 'iife' }
});

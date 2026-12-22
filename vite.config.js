import { defineConfig } from 'vite';
import { blogPages } from './scripts/blog-plugin.mjs';

// Relative base so the build works at a domain root and under a repo path.
export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [blogPages()],
  build: { target: 'es2022', chunkSizeWarningLimit: 700 }, // three.js is one lazy chunk
});

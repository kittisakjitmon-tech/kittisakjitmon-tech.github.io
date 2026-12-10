import { defineConfig } from 'vite';

// Relative base so the build works at a domain root and under a repo path.
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 700 }, // three.js is one lazy chunk
});

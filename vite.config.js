import { defineConfig } from 'vite';

export default defineConfig({
  // caminhos relativos no build, para o dist/ abrir por file:// tambem
  base: './',
  server: { open: true },
  build: { outDir: 'dist', assetsDir: 'assets', target: 'es2020' },
});

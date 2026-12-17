import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: path.resolve(import.meta.dirname, 'src/renderer'),
  build: {
    outDir: path.resolve(import.meta.dirname, '.vite/renderer/main_window'),
    emptyOutDir: true,
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    cssCodeSplit: false,
    lib: {
      entry: {
        index: path.resolve(import.meta.dirname, 'src/index.ts'),
        desktop: path.resolve(import.meta.dirname, 'src/desktop.ts'),
        icons: path.resolve(import.meta.dirname, 'src/icons.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => (format === 'es' ? `${entryName}.js` : `${entryName}.cjs`),
      cssFileName: 'styles',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    },
  },
});

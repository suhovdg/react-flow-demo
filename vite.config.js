import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// изменить base, если будете деплоить в GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: '/ontology-flow-demo/'   // ← или '' для локальной разработки /ontology-flow-demo/
});

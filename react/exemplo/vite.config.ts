import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// o pacote vem por link (file:..) e tem o próprio node_modules: um React só para todos
export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ['react', 'react-dom'] },
});

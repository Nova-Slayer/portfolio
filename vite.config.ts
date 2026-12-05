import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/three@') || id.includes('/node_modules/three/')) {
            return 'three-core';
          }
          if (id.includes('@react-three') || id.includes('three-stdlib')) {
            return 'r3f-drei';
          }
          if (
            id.includes('/gsap') ||
            id.includes('/framer-motion') ||
            id.includes('/motion-dom') ||
            id.includes('/lucide-react')
          ) {
            return 'motion-vendor';
          }
          if (id.includes('/react-dom') || id.includes('/react@')) {
            return 'react-vendor';
          }
        },
      },
    },
  },
});

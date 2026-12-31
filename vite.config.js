import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve:{alias:{
    '@':fileURLToPath(new URL('./src',import.meta.url)),
    '@authorization':fileURLToPath(new URL('./src/authorization',import.meta.url)),
    '@domain':fileURLToPath(new URL('./src/domain',import.meta.url)),
    '@repositories':fileURLToPath(new URL('./src/repositories',import.meta.url)),
    '@state':fileURLToPath(new URL('./src/state',import.meta.url)),
    '@shared':fileURLToPath(new URL('./src/shared',import.meta.url)),
    '@features':fileURLToPath(new URL('./src/features',import.meta.url))
  }},
  server: { port: 5173 },
  build:{
    rollupOptions:{
      output:{
        manualChunks(id){
          if(id.includes('node_modules/@supabase'))return 'supabase-vendor';
          if(id.includes('node_modules/react/')||id.includes('node_modules/react-dom/')||id.includes('node_modules/scheduler/'))return 'react-vendor';
        }
      }
    }
  }
});

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The 3D chunk is about 1.1 MB (315 kB gzipped) and only loads where a model is shown.
  build: { chunkSizeWarningLimit: 1200 },
})

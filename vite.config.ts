import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' keeps all assets relative so GitHub Pages project subpaths work.
export default defineConfig({
  base: './',
  plugins: [react()],
})

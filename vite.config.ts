import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // relative Asset-Pfade: GitHub Pages liefert unter einem Unterpfad aus
  base: './',
  plugins: [react()],
})

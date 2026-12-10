import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // GSAP's plugin files are ES modules in a CommonJS package; bundle them for the prerender step.
  ssr: { noExternal: ['gsap'] },
})

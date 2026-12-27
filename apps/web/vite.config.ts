import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [react(), tailwindcss()], server: { port: 5173 },
  // the prerender step bundles its packages, so it runs the same on every machine
  ssr: { noExternal: true } })

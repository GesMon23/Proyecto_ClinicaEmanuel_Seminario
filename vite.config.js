import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Backend al que el servidor de desarrollo reenvía la API. API_DESTINO permite otro (las pruebas e2e usan uno propio).
const destino = process.env.API_DESTINO || 'http://localhost:3001'
const proxy = Object.fromEntries(
  ['/api', '/fotos', '/laboratorios', '/turnoLlamado', '/upload-foto'].map((ruta) => [ruta, { target: destino, changeOrigin: true }]),
)

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  }
})

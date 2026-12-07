/**
 * Vite build and dev-server configuration for the Interactive Campus Map SPA.
 * Enables React Fast Refresh and JSX compilation via `@vitejs/plugin-react`.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})

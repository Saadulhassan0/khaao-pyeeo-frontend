
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configure Vite with the React plugin.
// The DevTools integration is removed to hide its floating menu.
export default defineConfig({
  plugins: [react()],
})

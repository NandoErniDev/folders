import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Hosts are supplied by the environment so no VM hostname lands in the repo.
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}
const allowedHosts = (env.VITE_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean)

const hostOptions = {
  host: '0.0.0.0',
  port: 3012,
  strictPort: true,
  allowedHosts: allowedHosts.length > 0 ? allowedHosts : undefined,
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: hostOptions,
  preview: hostOptions,
})

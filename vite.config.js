import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['API_BASE_URL', 'VITE_API_URL'])
  const target = env.API_BASE_URL || env.VITE_API_URL || 'http://localhost:8080/api/v1.0'
  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '^/api/v1[.]0/': {
          target: target.replace(/\/+$/, ''),
          changeOrigin: true,
          rewrite: path => path.slice('/api/v1.0'.length),
          configure(proxy) {
            proxy.on('proxyReq', request => {
              request.removeHeader('origin')
              request.removeHeader('cookie')
            })
          },
        },
      },
    },
  }
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Content Security Policy: hanya skrip dari laman sendiri dibenarkan berjalan.
// Jika menambah embed atau perkhidmatan luar baharu, tambah domainnya di sini.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'", // wasm: model 3D
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "media-src 'self' https: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co blob: data:",
  'frame-src https://*.facebook.com https://*.tiktok.com https://*.google.com https://*.google.com.my',
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ')

// Build sahaja: pelayan dev Vite memerlukan skrip inline
const cspPlugin = {
  name: 'sktm-csp',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
  ],
}

export default defineConfig({
  plugins: [react(), cspPlugin],
  base: '/',
})

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

const cfAsyncModuleScriptPlugin = () => ({
  name: 'cfasync-module-script',
  transformIndexHtml(html: string) {
    return html.replace(
      /<script\s+type="module"(?![^>]*data-cfasync)/g,
      '<script data-cfasync="false" type="module"',
    )
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://localhost:8080'

  return {
    plugins: [vue(), cfAsyncModuleScriptPlugin()],
    esbuild: mode === 'production' ? { drop: ['console', 'debugger'] } : {},
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-qrcode': ['qrcode'],
            'vendor-vue-i18n': ['vue-i18n'],
          },
        },
      },
    },
    server: {
      host: '0.0.0.0', // 监听所有网络接口
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
        '/uploads': {
          target: proxyTarget,
          changeOrigin: true,
        },
        '/sitemap.xml': {
          target: proxyTarget,
          changeOrigin: true,
        },
        '/robots.txt': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  }
})

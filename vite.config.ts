import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import electron from 'vite-plugin-electron'
import electronRenderer from 'vite-plugin-electron-renderer'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    vue(),
    electron({
      main: {
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            lib: false,
            rollupOptions: {
              input: {
                main: resolve(__dirname, 'electron/main.ts')
              }
            }
          }
        }
      },
      preload: {
        input: {
          preload: resolve(__dirname, 'electron/preload.ts')
        },
        vite: {
          build: {
            outDir: 'dist-electron',
            lib: false,
            rollupOptions: {
              input: {
                preload: resolve(__dirname, 'electron/preload.ts')
              }
            }
          }
        }
      },
      renderer: {}
    }),
    electronRenderer()
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@electron': resolve(__dirname, 'electron'),
      '@backend': resolve(__dirname, 'backend'),
      '@database': resolve(__dirname, 'database')
    }
  },
  server: {
    port: 5173,
    strictPort: true
  },
  build: {
    target: 'ES2020'
  }
})

// Quasar App Config — https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from '#q-app/wrappers'
import { fileURLToPath } from 'node:url'

export default defineConfig((ctx) => {
  return {
    boot: ['i18n', 'fonts', 'theme', 'pwa'],

    css: ['app.scss'],

    extras: ['material-icons', 'material-icons-outlined'],

    build: {
      target: {
        browser: ['es2022', 'firefox115', 'chrome115', 'safari14'],
        node: 'node20'
      },
      // hash mode + relative base => dist/spa can be hosted in any sub-folder
      vueRouterMode: 'hash',
      publicPath: './',

      // relative asset paths in the built files, so dist/spa works from any folder (and offline)
      extendViteConf (viteConf) { viteConf.base = './' },

      vitePlugins: [
        ['@intlify/unplugin-vue-i18n/vite', {
          ssr: ctx.modeName === 'ssr',
          runtimeOnly: false,
          include: [fileURLToPath(new URL('./src/i18n', import.meta.url))]
        }]
      ]
    },

    devServer: {
      open: true
    },

    framework: {
      config: {
        brand: {
          primary: '#cf5230',
          secondary: '#2f2f38',
          accent: '#e3a83c',
          dark: '#0e0a0a',
          'dark-page': '#0e0a0a',
          positive: '#1f7a4f',
          negative: '#c62828',
          info: '#4a4a55',
          warning: '#e3a83c'
        },
        notify: { position: 'top', timeout: 2200 }
      },
      lang: 'bg',
      plugins: ['Notify', 'Dialog', 'LocalStorage']
    },

    animations: ['fadeIn', 'fadeOut', 'fadeInUp', 'zoomIn', 'bounceIn', 'pulse', 'tada', 'heartBeat'],

    ssr: { pwa: false, prodPort: 3000, middlewares: ['render'] },
    pwa: { workboxMode: 'GenerateSW' }
  }
})

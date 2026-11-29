// Quasar App Config — https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from '#q-app/wrappers'
import { fileURLToPath } from 'node:url'

export default defineConfig((ctx) => {
  return {
    boot: ['i18n', 'fonts', 'theme'],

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
          primary: '#b3261e',
          secondary: '#1f3f78',
          accent: '#e1a33b',
          dark: '#1a1414',
          positive: '#3f7d4e',
          negative: '#a3271c',
          info: '#2a5ca8',
          warning: '#e1a33b'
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

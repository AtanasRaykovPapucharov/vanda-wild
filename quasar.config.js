// Configuration for your app
// https://v2.quasar.dev/quasar-cli-vite/quasar-config-file

import { defineConfig } from '#q-app'

export default defineConfig((ctx) => {
  return {
    // i18n (+ език и тема), анимации, Supabase сесия – в този ред
    boot: ['i18n', 'motion', 'supabase'],

    css: ['app.scss'],

    extras: ['material-symbols-rounded'],

    build: {
      target: {},

      // history режим – чисти URL-и (/library, /account); Supabase връща токените в #hash
      // (на Vercel всички пътища се пренасочват към index.html – виж vercel.json)
      vueRouterMode: 'history',

      vitePlugins: [
        [
          '@intlify/unplugin-vue-i18n/vite',
          {
            // съобщенията са с параметри ({days}), затова runtimeOnly: false
            runtimeOnly: false,
            ssr: ctx.mode.ssr,
            include: [ctx.appPaths.resolve.app('src/i18n')]
          }
        ]
      ]
    },

    devServer: {
      port: 9000,
      open: true
    },

    framework: {
      config: {
        dark: true, // тъмна по подразбиране; светлата се пази в stores/prefs.js
        notify: { position: 'top', timeout: 3500 },
        loadingBar: { color: 'warning', size: '3px' }
      },
      lang: 'bg',
      iconSet: 'material-symbols-rounded',
      plugins: ['Notify', 'Dialog', 'Loading', 'LoadingBar', 'LocalStorage', 'SessionStorage', 'Dark']
    },

    animations: []
  }
})

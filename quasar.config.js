// Quasar App Config - https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from "#q-app/wrappers";
import { fileURLToPath } from "node:url";

// settings from the system environment (Vercel → Environment Variables); a local `.env` file is read by Quasar itself
const ENV_KEYS = [
    "ORDER_EMAIL",
    "SHOP_URL",
    "POSTCARD_PRICE",
    "DEDICATION_FROM",
    "SHOW_DEDICATION",
    "HUB_URL",
];
const systemEnv = Object.fromEntries(
    ENV_KEYS.filter(
        (k) => process.env[k] !== undefined && process.env[k] !== "",
    ).map((k) => [k, process.env[k]]),
);

export default defineConfig((ctx) => {
    return {
        boot: ["preload", "gbh", "i18n", "fonts", "theme", "pwa"],

        css: ["app.scss"],

        extras: ["material-icons"],

        build: {
          // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
          viteVuePluginOptions: {
            template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } }
          },
            env: systemEnv,
            target: {
                browser: ["es2022", "firefox115", "chrome115", "safari14"],
                node: "node20",
            },
            // hash mode + relative base => dist/spa can be hosted in any sub-folder
            vueRouterMode: "hash",
            publicPath: "/vandawild/",

            // relative asset paths in the built files, so dist/spa works from any folder (and offline)
            extendViteConf(viteConf) {
                viteConf.base = "./";
            },

            vitePlugins: [
                [
                    "@intlify/unplugin-vue-i18n/vite",
                    {
                        ssr: ctx.modeName === "ssr",
                        runtimeOnly: false,
                        include: [
                            fileURLToPath(
                                new URL("./src/i18n", import.meta.url),
                            ),
                        ],
                    },
                ],
            ],
        },

        devServer: {
            open: true,
        },

        framework: {
            config: {
                brand: {
                    primary: "#cf5230",
                    secondary: "#2f2f38",
                    accent: "#e3a83c",
                    dark: "#0e0a0a",
                    "dark-page": "#0e0a0a",
                    positive: "#1f7a4f",
                    negative: "#c62828",
                    info: "#4a4a55",
                    warning: "#e3a83c",
                },
                notify: { position: "top", timeout: 2200 },
            },
            lang: "bg",
            plugins: ["Notify", "Dialog", "LocalStorage"],
        },

        animations: [
            "fadeIn",
            "fadeOut",
            "fadeInUp",
            "zoomIn",
            "bounceIn",
            "pulse",
            "tada",
            "heartBeat",
        ],

        ssr: { pwa: false, prodPort: 3000, middlewares: ["render"] },
        pwa: { workboxMode: "GenerateSW" },
    };
});

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
    nitro: {
    preset: 'node-server',     // 产出 Node 可运行服务
    serveStatic: true,         // 让 Nitro 直接服务 .output/public
    noExternals: true          // 便于打包
  },
})

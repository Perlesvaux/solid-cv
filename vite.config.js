import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  base:'/' ,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'], // Add your static assets
      devOptions:{enabled:true},
      manifest: {
        name: 'Solid Résumé',
        short_name: 'SolidResume',
        description: 'Crea tu currículum en minutos. ¡Un CV que supera todos los filtros!',
        lang: 'es',
        theme_color: '#14213d',
        icons: [
            {
              "src": "favicon.png",
              "sizes": "192x192",
              "type": "image/png"
            }],
        start_url:'/' ,
        screenshots: [
        {
          src: "screenshot-narrow.png",
          sizes: "320x320",
          type: "image/png",
          form_factor: "narrow",
          label: "Narrow"
        },
        {
          src: "screenshot-wide.png",
          sizes: "320x320",
          type: "image/png",
          form_factor: "wide",
          label: "Wide"
        }
        ],
      },
      workbox: {
        runtimeCaching:[
          { urlPattern:/assets/, handler:'NetworkFirst' },
        ],
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'], // cache fonts too, so it works offline
      },

    })




  ],

})

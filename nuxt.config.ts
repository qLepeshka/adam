import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      jitsiDomain: process.env.NUXT_PUBLIC_JITSI_DOMAIN,
      jitsiScriptUrl: process.env.NUXT_PUBLIC_JITSI_SCRIPT_URL,
      apiServerUrl: process.env.NUXT_PUBLIC_API_BASE_URL,
      imagesBaseUrl: process.env.NUXT_PUBLIC_IMAGES_BASE_URL,
      supportChatName: process.env.NUXT_PUBLIC_SUPPORT_CHAT_NAME,
      supportUserId: process.env.NUXT_PUBLIC_SUPPORT_USER_ID,
    },
  },
  ssr: false,
  compatibilityDate: '2024-11-01',
  devtools: {
    enabled: false,
  },
  css: [
    '@fontsource/inter/400.css',
    '@fontsource/inter/500.css',
    '@fontsource/inter/600.css',
    '@fontsource/inter/700.css',
    '~/assets/css/tailwind.css',
    '~/assets/css/transitions.css',
  ],
  modules: ['@pinia/nuxt', '@vueuse/nuxt', '@nuxt/eslint'],
  build: {
    transpile: ['date-fns'],
  },
  vite: {
    plugins: [tailwindcss()],
  },
  app: {
    pageTransition: {
      name: 'page',
      mode: 'out-in',
    },
    layoutTransition: {
      name: 'layout',
      mode: 'out-in',
    },
  },
});

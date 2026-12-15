export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'description', content: 'Express Tradecom supplies electrical, lighting, ceiling fan and home automation products for homes, retailers and project teams.' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'shortcut icon', href: '/favicon.ico' }
      ]
    }
  },
  modules: [
    '@nuxt/image',
    '@nuxt/fonts',
    '@nuxtjs/seo',
    '@vueuse/nuxt',
    'vuetify-nuxt-module'
  ],
  css: ['~/assets/css/main.css'],
  hooks: {
    // Serve the home, products, categories and brands pages again under /ambiance (e.g. /ambiance, /ambiance/products).
    'pages:extend'(pages) {
      const copy = (page: any, root: boolean): any => ({
        ...page,
        name: page.name ? `ambiance-${page.name}` : page.name,
        path: root ? `/ambiance${page.path === '/' ? '' : page.path}` : page.path,
        children: page.children?.map((child: any) => copy(child, false))
      })
      const shared = pages.filter(page => page.path === '/' || /^\/(products|categories|brands)(\/|$)/.test(page.path))
      pages.push(...shared.map(page => copy(page, true)))
    }
  },
  runtimeConfig: {
    public: {
      apiBase: '',
      formsApiBase: 'https://portal.expresstradecom.in/',
      whatsappNumber: '917771009094', // override with NUXT_PUBLIC_WHATSAPP_NUMBER (digits with country code)
      ga4Id: 'G-D8C9C9E5JP',
      contactEmail: 'hello@expresstradecom.com'
    }
  },
  image: {
    format: ['webp', 'avif']
  },
  site: {
    url: 'https://expresstradecom.com',
    name: 'Express Tradecom',
    description: 'Modern, reliable electrical, lighting and home automation solutions.',
    defaultLocale: 'en',
    // Not live in production yet: keep search engines out. Change to true at launch.
    indexable: false
  },
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: ['/newsletter/**']
  },
  fonts: {
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Manrope', provider: 'google', weights: [400, 500, 600, 700, 800] }
    ]
  },
  vuetify: {
    moduleOptions: {},
    vuetifyOptions: {
      theme: {
        defaultTheme: 'express',
        themes: {
          express: {
            dark: false,
            colors: {
              primary: '#E10613',
              secondary: '#2E2E2E',
              surface: '#FFFFFF'
            }
          },
          ambiance: {
            dark: false,
            colors: {
              primary: '#CC9D58',
              secondary: '#252525',
              surface: '#FFFFFF',
              background: '#F5F1EA'
            }
          }
        }
      }
    }
  }
})

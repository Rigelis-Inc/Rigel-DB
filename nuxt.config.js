export default {
  // Global page headers: https://go.nuxtjs.dev/config-head
  target : 'static',

  server : {
    port : process.env.PORT || 3005
  },

  router: {
    base: "/test/"
  },

  head: {
    title: 'DataBase',
    htmlAttrs: {
      lang: 'en' 
    },
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { hid: 'description', name: 'description', content: '' },
      { name: 'format-detection', content: 'telephone=no' }
    ],
    link: [
      { 
        rel: 'icon', 
        type: 'image/x-icon', 
        href: '/favicon.ico' 
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"

      }
    ],
    script: [
      {css: ['vuesax/dist/vuesax.css', 'boxicons/css/boxicons.min.css'],  }
    ]
  },

  // Global CSS: https://go.nuxtjs.dev/config-css
  css: [
    "~/assets/scss/custom.scss",
    'bootstrap-icons/font/bootstrap-icons.css'
  ],

  // Plugins to run before rendering page: https://go.nuxtjs.dev/config-plugins
  plugins: [
    {
      src: "~/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js",
      mode: "client"
    },
    {
      src: "~/plugins/table-cards.js",
      mode: "client"
    }
  ],

  // Auto import components: https://go.nuxtjs.dev/config-components
  components: true,

  // Modules for dev and build (recommended): https://go.nuxtjs.dev/config-modules
  buildModules: [
  ],

  // Modules: https://go.nuxtjs.dev/config-modules
  modules: [
    '@nuxtjs/axios',
  ],

  // Build Configuration: https://go.nuxtjs.dev/config-build
  build: {
    publicPath: "nuxt/",
    postcss: {
      postcssOptions: {
        plugins: {
          cssnano: {
            preset: ["default", {
              minifyFontValues: { removeQuotes: false },
              svgo: false
            }]
          }
        }
      }
    }
  },

  //   axios: {
//     baseURL: '/updateronline/',
//     withCredentials: true
// },
}

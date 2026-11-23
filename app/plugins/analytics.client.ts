export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const consent = useCookie<boolean>('express_cookie_consent')
  const ga4Id = config.public.ga4Id as string

  if (!consent.value || !ga4Id) return

  useHead({
    script: [
      { src: `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`, async: true },
      { innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${ga4Id}',{anonymize_ip:true});` }
    ]
  })
})

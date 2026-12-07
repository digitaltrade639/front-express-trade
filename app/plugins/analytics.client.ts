// Google Analytics 4. Loads only after the visitor accepts cookies and NUXT_PUBLIC_GA4_ID is set.
type Gtag = (...args: unknown[]) => void
type GaWindow = typeof window & { dataLayer?: unknown[]; gtag?: Gtag }

export default defineNuxtPlugin((nuxtApp) => {
  const ga4Id = useRuntimeConfig().public.ga4Id as string
  if (!ga4Id) return

  const w = window as GaWindow
  let loaded = false

  const pageView = () => w.gtag?.('event', 'page_view', {
    page_title: document.title,
    page_location: location.href,
    page_path: location.pathname + location.search
  })

  function load(sendCurrentPage: boolean) {
    if (loaded) return
    loaded = true
    w.dataLayer = w.dataLayer || []
    // gtag.js needs the real `arguments` object, not an array.
    w.gtag = function () { w.dataLayer!.push(arguments) } as Gtag
    w.gtag('js', new Date())
    // Page views are sent by hand below, on every route change (the site is a single-page app).
    w.gtag('config', ga4Id, { anonymize_ip: true, send_page_view: false })
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`
    document.head.appendChild(script)
    if (sendCurrentPage) pageView()
  }

  // Already accepted on an earlier visit: load now; the first page:finish below sends that page's view.
  if (useCookie<boolean>('express_cookie_consent').value) load(false)

  // Accepted just now (CookieConsent fires this): load and count the page the visitor is on.
  window.addEventListener('express:consent', () => load(true))

  // Every page and route change (after the page title has updated).
  nuxtApp.hook('page:finish', () => { if (loaded) setTimeout(pageView, 0) })

  // Call, email, WhatsApp and document links, wherever they are on the site.
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!link || !loaded) return
    const href = link.getAttribute('href') || ''
    const where = location.pathname
    if (href.startsWith('tel:')) trackEvent('call_click', { link_url: href, page_path: where })
    else if (href.startsWith('mailto:')) trackEvent('email_click', { link_url: href, page_path: where })
    else if (/wa\.me|whatsapp\.com/i.test(href)) trackEvent('whatsapp_click', { link_url: href, page_path: where })
    else if (/\.(pdf|docx?|xlsx?)(\?|$)/i.test(href)) trackEvent('document_download', { link_url: href, page_path: where })
  })
})

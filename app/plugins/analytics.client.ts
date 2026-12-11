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
    page_path: location.pathname + location.search,
    visitor_type: getVisitorType()
  })

  // Visitor type as a GA4 user property too (unknown until the visitor picks one).
  const setVisitorProperty = () => w.gtag?.('set', 'user_properties', { visitor_type: getVisitorType() })

  // Scroll depth: one event per threshold per page.
  const thresholds = [25, 50, 75, 90]
  let sent = new Set<number>()
  function onScroll() {
    if (!loaded) return
    const doc = document.documentElement
    const scrollable = doc.scrollHeight - window.innerHeight
    if (scrollable <= 0) return
    const percent = (window.scrollY / scrollable) * 100
    for (const t of thresholds) {
      if (percent >= t && !sent.has(t)) {
        sent.add(t)
        trackEvent('scroll_depth', { percent: t, page_path: location.pathname })
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  function load(sendCurrentPage: boolean) {
    if (loaded) return
    loaded = true
    w.dataLayer = w.dataLayer || []
    // gtag.js needs the real `arguments` object, not an array.
    w.gtag = function () { w.dataLayer!.push(arguments) } as Gtag
    w.gtag('js', new Date())
    // Page views are sent by hand below, on every route change (the site is a single-page app).
    w.gtag('config', ga4Id, { anonymize_ip: true, send_page_view: false })
    setVisitorProperty()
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
  nuxtApp.hook('page:finish', () => {
    sent = new Set()
    if (!loaded) return
    setTimeout(pageView, 0)
    // Category navigation: /products/<category>
    const category = location.pathname.match(/^\/products\/([^/]+)\/?$/)?.[1]
    if (category) trackEvent('category_navigation', { category: decodeURIComponent(category) })
  })

  // Visitor picked (or changed) their type in the popup.
  window.addEventListener('express:visitor-type', () => { if (loaded) setVisitorProperty() })

  // Enquiry interactions: first time a visitor starts filling in a form (main content only, not search/footer).
  const startedForms = new WeakSet<Element>()
  document.addEventListener('focusin', (event) => {
    const field = event.target as HTMLInputElement | null
    if (!loaded || !field?.matches?.('input, textarea, select') || field.type === 'search') return
    const form = field.closest('form')
    if (!form || startedForms.has(form) || form.closest('footer, header, nav')) return
    startedForms.add(form)
    trackEvent('enquiry_form_start', { page_path: location.pathname })
  })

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

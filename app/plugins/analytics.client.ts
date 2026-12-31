// Google Analytics 4. Loads only after the visitor accepts cookies and NUXT_PUBLIC_GA4_ID is set.
type Gtag = (...args: unknown[]) => void
type GaWindow = typeof window & { dataLayer?: unknown[]; gtag?: Gtag }

export default defineNuxtPlugin((nuxtApp) => {
  const ga4Id = useRuntimeConfig().public.ga4Id as string
  if (!ga4Id) return

  const w = window as GaWindow
  let loaded = false
  // Popup answers saved on an earlier visit (a new answer is sent by VisitorTypeModal itself).
  const savedType = useCookie<string>('express_visitor_type', { maxAge: 60 * 60 * 24 })
  const savedLocation = useCookie<string>('express_visitor_location', { maxAge: 60 * 60 * 24 })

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
    // Before the first page view, so that view is already counted under the visitor's type.
    setVisitorProperties(savedType.value, savedLocation.value)
    // GA's own random ID for this browser (the "Effective user ID" in User explorer), repeated as a user
    // property so Free form reports can list pages per visitor. Not personal data.
    w.gtag('get', ga4Id, 'client_id', (clientId: string) => {
      w.gtag?.('set', 'user_properties', { visitor_id: clientId })
    })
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
    if (!loaded) return
    const target = event.target as Element | null

    // Generic event for every click on a link, button or other clickable element.
    const clickable = target?.closest?.('a, button, [role="button"], [role="tab"], [role="menuitem"], summary, label, input[type="submit"], input[type="button"]')
    const el = clickable || target
    if (el) {
      const text = (el.getAttribute?.('aria-label') || (el as HTMLElement).innerText || el.getAttribute?.('title') || '')
        .replace(/\s+/g, ' ').trim().slice(0, 100)
      trackEvent('click', {
        element_tag: el.tagName.toLowerCase(),
        element_text: text,
        element_id: el.id || '',
        element_classes: (typeof el.className === 'string' ? el.className : '').slice(0, 100),
        link_url: el.getAttribute?.('href') || '',
        page_path: location.pathname
      })
    }

    // Header clicks get their own event, with the part of the header they came from.
    if (el && target?.closest?.('.site-header, .mobile-tabs')) {
      const section = target.closest('.site-nav') ? 'main_nav'
        : target.closest('.site-mobile-menu') ? 'mobile_menu'
        : target.closest('.mobile-tabs') ? 'bottom_tabs'
        : target.closest('.site-brand') ? 'logo'
        : target.closest('.site-searchbox') ? 'search'
        : target.closest('.site-switch') ? 'site_switch'
        : target.closest('.site-contact') ? 'get_in_touch'
        : target.closest('.site-menu-toggle') ? 'menu_toggle'
        : 'other'
      const label = (el.getAttribute?.('aria-label') || (el as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 100)
      trackEvent('header_click', {
        header_section: section,
        element_text: label,
        link_url: el.getAttribute?.('href') || '',
        page_path: location.pathname
      })
    }

    const link = target?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!link) return
    const href = link.getAttribute('href') || ''
    const where = location.pathname
    if (href.startsWith('tel:')) trackEvent('call_click', { link_url: href, page_path: where })
    else if (href.startsWith('mailto:')) trackEvent('email_click', { link_url: href, page_path: where })
    else if (/wa\.me|whatsapp\.com/i.test(href)) trackEvent('whatsapp_click', { link_url: href, page_path: where })
    else if (/\.(pdf|docx?|xlsx?)(\?|$)/i.test(href)) trackEvent('document_download', { link_url: href, page_path: where })
  })
})

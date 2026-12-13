export type AnalyticsEvent =
  | 'page_view'
  | 'click'
  | 'header_click'
  | 'scroll_depth'
  | 'product_view'
  | 'category_navigation'
  | 'document_download'
  | 'enquiry_form_start'
  | 'enquiry_success'
  | 'whatsapp_click'
  | 'email_click'
  | 'call_click'
  | 'meeting_request'
  | 'career_application'
  | 'newsletter_signup'
  | 'newsletter_confirmed'

type Gtag = (...args: unknown[]) => void

// `window.gtag` only exists once GA4 has been loaded, which only happens after cookie consent and with a
// measurement ID set (see plugins/analytics.client.ts), so no event is sent otherwise. Never pass personal data.
export function trackEvent(event: AnalyticsEvent, params: Record<string, string | number> = {}) {
  if (typeof window === 'undefined') return
  ;(window as typeof window & { gtag?: Gtag }).gtag?.('event', event, params)
}

export function useAnalytics() {
  return { track: trackEvent }
}

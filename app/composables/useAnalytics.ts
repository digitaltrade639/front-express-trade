export type AnalyticsEvent =
  | 'page_view'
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

export function useAnalytics() {
  function track(event: AnalyticsEvent, params: Record<string, string | number> = {}) {
    const consent = useCookie<boolean>('express_cookie_consent')
    if (!consent.value || typeof window === 'undefined') return
    const gtag = (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag
    gtag?.('event', event, params)
  }
  return { track }
}

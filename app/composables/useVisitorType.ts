import type { VisitorType } from '~/types'

export function useVisitorType() {
  const consent = useCookie<boolean>('express_cookie_consent')
  const visitorType = useCookie<VisitorType | ''>('express_visitor_type', { maxAge: 60 * 60 * 24 }) // forgotten after 24 hours

  const visitorLocation = useCookie<string>('express_visitor_location', { maxAge: 60 * 60 * 24 })

  // A value saved before the visitor types changed (e.g. 'trader') is no longer valid: forget it.
  if (visitorType.value && !(visitorType.value in visitorTypeLabels)) visitorType.value = ''

  function setVisitorType(type: VisitorType) {
    if (consent.value) visitorType.value = type
  }

  return { visitorType, visitorLocation, setVisitorType }
}

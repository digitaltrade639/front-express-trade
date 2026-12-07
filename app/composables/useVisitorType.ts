import type { VisitorType } from '~/types'

export function useVisitorType() {
  const consent = useCookie<boolean>('express_cookie_consent')
  const visitorType = useCookie<VisitorType | ''>('express_visitor_type', { maxAge: 60 * 60 * 24 }) // forgotten after 24 hours

  function setVisitorType(type: VisitorType) {
    if (consent.value) visitorType.value = type
  }

  return { visitorType, setVisitorType }
}

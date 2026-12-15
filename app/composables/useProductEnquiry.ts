import type { Product } from '~/types'

const KEY = 'express_enquired_products' // legacy per-product list, no longer used: removed on sight
const DONE_KEY = 'express_enquiry_done'
const TTL = 3 * 24 * 60 * 60 * 1000 // the flag is deleted from the browser 3 days after the enquiry

const isDone = (): boolean => {
  try {
    localStorage.removeItem(KEY)
    const at = Number(localStorage.getItem(DONE_KEY))
    if (at && Date.now() - at < TTL) return true
    localStorage.removeItem(DONE_KEY) // missing, old format ('1') or older than 3 days
    return false
  }
  catch { return false }
}

/**
 * Clicking a product opens an enquiry popup first, then the detail page.
 * The visitor is asked only once: after any enquiry is submitted (remembered in this browser for 3 days),
 * every product opens straight to its detail page.
 */
export function useProductEnquiry() {
  const target = useState<Product | null>('enquiry-product', () => null)

  const hasEnquired = () => import.meta.client && isDone()

  function markEnquired(_slug?: string) {
    try { localStorage.setItem(DONE_KEY, String(Date.now())) } catch { /* storage blocked: fall back to asking again */ }
  }

  function openProduct(product: Product) {
    if (hasEnquired()) return navigateTo(productPath(product))
    target.value = product
  }

  const close = () => { target.value = null }

  return { target, hasEnquired, markEnquired, openProduct, close }
}

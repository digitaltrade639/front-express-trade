import type { Product } from '~/types'

const KEY = 'express_enquired_products'

const read = (): string[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}

/**
 * Clicking a product opens an enquiry popup first, then the detail page.
 * A product already enquired about (remembered in this browser) goes straight to its detail page,
 * so the popup never shows twice for the same product.
 */
export function useProductEnquiry() {
  const target = useState<Product | null>('enquiry-product', () => null)

  const hasEnquired = (slug: string) => import.meta.client && read().includes(slug)

  function markEnquired(slug: string) {
    const all = read()
    if (!all.includes(slug)) localStorage.setItem(KEY, JSON.stringify([...all, slug].slice(-200)))
  }

  function openProduct(product: Product) {
    if (hasEnquired(product.slug)) return navigateTo(productPath(product))
    target.value = product
  }

  const close = () => { target.value = null }

  return { target, hasEnquired, markEnquired, openProduct, close }
}

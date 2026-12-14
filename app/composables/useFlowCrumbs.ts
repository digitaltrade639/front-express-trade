import { getBrands, getCategories, getSubcategories } from '~/services/api'

export interface FlowCrumb { label: string; to: string }

const pretty = (slug: string) => slug.replaceAll('-', ' ').replace(/\b\w/g, ch => ch.toUpperCase())

// Breadcrumb for the Category -> Sub-category -> Brand path (everything after "Home"), so the product list and the
// product page can continue the same trail the visitor followed. `source` is read reactively; the names come
// from the same APIs as the browsing pages (cached), with the slug as a fallback.
export async function useFlowCrumbs(source: () => { category?: string; subcategory?: string; brand?: string; categoryName?: string; brandName?: string }) {
  const ambiance = inAmbiancePath()
  const category = () => source().category || ''
  const subcategory = () => source().subcategory || ''
  const brand = () => source().brand || ''

  // Started together (not awaited one by one) so each keeps the Nuxt context.
  const categories = useAsyncData(`all-categories-${ambiance}`, () => getCategories(ambiance))
  const subs = useAsyncData(
    () => `crumb-subs-${ambiance}-${category()}`,
    () => category() && subcategory() ? getSubcategories(category(), ambiance) : Promise.resolve([]),
    { watch: [category, subcategory] }
  )
  const brands = useAsyncData(
    () => `crumb-brands-${ambiance}-${category()}-${subcategory()}-${brand()}`,
    () => brand() ? getBrands(ambiance, { category: category() || undefined, subcategory: subcategory() || undefined }).catch(() => []) : Promise.resolve([]),
    { watch: [category, subcategory, brand] }
  )
  await Promise.all([categories, subs, brands])

  return computed<FlowCrumb[]>(() => {
    const s = source()
    if (!s.category) return []
    const out: FlowCrumb[] = [{ label: 'Categories', to: sitePath('/categories') }]
    const cat = categories.data.value?.find(c => c.slug === s.category)
    out.push({ label: cat?.name ?? s.categoryName ?? pretty(s.category), to: sitePath(`/categories/${s.category}`) })
    if (s.subcategory) {
      const sub = subs.data.value?.find(x => x.slug === s.subcategory)
      out.push({ label: sub?.name ?? pretty(s.subcategory), to: sitePath(`/categories/${s.category}/${s.subcategory}`) })
    }
    if (s.brand) {
      const names = s.brand.split(',').map(slug => brands.data.value?.find(b => b.slug === slug)?.name ?? (s.brandName && !s.brand!.includes(',') ? s.brandName : pretty(slug)))
      const query = new URLSearchParams({ category: s.category, ...(s.subcategory ? { subcategory: s.subcategory } : {}), brand: s.brand })
      out.push({ label: names.join(', '), to: sitePath(`/categories/products?${query}`) })
    }
    return out
  })
}

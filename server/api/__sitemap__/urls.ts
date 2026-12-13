// Feeds product, category, brand and job URLs from the backend API into the generated sitemap.xml.
import { defineSitemapEventHandler } from '#imports'

interface Item { slug?: string; category_slug?: string; children?: Item[] }

export default defineSitemapEventHandler(async () => {
  const base = useRuntimeConfig().public.formsApiBase as string
  if (!base) return []
  const get = async <T>(path: string, params?: Record<string, unknown>) => {
    try {
      return (await $fetch<{ data: T }>(`/api/v1${path}`, { baseURL: base, params })).data
    } catch {
      return null
    }
  }
  const urls: { loc: string; lastmod?: string }[] = []

  const categories = (await get<Item[]>('/categories/')) ?? []
  for (const c of categories) {
    if (c.slug) urls.push({ loc: `/products/${c.slug}` })
    for (const s of c.children ?? []) if (s.slug) urls.push({ loc: `/products/${s.slug}` })
  }

  const brands = (await get<Item[]>('/brands/')) ?? []
  for (const b of brands) if (b.slug) urls.push({ loc: `/brands/${b.slug}` })

  const jobs = (await get<Item[]>('/careers/jobs/')) ?? []
  for (const j of jobs) if (j.slug) urls.push({ loc: `/careers/${j.slug}` })

  // Products are paginated; cap the loop so a bad response can never spin forever.
  for (let page = 1; page <= 100; page++) {
    const data = await get<{ results: Item[]; next: string | null }>('/products/', { page })
    if (!data) break
    for (const p of data.results) if (p.slug && p.category_slug) urls.push({ loc: `/products/${p.category_slug}/${p.slug}` })
    if (!data.next) break
  }
  return urls
})

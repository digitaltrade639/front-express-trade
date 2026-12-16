import { categories, products, testimonials as mockTestimonials } from '~/data/mock'
import type { Brand, Category, Subcategory, Testimonial, HeroSlide, Job, PdfMatch, Product, ProductDocument, SpecGroup } from '~/types'

export interface ProductParams {
  search?: string
  category?: string
  brand?: string
  subcategory?: string
  application?: string
  finish?: string
  sort?: 'name' | 'newest'
  page?: number
  ambiance?: boolean // true -> only Ambiance products (`is_ambiance=true`); false/omitted -> no filter
}

const useMockForms = () => !useRuntimeConfig().public.formsApiBase
const formsApiBase = () => useRuntimeConfig().public.formsApiBase
const PLACEHOLDER = '/images/placeholder.svg'

// Every success response is { status, message, data }.
// `base` lets a function that awaits first keep using the runtime config it read before the Nuxt context was lost.
const apiGet = async <T>(path: string, params?: Record<string, unknown>, base: string = formsApiBase()) =>
  (await $fetch<{ data: T }>(`/api/v1${path}`, { baseURL: base, params })).data

interface SubcategoryDto { id: number; name: string; slug: string; image?: string | null }
interface CategoryDto extends SubcategoryDto { children?: SubcategoryDto[] }
interface ProductListDto {
  id: number; name: string; slug: string; short_description?: string
  category: string; category_slug: string; sub_category_slug?: string | null; brand?: string; brand_slug?: string; is_ambiance: boolean; is_featured: boolean; primary_image: string | null; youtube_url?: string | null
  pdf_match?: { document_title?: string; snippet?: string } | null
}
interface ProductDetailDto extends ProductListDto {
  description?: string
  key_features?: unknown
  images?: { image: string; is_primary?: boolean }[]
  specs?: { group?: string; key: string; value: string }[]
  variants?: { name: string; sku?: string; attributes?: Record<string, unknown> | null }[]
  documents?: { title: string; file: string; doc_type?: string; html?: string; orientation?: string }[]
  related_products?: ProductListDto[]
}

// List endpoints may answer with a plain array or a paginated { results } object.
const asList = <T>(data: T[] | { results: T[] }): T[] => Array.isArray(data) ? data : data.results ?? []

const mockCategoryImage = (slug: string) => categories.find(c => c.slug === slug)?.image

const toCategory = (c: CategoryDto): Category => ({
  id: String(c.id),
  name: c.name,
  slug: c.slug,
  image: c.image || mockCategoryImage(c.slug) || PLACEHOLDER,
  subcategories: (c.children ?? []).map(sc => ({ id: String(sc.id), name: sc.name, slug: sc.slug }))
})

const toProduct = (p: ProductListDto): Product => ({
  id: String(p.id),
  name: p.name,
  slug: p.slug,
  category: p.category,
  categorySlug: p.category_slug,
  subcategory: '',
  subcategorySlug: p.sub_category_slug || undefined,
  brandSlug: p.brand_slug || undefined,
  image: p.primary_image || PLACEHOLDER,
  gallery: [],
  description: p.short_description ?? '',
  overview: '',
  application: [],
  finish: [],
  features: [],
  specs: {},
  variants: [],
  documents: [],
  brand: p.brand ?? '',
  youtubeUrl: p.youtube_url || undefined,
  isAmbiance: p.is_ambiance,
  createdAt: '',
  pdfMatch: p.pdf_match?.snippet ? { documentTitle: p.pdf_match.document_title ?? '', snippet: p.pdf_match.snippet } as PdfMatch : null
})

// Backend: 'horizontal' / 'vertical' (landscape / portrait accepted too). Anything else = unknown.
const toOrientation = (v?: string): ProductDocument['orientation'] => {
  const o = (v ?? '').toLowerCase()
  if (o.startsWith('horizontal') || o.startsWith('landscape')) return 'horizontal'
  if (o.startsWith('vertical') || o.startsWith('portrait')) return 'vertical'
  return undefined
}
const DOC_TYPES: Record<string, ProductDocument['type']> = { datasheet: 'Datasheet', catalogue: 'Catalogue', other: 'Other' }

function groupSpecs(specs: NonNullable<ProductDetailDto['specs']>): SpecGroup[] {
  const groups = new Map<string, SpecGroup>()
  for (const sp of specs) {
    const name = sp.group || 'Specifications'
    if (!groups.has(name)) groups.set(name, { group: name, items: [] })
    groups.get(name)!.items.push({ key: sp.key, value: sp.value })
  }
  return [...groups.values()]
}

const toProductDetail = (p: ProductDetailDto): Product => {
  const gallery = (p.images ?? []).map(i => i.image)
  const features = Array.isArray(p.key_features) ? p.key_features.map(String) : []
  return {
    ...toProduct(p),
    image: p.primary_image || gallery[0] || PLACEHOLDER,
    gallery,
    overview: p.description ?? '',
    features,
    specs: Object.fromEntries((p.specs ?? []).map(sp => [sp.key, sp.value])),
    specGroups: groupSpecs(p.specs ?? []),
    variants: (p.variants ?? []).map(v => ({
      name: v.name,
      value: Object.values(v.attributes ?? {}).join(' / ') || v.sku || '',
      sku: v.sku || undefined
    })),
    documents: (p.documents ?? []).map(d => ({ name: d.title, url: d.file, type: DOC_TYPES[d.doc_type ?? ''] ?? 'Other', html: d.html || undefined, orientation: toOrientation(d.orientation) })),
    related: (p.related_products ?? []).map(toProduct)
  }
}

// Categories and brands have no is_ambiance filter on the API, so in Ambiance mode they are narrowed
// to the ones that have at least one Ambiance product.
async function ambianceSlugs() {
  const base = formsApiBase()
  const found = { categories: new Set<string>(), subcategories: new Set<string>(), brands: new Set<string>() }
  for (let page = 1; page <= 20; page++) {
    const data = await apiGet<Paginated<ProductListDto>>('/products/', { is_ambiance: true, page }, base)
    for (const p of data.results) {
      found.categories.add(p.category_slug)
      if (p.sub_category_slug) found.subcategories.add(p.sub_category_slug)
      if (p.brand_slug) found.brands.add(p.brand_slug)
    }
    if (!data.next) break
  }
  return found
}

export async function getCategories(ambiance = false): Promise<Category[]> {
  if (useMockForms()) {
    return ambiance ? categories.filter(c => products.some(p => p.isAmbiance && p.categorySlug === c.slug)) : categories
  }
  const [raw, found] = await Promise.all([apiGet<CategoryDto[] | { results: CategoryDto[] }>('/categories/'), ambiance ? ambianceSlugs() : null])
  const list = asList(raw).map(toCategory)
  if (!found) return list
  return list
    .map(c => ({ ...c, subcategories: c.subcategories?.filter(sc => found.subcategories.has(sc.slug)) }))
    .filter(c => found.categories.has(c.slug) || c.subcategories?.length)
}

interface BrandDto { id: number; name: string; slug: string; logo?: string | null; image?: string | null; description?: string }
const toBrand = (b: BrandDto): Brand => ({ id: String(b.id), name: b.name, slug: b.slug, logo: b.logo || '', image: b.image || '', description: b.description ?? '' })

// GET /api/v1/brands/ and /brands/{slug}/ (no mock: with no API configured there are no brands).
// With `category` (and optionally `subcategory`) only the brands that have products there come back:
// GET /api/v1/brands/?category=fans&subcategory=ceiling-fans
export async function getBrands(ambiance = false, filter: { category?: string; subcategory?: string } = {}): Promise<Brand[]> {
  if (useMockForms()) return []
  const [raw, found] = await Promise.all([
    apiGet<BrandDto[] | Paginated<BrandDto>>('/brands/', { category: filter.category || undefined, subcategory: filter.subcategory || undefined }),
    ambiance ? ambianceSlugs() : null
  ])
  const list = asList(raw).map(toBrand)
  if (!found) return list
  return list.filter(b => found.brands.has(b.slug))
}

// GET /api/v1/subcategories/?category=fans -> the sub-categories of one category (empty when it has none).
export async function getSubcategories(category: string, ambiance = false): Promise<Subcategory[]> {
  if (useMockForms()) return categories.find(c => c.slug === category)?.subcategories ?? []
  const [raw, found] = await Promise.all([
    apiGet<SubcategoryDto[] | Paginated<SubcategoryDto>>('/subcategories/', { category }),
    ambiance ? ambianceSlugs() : null
  ])
  const list = asList(raw).map(sc => ({ id: String(sc.id), name: sc.name, slug: sc.slug, image: sc.image || undefined }))
  return found ? list.filter(sc => found.subcategories.has(sc.slug)) : list
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  if (useMockForms()) return null
  try {
    return toBrand(await apiGet<BrandDto>(`/brands/${encodeURIComponent(slug)}/`))
  } catch (err: unknown) {
    if ((err as { statusCode?: number }).statusCode === 404) return null
    throw err
  }
}

// Testimonials are hard-coded in ~/data/mock for now. To use the API instead, fetch GET /api/v1/testimonials/
// (fields: id, author, company, designation, text). Testimonials have no photos, so the UI uses initials.
export async function getTestimonials(): Promise<Testimonial[]> {
  return mockTestimonials
}

interface BannerDto {
  id: number
  title: string
  subtitle?: string
  image_desktop: string
  image_mobile?: string | null
  alt?: string
  button_label?: string
  link_url?: string
  is_ambiance?: boolean
}

// The API has a single `title`; the hero highlights its last part (after " for ", " by " or " & ", else the last two words).
function splitTitle(title: string) {
  const match = [...title.matchAll(/ (for|by|&) /g)].pop()
  if (match?.index !== undefined) {
    const cut = match.index + match[0].length
    return { headline: title.slice(0, cut).trim(), highlightedText: title.slice(cut).trim() }
  }
  const words = title.trim().split(/\s+/)
  return { headline: words.slice(0, -2).join(' '), highlightedText: words.slice(-2).join(' ') }
}

const toSlide = (b: BannerDto, ambiance = false): HeroSlide => ({
  id: String(b.id),
  enabled: true,
  eyebrow: '',
  ...splitTitle(b.title),
  copy: b.subtitle ?? '',
  ctaLabel: b.button_label || 'Explore Products',
  // Ambiance banners always open the Ambiance product list, whatever link_url the backend sends.
  destination: ambiance ? '/ambiance/products' : (b.link_url || '/products'),
  image: b.image_desktop,
  imageMobile: b.image_mobile || undefined,
  alt: b.alt || b.title,
  mobileImagePosition: 'right center'
})

// GET /api/v1/banners/?is_ambiance= -> { status, message, data: Banner[] }. Banners come only from the backend (no built-in slides).
export async function getHeroSlides(ambiance = false): Promise<HeroSlide[]> {
  try {
    const data = await apiGet<BannerDto[]>('/banners/', { is_ambiance: ambiance })
    // Filter here too, in case the backend ignores the param but returns the field.
    const mine = (data ?? []).filter(b => b.is_ambiance === undefined || b.is_ambiance === ambiance)
    return mine.map(b => toSlide(b, ambiance))
  } catch {
    return []
  }
}

interface Paginated<T> { count: number; next?: string | null; previous?: string | null; results: T[] }

export async function getProducts(params: ProductParams = {}): Promise<{ items: Product[]; total: number; hasNext: boolean; hasPrev: boolean }> {
  const ambiance = !!params.ambiance
  if (useMockForms()) {
    let items = ambiance ? products.filter(p => p.isAmbiance) : [...products]
    if (params.brand) items = items.filter(p => params.brand!.split(',').includes(p.brand.toLowerCase().replaceAll(' ', '-')))
    if (params.category) items = items.filter(p => p.category.toLowerCase().replaceAll(' ', '-') === params.category)
    if (params.application) items = items.filter(p => p.application.includes(params.application!))
    if (params.finish) items = items.filter(p => p.finish.includes(params.finish!))
    if (params.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name))
    if (params.sort === 'newest') items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    if (params.search) items = items.filter(p => `${p.name} ${p.description}`.toLowerCase().includes(params.search!.toLowerCase()))
    return { items, total: items.length, hasNext: false, hasPrev: false }
  }
  // The API has no application/finish filter. `brand` may hold several slugs, comma separated (brand=usha,bajaj).
  const data = await apiGet<Paginated<ProductListDto>>('/products/', {
    category: params.category || undefined,
    subcategory: params.subcategory || undefined,
    brand: params.brand || undefined,
    is_ambiance: ambiance || undefined,
    search: params.search || undefined,
    ordering: params.sort === 'name' ? 'name' : params.sort === 'newest' ? '-created_at' : undefined,
    page: params.page
  })
  return { items: data.results.map(toProduct), total: data.count, hasNext: !!data.next, hasPrev: !!data.previous }
}

export async function getFeaturedProducts(ambiance = false): Promise<Product[]> {
  if (useMockForms()) return (await getProducts({ ambiance })).items.slice(0, 6)
  const base = formsApiBase()
  const data = await apiGet<Paginated<ProductListDto>>('/products/', { featured: true, is_ambiance: ambiance || undefined }, base)
  // Nothing marked featured yet: show the latest products instead (Ambiance only on the Ambiance home).
  if (!data.results.length) {
    const latest = await apiGet<Paginated<ProductListDto>>('/products/', { is_ambiance: ambiance || undefined, ordering: '-created_at' }, base)
    return latest.results.slice(0, 6).map(toProduct)
  }
  return data.results.slice(0, 6).map(toProduct)
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (useMockForms()) return products.find(product => product.slug === slug) ?? null
  try {
    return toProductDetail(await apiGet<ProductDetailDto>(`/products/${encodeURIComponent(slug)}/`))
  } catch (err: unknown) {
    if ((err as { statusCode?: number }).statusCode === 404) return null
    throw err
  }
}

interface JobDto { title: string; slug: string; location?: string; employment_type?: string; description?: string; created_at: string }
const EMPLOYMENT_TYPES: Record<string, string> = { full_time: 'Full time', part_time: 'Part time', contract: 'Contract', internship: 'Internship' }
const toJob = (j: JobDto): Job => ({
  title: j.title,
  slug: j.slug,
  location: j.location ?? '',
  employmentType: EMPLOYMENT_TYPES[j.employment_type ?? ''] ?? '',
  description: j.description ?? '',
  createdAt: j.created_at
})

// GET /api/v1/careers/jobs/ and /careers/jobs/{slug}/ (no mock: with no API configured there are simply no openings).
export async function getJobs(): Promise<Job[]> {
  if (useMockForms()) return []
  return (await apiGet<JobDto[]>('/careers/jobs/')).map(toJob)
}

export async function getJobBySlug(slug: string): Promise<Job | null> {
  if (useMockForms()) return null
  try {
    return toJob(await apiGet<JobDto>(`/careers/jobs/${encodeURIComponent(slug)}/`))
  } catch (err: unknown) {
    if ((err as { statusCode?: number }).statusCode === 404) return null
    throw err
  }
}

async function mockSubmit(message: string) {
  await new Promise(resolve => setTimeout(resolve, 450))
  return { status: 'success', message, data: null }
}

export const submitProductEnquiry = (body: Record<string, unknown>) => useMockForms() ? mockSubmit('Thank you. Your product enquiry has been received.') : $fetch('/api/v1/enquiries/product/', { baseURL: formsApiBase(), method: 'POST', body })
export const submitContactEnquiry = (body: Record<string, unknown>) => useMockForms() ? mockSubmit('Thank you. We will contact you soon.') : $fetch('/api/v1/enquiries/contact/', { baseURL: formsApiBase(), method: 'POST', body })
export const submitCareerApplication = (body: FormData) => useMockForms() ? mockSubmit('Your application has been submitted.') : $fetch('/api/v1/careers/apply/', { baseURL: formsApiBase(), method: 'POST', body })
export interface FormResponse {
  status: string
  message: string
  data: { meeting?: { token: string; state: string; poll_url: string; poll_after_seconds: number; wait_seconds: number } } | null
}

// Live meeting (instant): response data contains a `meeting` object to poll.
export const requestInstantMeeting = (body: Record<string, unknown>) => useMockForms() ? mockSubmit('Your meeting request is pending confirmation.') : $fetch<FormResponse>('/api/v1/meetings/instant/', { baseURL: formsApiBase(), method: 'POST', body })
export const requestScheduledMeeting = (body: Record<string, unknown>) => useMockForms() ? mockSubmit('Your meeting request is pending confirmation.') : $fetch<FormResponse>('/api/v1/meetings/scheduled/', { baseURL: formsApiBase(), method: 'POST', body })
export const requestMeeting = requestScheduledMeeting

// Polled by the visitor's page; no cookies, never cached. `pollUrl` is the path from the `meeting` object.
export const getMeetingStatus = (pollUrl: string) => $fetch.raw(pollUrl, { baseURL: formsApiBase(), cache: 'no-store', credentials: 'omit' })
export const subscribeNewsletter = (body: { email: string; consent: boolean }) => useMockForms() ? mockSubmit('You have been subscribed.') : $fetch('/api/v1/newsletter/subscribe/', { baseURL: formsApiBase(), method: 'POST', body })

// POST only: the confirmation link in the email opens /newsletter/confirm/<token>, which calls this.
export const confirmNewsletter = (token: string) => useMockForms() ? mockSubmit('Your subscription is confirmed. Thank you!') : $fetch<FormResponse>(`/api/v1/newsletter/confirm/${encodeURIComponent(token)}/`, { baseURL: formsApiBase(), method: 'POST' })

// POST only (idempotent): the unsubscribe link in newsletter emails opens /newsletter/unsubscribe/<token>.
export const unsubscribeNewsletter = (token: string) => useMockForms() ? mockSubmit('You have been unsubscribed and will no longer receive our emails.') : $fetch<FormResponse>(`/api/v1/newsletter/unsubscribe/${encodeURIComponent(token)}/`, { baseURL: formsApiBase(), method: 'POST' })

export interface SiteSettings { ambianceUrl: string; contactPhone: string; contactEmail: string; address: string }

// GET /api/v1/site-settings/. `ambiance_url` may be an internal path ("/ambiance") or the separate Ambiance domain.
export async function getSiteSettings(): Promise<SiteSettings> {
  const fallback: SiteSettings = { ambianceUrl: '/ambiance', contactPhone: '', contactEmail: '', address: '' }
  if (useMockForms()) return fallback
  try {
    const d = await apiGet<{ ambiance_url?: string; contact_phone?: string; contact_email?: string; address?: string }>('/site-settings/')
    return { ambianceUrl: d.ambiance_url || fallback.ambianceUrl, contactPhone: d.contact_phone ?? '', contactEmail: d.contact_email ?? '', address: d.address ?? '' }
  } catch {
    return fallback
  }
}

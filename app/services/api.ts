import { categories, heroSlides, products } from '~/data/mock'
import type { Category, HeroSlide, Product } from '~/types'

export interface ProductParams {
  category?: string
  subcategory?: string
  application?: string
  finish?: string
  sort?: 'name' | 'newest'
  page?: number
}

const useMock = () => !useRuntimeConfig().public.apiBase
const useMockForms = () => !useRuntimeConfig().public.formsApiBase
const formsApiBase = () => useRuntimeConfig().public.formsApiBase

export async function getCategories(): Promise<Category[]> {
  if (!useMock()) return $fetch<Category[]>('/categories', { baseURL: useRuntimeConfig().public.apiBase })
  return categories
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  if (!useMock()) return $fetch<HeroSlide[]>('/hero-slides', { baseURL: useRuntimeConfig().public.apiBase })
  return heroSlides
}

export async function getProducts(params: ProductParams = {}): Promise<{ items: Product[]; total: number }> {
  if (!useMock()) return $fetch('/products/', { baseURL: useRuntimeConfig().public.apiBase, params })
  let items = [...products]
  if (params.category) items = items.filter(p => p.category.toLowerCase().replaceAll(' ', '-') === params.category)
  if (params.application) items = items.filter(p => p.application.includes(params.application!))
  if (params.finish) items = items.filter(p => p.finish.includes(params.finish!))
  if (params.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name))
  if (params.sort === 'newest') items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return { items, total: items.length }
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const result = await getProducts()
  return result.items.slice(0, 6)
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!useMock()) return $fetch<Product>(`/products/${slug}/`, { baseURL: useRuntimeConfig().public.apiBase })
  return products.find(product => product.slug === slug) ?? null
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

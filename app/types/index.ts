// Values are what the backend expects in `visitor_type`.
export type VisitorType = 'consumer' | 'consultant' | 'retailer' | 'project_partner' | 'industrial_partner'

export interface Category {
  id: string
  name: string
  slug: string
  image: string
  subcategories?: Subcategory[]
}

export interface Subcategory {
  id: string
  name: string
  slug: string
  image?: string
}

export interface ProductVariant {
  name: string
  value: string
  sku?: string
}

export interface SpecGroup {
  group: string
  items: { key: string; value: string }[]
}

export interface ProductDocument {
  name: string
  url: string
  type: 'Datasheet' | 'Catalogue' | 'Other'
  html?: string
  // Page layout of the PDF, set in the admin panel. Missing = detected from the first page in the viewer.
  orientation?: 'horizontal' | 'vertical'
}

export interface PdfMatch {
  documentTitle: string
  snippet: string
}

export interface Product {
  id: string
  name: string
  slug: string
  category: string
  categorySlug?: string
  subcategory: string
  subcategorySlug?: string
  brandSlug?: string
  image: string
  gallery: string[]
  description: string
  overview: string
  application: string[]
  finish: string[]
  features: string[]
  specs: Record<string, string>
  specGroups?: SpecGroup[]
  variants: ProductVariant[]
  documents: ProductDocument[]
  brand: string
  isAmbiance?: boolean
  createdAt: string
  related?: Product[]
  pdfMatch?: PdfMatch | null
  youtubeUrl?: string
}

export interface HeroSlide {
  id: string
  enabled: boolean
  eyebrow: string
  headline: string
  highlightedText: string
  copy: string
  ctaLabel: string
  destination: string
  image: string
  imageMobile?: string
  alt: string
  mobileImagePosition?: string
}

export interface Job {
  title: string
  slug: string
  location: string
  employmentType: string
  description: string
  createdAt: string
}

export interface Brand {
  id: string
  name: string
  slug: string
  logo: string
  image: string
  description: string
}

export interface Testimonial {
  id: string
  author: string
  company: string
  designation: string
  text: string
}

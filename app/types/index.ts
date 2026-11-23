export type VisitorType = 'Customer' | 'Retailer' | 'Trader' | 'Distributor' | 'Premium Retailer'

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
}

export interface ProductVariant {
  name: string
  value: string
}

export interface ProductDocument {
  name: string
  url: string
  type: 'Datasheet' | 'Catalogue'
}

export interface Product {
  id: string
  name: string
  slug: string
  category: string
  subcategory: string
  image: string
  gallery: string[]
  description: string
  overview: string
  application: string[]
  finish: string[]
  features: string[]
  specs: Record<string, string>
  variants: ProductVariant[]
  documents: ProductDocument[]
  brand: string
  isAmbiance?: boolean
  createdAt: string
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
  alt: string
  mobileImagePosition?: string
}

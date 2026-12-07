import type { Product } from '~/types'

export const productPath = (p: Pick<Product, 'category' | 'categorySlug' | 'slug'>) =>
  sitePath(`/products/${p.categorySlug || p.category.toLowerCase().replaceAll(' ', '-')}/${p.slug}`)

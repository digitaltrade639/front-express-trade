<script setup lang="ts">
import { getBrands, getCategories, getSubcategories } from '~/services/api'

// Category -> its sub-categories; a category without any goes straight to its brands.
const route = useRoute()
const slug = route.params.category as string
const ambiance = inAmbiancePath()

const { data: categories } = await useAsyncData(`all-categories-${ambiance}`, () => getCategories(ambiance))
const category = computed(() => categories.value?.find(c => c.slug === slug))
if (!category.value) throw createError({ statusCode: 404, statusMessage: 'Category not found', fatal: true })

const { data: subcategories } = await useAsyncData(`subcategories-${ambiance}-${slug}`, () => getSubcategories(slug, ambiance))
const hasSubs = computed(() => !!subcategories.value?.length)
const { data: brands } = await useAsyncData(`category-brands-${ambiance}-${slug}`, () => hasSubs.value ? Promise.resolve([]) : getBrands(ambiance, { category: slug }))

const productsLink = (query: Record<string, string>) => sitePath(`/categories/products?${new URLSearchParams(query)}`)

useSeoMeta({
  title: () => `${category.value?.name} Products`,
  description: () => `Browse ${category.value?.name} from Express Tradecom by ${hasSubs.value ? 'sub-category' : 'brand'}.`
})
</script>

<template>
  <CategoryFlow
    :crumbs="[{ label: 'Home', to: sitePath('/') }, { label: 'Categories', to: sitePath('/categories') }, { label: category!.name }]"
    eyebrow="Category"
    :title="category!.name"
    :intro="hasSubs ? 'Pick a sub-category to see the brands we offer.' : 'Pick a brand to see its products in this category.'"
    :subcategories="subcategories ?? []"
    :sub-link="sub => sitePath(`/categories/${slug}/${sub.slug}`)"
    :brands="brands ?? []"
    :brand-link="brand => productsLink({ category: slug, brand: brand.slug })"
    :all-link="productsLink({ category: slug })"
    :all-label="`View all ${category!.name} products`"
  />
</template>

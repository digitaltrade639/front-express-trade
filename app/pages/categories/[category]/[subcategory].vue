<script setup lang="ts">
import { getBrands, getCategories, getSubcategories } from '~/services/api'

// Sub-category -> the brands that have products in it; a brand opens the product list.
const route = useRoute()
const slug = route.params.category as string
const subSlug = route.params.subcategory as string
const ambiance = inAmbiancePath()

const { data: categories } = await useAsyncData(`all-categories-${ambiance}`, () => getCategories(ambiance))
const category = computed(() => categories.value?.find(c => c.slug === slug))
if (!category.value) throw createError({ statusCode: 404, statusMessage: 'Category not found', fatal: true })

const { data: subcategories } = await useAsyncData(`subcategories-${ambiance}-${slug}`, () => getSubcategories(slug, ambiance))
const subcategory = computed(() => subcategories.value?.find(s => s.slug === subSlug))
if (!subcategory.value) throw createError({ statusCode: 404, statusMessage: 'Sub-category not found', fatal: true })

const { data: brands } = await useAsyncData(`subcategory-brands-${ambiance}-${slug}-${subSlug}`, () => getBrands(ambiance, { category: slug, subcategory: subSlug }))

const productsLink = (query: Record<string, string>) => sitePath(`/categories/products?${new URLSearchParams(query)}`)

useSeoMeta({
  title: () => `${subcategory.value?.name} - ${category.value?.name}`,
  description: () => `Browse ${subcategory.value?.name} by brand at Express Tradecom.`
})
</script>

<template>
  <CategoryFlow
    :crumbs="[
      { label: 'Home', to: sitePath('/') },
      { label: 'Categories', to: sitePath('/categories') },
      { label: category!.name, to: sitePath(`/categories/${slug}`) },
      { label: subcategory!.name }
    ]"
    eyebrow="Sub-category"
    :title="subcategory!.name"
    intro="Pick a brand to see its products."
    :brands="brands ?? []"
    :brand-link="brand => productsLink({ category: slug, subcategory: subSlug, brand: brand.slug })"
    :all-link="productsLink({ category: slug, subcategory: subSlug })"
    :all-label="`View all ${subcategory!.name}`"
  />
</template>

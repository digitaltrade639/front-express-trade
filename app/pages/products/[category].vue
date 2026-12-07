<script setup lang="ts">
import { getCategories, getProducts } from '~/services/api'

const route = useRoute()
// The nested product page (/products/:category/:slug) renders through <NuxtPage>; only list when no slug.
const { data: result } = await useAsyncData(
  () => `category-products-${route.params.category}`,
  () => route.params.slug ? Promise.resolve(null) : getProducts({ category: route.params.category as string, sort: 'name' }),
  { watch: [() => route.params.category] }
)

const { data: allCategories } = await useAsyncData('all-categories', getCategories)
// Category (and its sub-categories) for this slug, whether it is a parent or a child.
const current = computed(() => {
  const slug = route.params.category as string
  const list = allCategories.value ?? []
  const parent = list.find(c => c.slug === slug) ?? list.find(c => c.subcategories?.some(s => s.slug === slug))
  return { parent, active: slug }
})
const title = computed(() => {
  const { parent, active } = current.value
  return parent?.slug === active ? parent.name : parent?.subcategories?.find(s => s.slug === active)?.name ?? active.replaceAll('-', ' ')
})
</script>

<template>
  <div>
    <NuxtPage v-if="$route.params.slug" />
    <div v-else class="section-space">
      <div class="container-site">
        <nav class="mb-6 text-sm text-neutral-500" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink> / <NuxtLink to="/products">Products</NuxtLink> / <span class="capitalize">{{ title }}</span></nav>
        <h1 class="text-4xl font-semibold capitalize md:text-5xl">{{ title }}</h1>
        <div v-if="current.parent?.subcategories?.length" class="subcat-chips" aria-label="Sub-categories">
          <NuxtLink :to="`/products/${current.parent.slug}`" :class="{ 'is-active': current.active === current.parent.slug }">All {{ current.parent.name }}</NuxtLink>
          <NuxtLink v-for="sub in current.parent.subcategories" :key="sub.id" :to="`/products/${sub.slug}`" :class="{ 'is-active': current.active === sub.slug }">{{ sub.name }}</NuxtLink>
        </div>
        <p class="mt-4 max-w-2xl text-neutral-600">Explore products in this category. Use the enquiry action to discuss availability and project requirements.</p>
        <div v-if="result?.items.length" class="home-product-grid mt-9">
          <ProductCard v-for="product in result.items" :key="product.id" :product="product" variant="catalogue" />
        </div>
        <p v-else class="mt-9 text-neutral-600">No products in this category yet.</p>
        <div class="mt-9"><NuxtLink to="/products" class="rounded-lg border border-neutral-300 px-5 py-3 font-semibold">View All Products</NuxtLink></div>
      </div>
    </div>
  </div>
</template>

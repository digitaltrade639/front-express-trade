<script setup lang="ts">
import { getCategories, getProducts } from '~/services/api'
const route = useRoute()
const { data: categories } = await useAsyncData('categories', getCategories)
const sort = ref((route.query.sort as 'name' | 'newest') || 'newest')
const application = ref(route.query.application as string || '')
const finish = ref(route.query.finish as string || '')
const { data: result } = await useAsyncData(() => `products-${sort.value}-${application.value}-${finish.value}`, () => getProducts({ sort: sort.value, application: application.value, finish: finish.value }))
useSeoMeta({ title: 'Products | Express Tradecom', description: 'Browse electrical, lighting and automation products.' })
</script>
<template>
  <div class="section-space">
    <div class="container-site">
      <nav class="mb-6 text-sm text-neutral-500" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink> / <span>Products</span></nav>
      <div class="mb-9 flex items-end justify-between"><div><p class="mb-3 text-sm font-bold uppercase tracking-widest text-brand-red">Catalogue</p><h1 class="text-4xl font-semibold md:text-5xl">Explore Products</h1></div><label class="text-sm">Sort <select v-model="sort" class="ml-2 rounded-lg border border-neutral-300 px-3 py-2"><option value="newest">Newest</option><option value="name">Name</option></select></label></div>
      <div class="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside class="h-fit rounded-card border border-neutral-200 p-5">
          <h2 class="font-semibold">Filters</h2>
          <label class="mt-5 block text-sm font-medium">Category<select class="mt-2 w-full rounded-lg border border-neutral-300 px-3 py-2"><option>All categories</option><option v-for="category in categories" :key="category.id">{{ category.name }}</option></select></label>
          <label class="mt-4 block text-sm font-medium">Application<select v-model="application" class="mt-2 w-full rounded-lg border border-neutral-300 px-3 py-2"><option value="">All</option><option>Residential</option><option>Commercial</option><option>Hospitality</option></select></label>
          <label class="mt-4 block text-sm font-medium">Finish<select v-model="finish" class="mt-2 w-full rounded-lg border border-neutral-300 px-3 py-2"><option value="">All</option><option>Black</option><option>White</option><option>Brass</option></select></label>
        </aside>
        <div><p class="mb-5 text-sm text-neutral-500">{{ result?.total || 0 }} products</p><div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"><ProductCard v-for="product in result?.items" :key="product.id" :product="product" /></div></div>
      </div>
    </div>
  </div>
</template>

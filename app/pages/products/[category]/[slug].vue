<script setup lang="ts">
import { getProductBySlug } from '~/services/api'
const route = useRoute()
const { data: product } = await useAsyncData(`product-${route.params.slug}`, () => getProductBySlug(route.params.slug as string))
const activeTab = ref('Product Details')
const tabs = ['Product Details', 'Specifications', 'Applications', 'Downloads', 'Related Products']
const fullScreen = ref(false)
if (!product.value) throw createError({ statusCode: 404, statusMessage: 'Product not found' })

useSeoMeta({
  title: `${product.value.name} | Express Tradecom`,
  description: product.value.description,
  ogTitle: product.value.name,
  ogDescription: product.value.description
})
</script>

<template>
  <div v-if="product" class="section-space">
    <div class="container-site">
      <nav class="mb-7 text-sm text-neutral-500" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink> / <NuxtLink to="/products">Products</NuxtLink> / <span class="capitalize">{{ route.params.category?.toString().replaceAll('-', ' ') }}</span> / <span>{{ product.name }}</span></nav>
      <div class="grid gap-8 lg:grid-cols-[1.05fr_.95fr_360px]">
        <div>
          <button type="button" class="placeholder-media block aspect-square w-full overflow-hidden rounded-card" aria-label="Open product image fullscreen" @click="fullScreen=true">
            <!-- Placeholder product image: replace with approved photography. -->
            <NuxtImg :src="product.image" :alt="product.name" class="h-full w-full object-cover" />
          </button>
          <div class="mt-3 flex gap-3"><button v-for="(image, index) in product.gallery" :key="index" type="button" class="placeholder-media h-20 w-20 overflow-hidden rounded-lg border border-neutral-200"><NuxtImg :src="image" :alt="`${product.name} view ${index + 1}`" class="h-full w-full object-cover" /></button></div>
        </div>
        <div>
          <p class="font-bold text-brand-red">{{ product.category }}</p><h1 class="mt-3 text-4xl font-semibold">{{ product.name }}</h1><p class="mt-5 leading-7 text-neutral-600">{{ product.description }}</p>
          <div class="mt-6 grid grid-cols-2 gap-3"><div v-for="feature in product.features" :key="feature" class="rounded-lg border border-neutral-200 p-3 text-sm font-medium">{{ feature }}</div></div>
          <dl class="mt-7 divide-y divide-neutral-200 border-y border-neutral-200"><div v-for="(value, key) in product.specs" :key="key" class="grid grid-cols-2 py-3 text-sm"><dt class="font-semibold">{{ key }}</dt><dd class="text-neutral-600">{{ value }}</dd></div></dl>
        </div>
        <aside class="h-fit rounded-card border border-neutral-200 p-6 shadow-card lg:sticky lg:top-28">
          <h2 class="text-2xl font-semibold">Enquire Now</h2><EnquiryForm :product-name="product.name" :product-id="product.id" />
        </aside>
      </div>

      <div class="mt-14 border-b border-neutral-200">
        <div class="flex gap-7 overflow-x-auto" role="tablist" aria-label="Product information"><button v-for="tab in tabs" :key="tab" type="button" role="tab" :aria-selected="activeTab===tab" class="border-b-2 px-1 py-4 text-sm font-semibold whitespace-nowrap" :class="activeTab===tab ? 'border-brand-red text-brand-red' : 'border-transparent'" @click="activeTab=tab">{{ tab }}</button></div>
      </div>
      <div class="py-10">
        <div v-if="activeTab==='Product Details'" class="grid gap-8 md:grid-cols-2"><div><h2 class="text-3xl font-semibold">Product Details</h2><p class="mt-5 leading-8 text-neutral-600">{{ product.overview }}</p><ul class="mt-6 grid gap-3"><li v-for="feature in product.features" :key="feature" class="flex items-center gap-3"><span class="text-brand-red">✓</span>{{ feature }}</li></ul></div><div class="placeholder-media aspect-[4/3] rounded-card"><!-- Placeholder lifestyle image --></div></div>
        <dl v-else-if="activeTab==='Specifications'" class="max-w-2xl divide-y divide-neutral-200 border-y border-neutral-200"><div v-for="(value, key) in product.specs" :key="key" class="grid grid-cols-2 py-4"><dt class="font-semibold">{{ key }}</dt><dd>{{ value }}</dd></div></dl>
        <div v-else-if="activeTab==='Applications'" class="flex gap-3"><span v-for="application in product.application" :key="application" class="rounded-full bg-neutral-100 px-4 py-2">{{ application }}</span></div>
        <div v-else-if="activeTab==='Downloads'"><a v-for="document in product.documents" :key="document.url" :href="document.url" class="block max-w-xl border-b border-neutral-200 py-4 font-semibold">{{ document.name }} <span class="text-sm text-neutral-500">— {{ document.type }}</span></a><p v-if="!product.documents.length" class="text-neutral-500">No documents available.</p></div>
        <p v-else>Related product recommendations will appear here.</p>
      </div>
    </div>
    <div v-if="fullScreen" class="fixed inset-0 z-50 grid place-items-center bg-black/90 p-6" role="dialog" aria-modal="true" aria-label="Fullscreen product image" @click="fullScreen=false"><NuxtImg :src="product.image" :alt="product.name" class="max-h-[90vh] max-w-[90vw] object-contain" /></div>
  </div>
</template>

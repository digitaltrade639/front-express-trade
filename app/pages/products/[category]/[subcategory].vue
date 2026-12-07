<script setup lang="ts">
const route = useRoute()
</script>
<template>
  <section class="section-space"><div class="container-site"><nav class="mb-6 text-sm text-neutral-500" aria-label="Breadcrumb"><NuxtLink :to="sitePath('/')">Home</NuxtLink> / <NuxtLink :to="sitePath('/products')">Products</NuxtLink> / <span class="capitalize">{{ route.params.category?.toString().replaceAll('-', ' ') }}</span> / <span class="capitalize">{{ route.params.subcategory?.toString().replaceAll('-', ' ') }}</span></nav><h1 class="text-5xl font-semibold capitalize">{{ route.params.subcategory?.toString().replaceAll('-', ' ') }}</h1><NuxtLink :to="sitePath('/products')" class="mt-8 inline-block rounded-lg border border-neutral-300 px-5 py-3 font-semibold">Browse All Products</NuxtLink></div></section>
</template>

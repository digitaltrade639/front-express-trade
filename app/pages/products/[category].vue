<template>
  <div>
    <NuxtPage v-if="$route.params.slug" />
    <div v-else class="section-space">
      <div class="container-site">
        <nav class="mb-6 text-sm text-neutral-500" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink> / <NuxtLink to="/products">Products</NuxtLink> / <span class="capitalize">{{ $route.params.category?.toString().replaceAll('-', ' ') }}</span></nav>
        <h1 class="text-4xl font-semibold capitalize md:text-5xl">{{ $route.params.category?.toString().replaceAll('-', ' ') }}</h1>
        <p class="mt-4 max-w-2xl text-neutral-600">Explore products in this category. Use the enquiry action to discuss availability and project requirements.</p>
        <div class="mt-9"><NuxtLink to="/products" class="rounded-lg border border-neutral-300 px-5 py-3 font-semibold">View All Products</NuxtLink></div>
      </div>
    </div>
  </div>
</template>

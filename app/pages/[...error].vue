<script setup lang="ts">
setPageLayout(false)
useSeoMeta({ title: 'Page not found', robots: 'noindex, nofollow' })
</script>
<template>
  <main class="grid min-h-screen place-items-center px-5 text-center"><div><p class="text-7xl font-bold text-brand-red sm:text-8xl">404</p><h1 class="mt-4 text-2xl font-semibold sm:text-3xl">Page not found</h1><NuxtLink to="/" class="mt-7 inline-block rounded-lg bg-brand-red px-6 py-4 font-semibold text-white no-underline">Back to Home</NuxtLink></div></main>
</template>

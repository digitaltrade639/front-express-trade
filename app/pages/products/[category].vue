<script setup lang="ts">
// /products/:category/:slug is a product page (rendered through <NuxtPage>).
// /products/:category on its own is an old link: categories now live under /categories.
const route = useRoute()
if (!route.params.slug) await navigateTo(sitePath(`/categories/${route.params.category}`), { replace: true, redirectCode: 301 })
</script>

<template>
  <NuxtPage v-if="$route.params.slug" />
</template>

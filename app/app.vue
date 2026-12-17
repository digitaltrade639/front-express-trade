<script setup lang="ts">
import faviconUrl from '~/assets/favicon.svg'

const route = useRoute()

useHead({
  // Every page title ends with the site it belongs to: Ambiance inside /ambiance, Express Trade everywhere else.
  titleTemplate: (title?: string) => {
    const site = route.path === '/ambiance' || route.path.startsWith('/ambiance/') ? 'Ambience' : 'Express Trade'
    return title ? `${title} | ${site}` : site
  },
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: faviconUrl }
  ]
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

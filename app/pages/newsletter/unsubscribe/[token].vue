<script setup lang="ts">
definePageMeta({ layout: 'newsletter' })
const route = useRoute()
</script>

<template>
  <NewsletterStatus action="unsubscribe" :token="String(route.params.token)" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'newsletter' })
const route = useRoute()
</script>

<template>
  <NewsletterStatus action="confirm" :token="String(route.params.token)" />
</template>

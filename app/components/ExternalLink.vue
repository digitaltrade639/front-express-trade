<script setup lang="ts">
// Renders a NuxtLink for internal paths and a normal anchor (new-tab safe) for other domains.
const props = defineProps<{ to: string }>()
const external = computed(() => /^https?:\/\//i.test(props.to))
</script>

<template>
  <a v-if="external" :href="to" target="_blank" rel="noopener noreferrer"><slot /></a>
  <NuxtLink v-else :to="to"><slot /></NuxtLink>
</template>

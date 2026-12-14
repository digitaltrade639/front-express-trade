<script setup lang="ts">
import type { Category } from '~/types'
defineProps<{ category: Category }>()
</script>

<template>
  <NuxtLink :to="sitePath(`/categories/${category.slug}`)" class="home-category">
    <div class="home-category__image">
      <img :src="category.image" :alt="category.name" loading="lazy">
    </div>
    <div class="home-category__caption">
      <span>{{ category.name }}</span>
      <span class="home-round-arrow" aria-hidden="true"><v-icon icon="mdi-arrow-top-right" /></span>
    </div>
  </NuxtLink>
</template>

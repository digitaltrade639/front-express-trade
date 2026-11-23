<script setup lang="ts">
import type { Product } from '~/types'
defineProps<{ product: Product }>()
</script>

<template>
  <article class="home-product">
    <NuxtLink :to="`/products/${product.category.toLowerCase().replaceAll(' ', '-')}/${product.slug}`" class="home-product__image">
      <img :src="product.image" :alt="product.name" loading="lazy">
    </NuxtLink>
    <div class="home-product__body">
      <div>
        <h3>{{ product.name }}</h3>
        <p>{{ product.category }}</p>
      </div>
      <NuxtLink :to="`/products/${product.category.toLowerCase().replaceAll(' ', '-')}/${product.slug}`" class="home-product__link">View Details <span class="home-round-arrow" aria-hidden="true"><v-icon icon="mdi-arrow-top-right" /></span></NuxtLink>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Product } from '~/types'
withDefaults(defineProps<{ product: Product; variant?: 'home' | 'catalogue' }>(), { variant: 'home' })
</script>

<template>
  <article class="home-product" :class="{ 'catalogue-product': variant === 'catalogue' }">
    <NuxtLink :to="`/products/${product.category.toLowerCase().replaceAll(' ', '-')}/${product.slug}`" class="home-product__image">
      <img :src="product.image" :alt="product.name" loading="lazy">
    </NuxtLink>
    <div class="home-product__body">
      <div>
        <h3>{{ product.name }}</h3>
        <p>{{ product.category }}</p>
        <p v-if="variant === 'catalogue'" class="catalogue-product__description">{{ product.description }}</p>
      </div>
      <NuxtLink :to="`/products/${product.category.toLowerCase().replaceAll(' ', '-')}/${product.slug}`" class="home-product__link">View Details <span class="home-round-arrow" aria-hidden="true"><v-icon icon="mdi-arrow-top-right" /></span></NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.catalogue-product {
  border-color: #e9e6e1;
  border-radius: 11px;
  box-shadow: 0 4px 16px rgb(34 33 31 / 4%);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}
.catalogue-product:hover {
  transform: translateY(-3px);
  border-color: #d7d1ca;
  box-shadow: 0 12px 28px rgb(34 33 31 / 9%);
}
.catalogue-product .home-product__image { height: clamp(150px, 17vw, 220px); }
.catalogue-product .home-product__image img { object-position: center; }
.catalogue-product .home-product__body {
  display: flex;
  min-height: 132px;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.05rem 0.95rem;
}
.catalogue-product h3 {
  overflow: visible;
  color: #242321;
  font-size: 0.98rem;
  line-height: 1.4;
  text-overflow: clip;
  white-space: normal;
}
.catalogue-product .home-product__body p:not(.catalogue-product__description) {
  margin: 0.2rem 0 0;
  color: #e10613;
  font-size: 0.72rem;
  font-weight: 600;
}
.catalogue-product .home-product__body .catalogue-product__description {
  display: -webkit-box;
  overflow: hidden;
  margin: 0.6rem 0 0;
  color: #77736f;
  font-size: 0.78rem;
  line-height: 1.5;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.catalogue-product .home-product__link {
  font-size: 0.78rem;
}
.catalogue-product .home-round-arrow {
  display: grid;
  width: 1.8rem;
  height: 1.8rem;
  place-items: center;
  border: 1px solid #f1c7c9;
  border-radius: 50%;
}
.catalogue-product .home-round-arrow :deep(.v-icon) { font-size: 1rem; }
@media (max-width: 600px) {
  .catalogue-product .home-product__image { height: clamp(110px, 34vw, 165px); }
  .catalogue-product .home-product__body { min-height: 125px; padding: 0.75rem; }
  .catalogue-product h3 { font-size: 0.87rem; }
  .catalogue-product .home-product__body .catalogue-product__description { font-size: 0.72rem; }
}
@media (prefers-reduced-motion: reduce) {
  .catalogue-product { transition: none; }
  .catalogue-product:hover { transform: none; }
}
</style>

<script setup lang="ts">
import type { Product } from '~/types'
withDefaults(defineProps<{ product: Product; variant?: 'home' | 'catalogue' }>(), { variant: 'home' })

const { openProduct } = useProductEnquiry()

// Open the enquiry popup first; modified clicks (new tab) keep the normal link.
function onClick(event: MouseEvent, product: Product) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  openProduct(product)
}
</script>

<template>
  <article class="home-product" :class="{ 'catalogue-product': variant === 'catalogue' }">
    <NuxtLink :to="productPath(product)" class="home-product__image" :aria-label="`View ${product.name}`" @click="onClick($event, product)">
      <img :src="product.image" :alt="product.name" loading="lazy">
      <span v-if="variant === 'catalogue'" class="catalogue-product__badge">{{ product.category }}</span>
    </NuxtLink>
    <div class="home-product__body">
      <div>
        <h3>{{ product.name }}</h3>
        <p v-if="variant !== 'catalogue'">{{ product.category }}</p>
        <p v-if="variant === 'catalogue' && product.description" class="catalogue-product__description">{{ product.description }}</p>
        <p v-if="variant === 'catalogue' && product.pdfMatch" class="catalogue-product__match">
          <span><v-icon icon="mdi-file-document-outline" /> Found in {{ product.pdfMatch.documentTitle || 'catalogue' }}</span>
          <span v-html="sanitizeHtml(product.pdfMatch.snippet)"></span>
        </p>
      </div>
      <NuxtLink :to="productPath(product)" class="home-product__link" @click="onClick($event, product)">
        View Details <span class="home-round-arrow" aria-hidden="true"><v-icon icon="mdi-arrow-top-right" /></span>
      </NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.catalogue-product {
  overflow: hidden;
  border: 1px solid #ece8e2;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 2px 10px rgb(34 33 31 / 4%);
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
}
.catalogue-product:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.18), 0 4px 10px rgba(0, 0, 0, 0.08);
}
.catalogue-product .home-product__image { position: relative; display: block; height: auto; aspect-ratio: 4 / 3; overflow: hidden; background: #f3f1ed; }
.catalogue-product .home-product__image img { width: 100%; height: 100%; object-fit: cover; object-position: center; transition: transform 0.5s ease; }
.catalogue-product:hover .home-product__image img { transform: scale(1.06); }
.catalogue-product__badge {
  position: absolute; top: 12px; left: 12px; padding: 5px 11px; border-radius: 999px;
  background: rgb(255 255 255 / 92%); color: var(--brand-red-dark); font-size: 0.68rem; font-weight: 700; letter-spacing: 0.02em;
  backdrop-filter: blur(6px); box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
}
.catalogue-product .home-product__body { display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; min-height: 140px; padding: 1.1rem 1.15rem 1rem; }
.catalogue-product h3 { overflow: visible; color: #1f1e1c; font-size: 1.02rem; font-weight: 650; line-height: 1.35; text-overflow: clip; white-space: normal; }
.catalogue-product .home-product__body .catalogue-product__description {
  display: -webkit-box; overflow: hidden; margin: 0.5rem 0 0; color: #77736f; font-size: 0.82rem; line-height: 1.55;
  -webkit-box-orient: vertical; -webkit-line-clamp: 2;
}
.catalogue-product__match { display: grid; gap: 4px; margin: 0.7rem 0 0; padding: 9px 11px; border-left: 3px solid var(--brand-red); border-radius: 4px 8px 8px 4px; background: #fff7f7; color: #5b5651; font-size: 0.74rem; line-height: 1.5; }
.catalogue-product__match > span:first-child { display: inline-flex; align-items: center; gap: 4px; color: var(--brand-red-dark); font-weight: 700; }
.catalogue-product__match > span:last-child { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.catalogue-product__match :deep(mark) { padding: 0 2px; border-radius: 2px; background: #ffe08a; color: inherit; }
.catalogue-product .home-product__link { font-size: 0.82rem; font-weight: 650; }
.catalogue-product .home-round-arrow { display: grid; width: 2rem; height: 2rem; place-items: center; border: 1px solid #f1c7c9; border-radius: 50%; transition: background 0.2s, color 0.2s; }
.catalogue-product:hover .home-round-arrow { background: var(--brand-red); border-color: var(--brand-red); color: #fff; }
.catalogue-product .home-round-arrow :deep(.v-icon) { font-size: 1rem; }
@media (max-width: 600px) {
  .catalogue-product { border-radius: 12px; }
  .catalogue-product .home-product__body { min-height: 120px; padding: 0.8rem; }
  .catalogue-product h3 { font-size: 0.88rem; }
  .catalogue-product .home-product__body .catalogue-product__description { font-size: 0.74rem; }
}
@media (prefers-reduced-motion: reduce) {
  .catalogue-product, .catalogue-product .home-product__image img { transition: none; }
  .catalogue-product:hover, .catalogue-product:hover .home-product__image img { transform: none; }
}
</style>

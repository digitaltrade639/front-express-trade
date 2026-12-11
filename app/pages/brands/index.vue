<script setup lang="ts">
import { getBrands } from '~/services/api'

const ambiance = inAmbiancePath()
const { data: brands } = await useAsyncData(`brands-${ambiance}`, () => getBrands(ambiance))

useSeoMeta({ title: 'Brands | Express Tradecom', description: 'Explore the trusted brands we supply at Express Tradecom.' })
</script>

<template>
  <div class="catalogue-page">
    <div class="container-site">
      <nav style="margin-top:-20px" class="catalogue-breadcrumb" aria-label="Breadcrumb"><NuxtLink :to="sitePath('/')">Home</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" /><span>Brands</span></nav>

      <header class="catalogue-heading" style="margin-top:-15px">
        <div>
          <p class="catalogue-eyebrow"><span aria-hidden="true"></span> Our brands</p>
          <h2 class="my-n2">Brands we trust and supply.</h2>
          <p class="catalogue-intro">Choose a brand to see the products we offer from them.</p>
        </div>
        <div class="brands-total"><strong>{{ brands?.length ?? 0 }}</strong><span>brands<br>to explore</span></div>
      </header>

      <div v-if="brands?.length" class="brands-grid">
        <BrandCard v-for="brand in brands" :key="brand.id" :brand="brand" />
      </div>
      <p v-else class="brands-empty">No brands available right now.</p>
    </div>
  </div>
</template>

<style scoped>
.brands-total { display: flex; align-items: center; gap: 0.7rem; flex: 0 0 auto; margin-bottom: 0.25rem; color: #77736f; font-size: 0.75rem; line-height: 1.35; }
.brands-total strong { color: #242321; font-size: 2rem; font-weight: 600; letter-spacing: -0.06em; }
.brands-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.25rem; }
.brands-empty { padding: 3rem 0; color: #77736f; text-align: center; }
@media (max-width: 1100px) { .brands-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 800px) { .brands-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .brands-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem; } }
</style>

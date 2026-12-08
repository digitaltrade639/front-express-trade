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
        <NuxtLink v-for="brand in brands" :key="brand.id" :to="sitePath(`/brands/${brand.slug}`)" class="brand-card">
          <span class="brand-card__logo">
            <img v-if="brand.logo" :src="brand.logo" :alt="brand.name" loading="lazy">
            <strong v-else>{{ brand.name.charAt(0) }}</strong>
          </span>
          <h2>{{ brand.name }}</h2>
          <p v-if="brand.description">{{ brand.description }}</p>
          <span class="brand-card__link">View products <v-icon icon="mdi-arrow-right" /></span>
        </NuxtLink>
      </div>
      <p v-else class="brands-empty">No brands available right now.</p>
    </div>
  </div>
</template>

<style scoped>
.brands-total { display: flex; align-items: center; gap: 0.7rem; flex: 0 0 auto; margin-bottom: 0.25rem; color: #77736f; font-size: 0.75rem; line-height: 1.35; }
.brands-total strong { color: #242321; font-size: 2rem; font-weight: 600; letter-spacing: -0.06em; }
.brands-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.25rem; }
.brand-card { display: flex; flex-direction: column; align-items: flex-start; padding: 1.5rem; border: 1px solid #ece8e2; border-radius: 16px; background: #fff; color: inherit; text-decoration: none; transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s; }
.brand-card:hover { border-color: var(--brand-red); box-shadow: 0 10px 28px rgb(34 33 31 / 8%); transform: translateY(-2px); }
.brand-card__logo { display: grid; width: 100%; height: 7rem; place-items: center; margin-bottom: 1.1rem; border-radius: 12px; background: #f5f2ee; overflow: hidden; }
.brand-card__logo img { max-width: 70%; max-height: 70%; object-fit: contain; }
.brand-card__logo strong { color: var(--brand-red); font-size: 2.6rem; font-weight: 700; }
.brand-card h2 { margin: 0; color: #242321; font-size: 1.15rem; font-weight: 650; }
.brand-card p { margin: 0.4rem 0 0; color: #77736f; font-size: 0.85rem; line-height: 1.55; }
.brand-card__link { display: inline-flex; align-items: center; gap: 0.3rem; margin-top: auto; padding-top: 1rem; color: var(--brand-red); font-size: 0.82rem; font-weight: 650; }
.brands-empty { padding: 3rem 0; color: #77736f; text-align: center; }
@media (max-width: 1100px) { .brands-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 800px) { .brands-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .brands-grid { grid-template-columns: 1fr; } }
</style>

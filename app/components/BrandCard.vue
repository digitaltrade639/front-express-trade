<script setup lang="ts">
import type { Brand } from '~/types'
defineProps<{ brand: Brand }>()
</script>

<template>
  <NuxtLink :to="sitePath(`/brands/${brand.slug}`)" class="brand-tile">
    <span class="brand-tile__media" :class="{ 'has-image': brand.image }">
      <img v-if="brand.image" class="brand-tile__image" :src="brand.image" :alt="brand.name" loading="lazy">
      <span v-if="brand.logo" class="brand-tile__logo"><img :src="brand.logo" :alt="brand.image ? '' : brand.name" loading="lazy"></span>
      <strong v-else-if="!brand.image" class="brand-tile__initial">{{ brand.name.charAt(0) }}</strong>
    </span>
    <span class="brand-tile__body">
      <span class="brand-tile__name">{{ brand.name }}</span>
      <v-icon icon="mdi-arrow-top-right" class="brand-tile__arrow" aria-hidden="true" />
    </span>
  </NuxtLink>
</template>

<style scoped>
.brand-tile { display: flex; flex-direction: column; overflow: hidden; border: 1px solid #ece8e2; border-radius: 14px; background: #fff; color: #242321; text-decoration: none; transition: border-color .2s, box-shadow .2s, transform .2s; }
.brand-tile:hover { border-color: var(--brand-red); box-shadow: 0 10px 26px rgb(34 33 31 / 8%); transform: translateY(-2px); }
.brand-tile__media { position: relative; display: grid; aspect-ratio: 4 / 3; place-items: center; background: #f5f2ee; overflow: hidden; }
.brand-tile__image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .4s; }
.brand-tile:hover .brand-tile__image { transform: scale(1.04); }
.brand-tile__media.has-image::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 45%, rgb(0 0 0 / 35%)); }
.brand-tile__logo { position: relative; z-index: 1; display: grid; place-items: center; max-width: 62%; max-height: 62%; }
.brand-tile__logo img { max-width: 100%; max-height: 100%; object-fit: contain; }
.has-image .brand-tile__logo { position: absolute; left: 10px; bottom: 10px; width: 64px; height: 40px; max-width: none; max-height: none; padding: 6px 8px; border-radius: 8px; background: #fff; }
.brand-tile__initial { position: relative; z-index: 1; color: var(--brand-red); font-size: 2.6rem; font-weight: 700; }
.brand-tile__body { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px; }
.brand-tile__name { font-size: .98rem; font-weight: 650; }
.brand-tile__arrow { color: #9a958e; font-size: 1.1rem; transition: color .2s, transform .2s; }
.brand-tile:hover .brand-tile__arrow { color: var(--brand-red); transform: translate(2px, -2px); }
@media (max-width: 600px) { .brand-tile__body { padding: 9px 10px; } .brand-tile__name { font-size: .88rem; } .brand-tile__arrow { display: none; } }
</style>

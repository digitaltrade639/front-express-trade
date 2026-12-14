<script setup lang="ts">
import type { Brand } from '~/types'
// `to` overrides the default link (the brand's own page), e.g. to open the product list for a category + brand.
defineProps<{ brand: Brand; to?: string }>()
</script>

<template>
  <NuxtLink :to="to || sitePath(`/brands/${brand.slug}`)" class="brand-tile">
    <span class="brand-tile__media" :class="{ 'has-image': brand.image }">
      <img v-if="brand.logo" class="brand-tile__image" :src="brand.logo" :alt="brand.name" loading="lazy">
      <strong v-else-if="!brand.image" class="brand-tile__initial">{{ brand.name.charAt(0) }}</strong>
    </span>
    <span class="brand-tile__body">
      <span class="brand-tile__name">{{ brand.name }}</span>
      <v-icon icon="mdi-arrow-top-right" class="brand-tile__arrow" aria-hidden="true" />
    </span>
  </NuxtLink>
</template>

<style scoped>
.brand-tile { position: relative; display: flex; flex-direction: column; height: 100%; overflow: hidden; border: 1px solid #ece8e2; border-radius: 16px; background: #fff; color: #242321; text-decoration: none; box-shadow: 0 1px 2px rgb(34 33 31 / 4%); transition: border-color .25s, box-shadow .25s, transform .25s; }
.brand-tile::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--brand-red); transform: scaleX(0); transform-origin: left; transition: transform .3s; }
.brand-tile:hover, .brand-tile:focus-visible { border-color: #e3d9cd; box-shadow: 0 14px 30px rgb(34 33 31 / 12%); transform: translateY(-4px); outline: 0; }
.brand-tile:hover::after, .brand-tile:focus-visible::after { transform: scaleX(1); }
.brand-tile__media { position: relative; display: grid; aspect-ratio: 4 / 3; place-items: center; background: linear-gradient(145deg, #faf8f5, #efeae3); overflow: hidden; }
.brand-tile__image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .5s; }
.brand-tile:hover .brand-tile__image { transform: scale(1.06); }
.brand-tile__media.has-image::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 50%, rgb(0 0 0 / 22%)); }
.brand-tile__initial { position: relative; z-index: 1; display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: #fff; color: var(--brand-red); font-size: 1.8rem; font-weight: 700; box-shadow: 0 4px 14px rgb(34 33 31 / 10%); }
.brand-tile__body { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 13px 14px 14px; }
.brand-tile__name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .98rem; font-weight: 650; letter-spacing: -.01em; }
.brand-tile__arrow { flex: 0 0 auto; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #f4f1ec; color: #6d6860; font-size: 1rem; transition: background .25s, color .25s, transform .25s; }
.brand-tile:hover .brand-tile__arrow, .brand-tile:focus-visible .brand-tile__arrow { background: var(--brand-red); color: #fff; transform: rotate(45deg); }
@media (max-width: 600px) { .brand-tile { border-radius: 12px; } .brand-tile__body { padding: 10px; } .brand-tile__name { font-size: .88rem; } .brand-tile__arrow { display: none; } .brand-tile__initial { width: 52px; height: 52px; font-size: 1.5rem; } }
@media (prefers-reduced-motion: reduce) { .brand-tile, .brand-tile__image, .brand-tile__arrow, .brand-tile::after { transition: none; } }
</style>

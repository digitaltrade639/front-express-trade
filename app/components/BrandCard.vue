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
/* Logo-only tile: no card background, border or shadow; the logo sits on the page itself. */
.brand-tile { position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; height: 100%; padding: 6px; border-radius: 14px; background: transparent; color: #242321; text-decoration: none; transition: transform .25s; }
.brand-tile:hover, .brand-tile:focus-visible { transform: translateY(-4px); outline: 0; }
.brand-tile:focus-visible { box-shadow: 0 0 0 3px rgba(var(--brand-red-rgb), .25); }
.brand-tile__media { position: relative; display: grid; width: 100%; aspect-ratio: 3 / 2; place-items: center; }
.brand-tile__image { position: absolute; inset: 8%; width: 84%; height: 84%; object-fit: contain; filter: saturate(.95); transition: transform .35s, filter .35s; }
.brand-tile:hover .brand-tile__image, .brand-tile:focus-visible .brand-tile__image { transform: scale(1.08); filter: none; }
.brand-tile__initial { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%; background: var(--brand-red-tint); color: var(--brand-red); font-size: 1.6rem; font-weight: 700; }
.brand-tile__body { display: flex; align-items: center; justify-content: center; max-width: 100%; }
.brand-tile__name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #5b6168; font-size: .82rem; font-weight: 600; transition: color .2s; }
.brand-tile:hover .brand-tile__name, .brand-tile:focus-visible .brand-tile__name { color: var(--brand-red); }
.brand-tile__arrow { display: none; }
@media (max-width: 600px) { .brand-tile { padding: 4px; gap: 6px; } .brand-tile__name { font-size: .76rem; } .brand-tile__initial { width: 46px; height: 46px; font-size: 1.3rem; } }
@media (prefers-reduced-motion: reduce) { .brand-tile, .brand-tile__image { transition: none; } }
</style>

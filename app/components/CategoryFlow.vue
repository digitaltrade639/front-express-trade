<script setup lang="ts">
import type { Brand, Subcategory } from '~/types'

// One step of Category -> Sub-category -> Brand -> Products: shows either sub-categories or brands.
const props = defineProps<{
  crumbs: { label: string; to?: string }[]
  eyebrow: string
  title: string
  intro: string
  subcategories?: Subcategory[]
  subLink?: (sub: Subcategory) => string
  brands?: Brand[]
  brandLink?: (brand: Brand) => string
  allLink?: string
  allLabel?: string
}>()

const showSubs = computed(() => !!props.subcategories?.length)
const showBrands = computed(() => !showSubs.value && !!props.brands?.length)
const count = computed(() => showSubs.value ? props.subcategories!.length : props.brands?.length ?? 0)
</script>

<template>
  <div class="catalogue-page">
    <div class="container-site">
      <nav style="margin-top:-20px" class="catalogue-breadcrumb" aria-label="Breadcrumb">
        <template v-for="(crumb, i) in crumbs" :key="i">
          <v-icon v-if="i" icon="mdi-chevron-right" aria-hidden="true" />
          <NuxtLink v-if="crumb.to" :to="crumb.to">{{ crumb.label }}</NuxtLink>
          <span v-else>{{ crumb.label }}</span>
        </template>
      </nav>

      <header class="catalogue-heading" style="margin-top:-15px">
        <div>
          <p class="catalogue-eyebrow"><span aria-hidden="true"></span> {{ eyebrow }}</p>
          <h2 class="my-n2">{{ title }}</h2>
          <p class="catalogue-intro">{{ intro }}</p>
        </div>
        <div v-if="count" class="flow-total"><strong>{{ count }}</strong><span>{{ showSubs ? 'sub-categories' : 'brands' }}<br>to explore</span></div>
      </header>

      <div v-if="showSubs" class="flow-grid">
        <NuxtLink v-for="sub in subcategories" :key="sub.id" :to="subLink!(sub)" class="flow-sub">
          <span class="flow-sub__media"><img v-if="sub.image" :src="sub.image" :alt="sub.name" loading="lazy"><strong v-else>{{ sub.name.charAt(0) }}</strong></span>
          <span class="flow-sub__name">{{ sub.name }} <v-icon icon="mdi-arrow-top-right" aria-hidden="true" /></span>
        </NuxtLink>
      </div>
      <div v-else-if="showBrands" class="flow-brand-grid">
        <BrandCard v-for="brand in brands" :key="brand.id" :brand="brand" :to="brandLink?.(brand)" />
      </div>
      <div v-else class="flow-empty">
        <h3>Nothing here yet</h3>
        <p>We are adding more soon.</p>
      </div>

      <NuxtLink v-if="allLink" :to="allLink" class="flow-all">{{ allLabel || 'View all products' }} <v-icon icon="mdi-arrow-right" /></NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.flow-total { display: flex; align-items: center; gap: 0.7rem; flex: 0 0 auto; margin-bottom: 0.25rem; color: #77736f; font-size: 0.75rem; line-height: 1.35; }
.flow-total strong { color: #242321; font-size: 2rem; font-weight: 600; letter-spacing: -0.06em; }
.flow-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.25rem; }
/* Brand cards: same size and grid as the Brands page. */
.flow-brand-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1rem 1.25rem; }
.flow-sub { display: flex; flex-direction: column; overflow: hidden; border: 1px solid #ece8e2; border-radius: 16px; background: #fff; color: #242321; text-decoration: none; box-shadow: 0 1px 2px rgb(34 33 31 / 4%); transition: transform 0.25s, box-shadow 0.25s, border-color 0.25s; }
.flow-sub:hover { transform: translateY(-4px); box-shadow: 0 14px 32px rgba(0, 0, 0, 0.18), 0 4px 10px rgba(0, 0, 0, 0.08); }
.flow-sub__media { display: grid; aspect-ratio: 4 / 3; place-items: center; overflow: hidden; background: linear-gradient(145deg, #faf8f5, #efeae3); }
.flow-sub__media img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; }
.flow-sub:hover .flow-sub__media img { transform: scale(1.06); }
.flow-sub__media strong { color: var(--brand-red); font-size: 2.4rem; font-weight: 700; }
.flow-sub__name { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 13px 14px 14px; font-size: 0.98rem; font-weight: 650; }
.flow-sub__name .v-icon { color: #9a958e; transition: color 0.2s, transform 0.2s; }
.flow-sub:hover .flow-sub__name .v-icon { color: var(--brand-red); transform: translate(2px, -2px); }
.flow-empty { padding: 4rem 1rem; border: 1px dashed #dedad4; border-radius: 12px; background: #fff; text-align: center; }
.flow-empty h3 { margin: 0 0 0.35rem; color: #242321; font-size: 1.1rem; }
.flow-empty p { margin: 0; color: #77736f; font-size: 0.86rem; }
.flow-all { display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 2rem; padding: 0.7rem 1.2rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #33302c; font-size: 0.85rem; font-weight: 650; text-decoration: none; transition: border-color 0.2s, color 0.2s; }
.flow-all:hover { border-color: var(--brand-red); color: var(--brand-red); }
@media (max-width: 1100px) { .flow-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .flow-brand-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 800px) { .flow-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .flow-brand-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 480px) { .flow-brand-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; } .flow-grid { gap: 0.7rem; } .flow-sub { border-radius: 12px; } .flow-sub__name { padding: 10px; font-size: 0.88rem; } .flow-sub__name .v-icon { display: none; } }
</style>

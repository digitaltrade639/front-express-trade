<script setup lang="ts">
import expressLogoUrl from '~/assets/logo.svg'
import ambianceLogoUrl from '~/assets/ambiance-logo-dark.svg'
import { getSiteSettings } from '~/services/api'

const route = useRoute()
const { data: settings } = useAsyncData('site-settings', getSiteSettings)
// Inside /ambiance the same button takes visitors back to the main website.
const inAmbiance = computed(() => route.path === '/ambiance' || route.path.startsWith('/ambiance/'))
const logoUrl = computed(() => inAmbiance.value ? ambianceLogoUrl : expressLogoUrl)
const p = (path: string) => inAmbiance.value ? (path === '/' ? '/ambiance' : `/ambiance${path}`) : path
const switcher = computed(() => inAmbiance.value
  ? { to: '/', label: 'Express', hover: 'Go back', icon: 'mdi-arrow-left', cls: 'site-switch--home' }
  : { to: settings.value?.ambianceUrl || '/ambiance', label: 'Ambiance', hover: 'Explore', icon: 'mdi-lightbulb-on-outline', cls: '' })

const menuOpen = ref(false)
const searchOpen = ref(false)
const query = ref('')
const searchInput = ref<HTMLInputElement | null>(null)

async function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) { await nextTick(); searchInput.value?.focus() }
}
function runSearch() {
  const q = query.value.trim()
  if (!q) return
  searchOpen.value = false
  menuOpen.value = false
  navigateTo({ path: p('/products'), query: { q } })
}
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner">
      <NuxtLink :to="p('/')" class="site-brand" :aria-label="inAmbiance ? 'Ambiance home' : 'Express Tradecom home'">
        <img class="site-brand__logo" :class="{ 'site-brand__logo--ambiance': inAmbiance }" :src="logoUrl" :alt="inAmbiance ? 'Ambiance' : 'Express Tradecom Private Limited'">
      </NuxtLink>
      
      <nav class="site-nav" aria-label="Primary navigation">
        <NuxtLink :to="p('/products')">Products</NuxtLink>
        <NuxtLink :to="p('/categories')">Categories</NuxtLink>
        <NuxtLink :to="p('/brands')">Brands</NuxtLink>
        <template v-if="!inAmbiance">
          <NuxtLink to="/about">About Us</NuxtLink>
          <NuxtLink to="/careers">Careers</NuxtLink>
          <NuxtLink to="/contact">Contact</NuxtLink>
        </template>
      </nav>

      <div class="site-header__actions">
        <form class="site-searchbox" :class="{ 'site-searchbox--open': searchOpen }" role="search" @submit.prevent="runSearch">
          <input ref="searchInput" v-model="query" type="search" placeholder="Search products..." aria-label="Search products" :tabindex="searchOpen ? 0 : -1" @keydown.esc="searchOpen = false">
          <button v-if="searchOpen && query" type="submit" class="site-search" aria-label="Search"><v-icon icon="mdi-arrow-right" /></button>
          <button v-else type="button" class="site-search" aria-label="Search products" :aria-expanded="searchOpen" @click="toggleSearch"><v-icon :icon="searchOpen ? 'mdi-close' : 'mdi-magnify'" /></button>
        </form>
        <ExternalLink :to="switcher.to" class="site-switch" :class="switcher.cls" :aria-label="`${switcher.hover}: ${switcher.label}`">
          <span class="site-switch__logo"><v-icon :icon="switcher.icon" aria-hidden="true" /></span>
          <span class="site-switch__text"><span>{{ switcher.label }}</span><span aria-hidden="true">{{ switcher.hover }}</span></span>
        </ExternalLink>
        <NuxtLink to="/contact" class="site-contact">Get in Touch</NuxtLink>
        <button class="site-menu-toggle" type="button" :aria-expanded="menuOpen" aria-label="Toggle menu" @click="menuOpen = !menuOpen">
          <v-icon :icon="menuOpen ? 'mdi-close' : 'mdi-menu'" />
        </button>
      </div>
    </div>
    <nav v-if="menuOpen" class="site-mobile-menu" aria-label="Mobile navigation">
      <form class="site-mobile-search" role="search" @submit.prevent="runSearch">
        <input v-model="query" type="search" placeholder="Search products..." aria-label="Search products">
        <button type="submit" aria-label="Search"><v-icon icon="mdi-magnify" /></button>
      </form>
      <NuxtLink :to="p('/products')" @click="menuOpen=false">Products</NuxtLink>
      <NuxtLink :to="p('/categories')" @click="menuOpen=false">Categories</NuxtLink>
      <NuxtLink :to="p('/brands')" @click="menuOpen=false">Brands</NuxtLink>
      <template v-if="!inAmbiance">
        <NuxtLink to="/about" @click="menuOpen=false">About Us</NuxtLink>
        <NuxtLink to="/careers" @click="menuOpen=false">Careers</NuxtLink>
        <NuxtLink to="/contact" @click="menuOpen=false">Contact</NuxtLink>
      </template>
      <ExternalLink :to="switcher.to" class="site-switch site-switch--mobile" :class="switcher.cls" @click="menuOpen=false">
        <span class="site-switch__logo"><v-icon :icon="switcher.icon" aria-hidden="true" /></span>
        <span class="site-switch__text"><span>{{ inAmbiance ? 'Back to Express Tradecom' : 'Explore Ambiance' }}</span></span>
      </ExternalLink>
    </nav>
  </header>
  <nav class="mobile-tabs" aria-label="Quick navigation">
    <NuxtLink :to="p('/')"><v-icon icon="mdi-home" /><span>Home</span></NuxtLink>
    <NuxtLink :to="p('/products')"><v-icon icon="mdi-view-grid-outline" /><span>Products</span></NuxtLink>
    <template v-if="inAmbiance">
      <NuxtLink :to="p('/brands')"><v-icon icon="mdi-tag-outline" /><span>Brands</span></NuxtLink>
      <NuxtLink :to="p('/categories')"><v-icon icon="mdi-shape-outline" /><span>Categories</span></NuxtLink>
    </template>
    <template v-else>
      <NuxtLink to="/contact"><v-icon icon="mdi-email-outline" /><span>Enquiry</span></NuxtLink>
      <NuxtLink to="/contact"><v-icon icon="mdi-phone-outline" /><span>Contact</span></NuxtLink>
    </template>
  </nav>
</template>

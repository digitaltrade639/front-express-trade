<script setup lang="ts">
import expressLogoUrl from '~/assets/logo.svg'
import ambienceSymbolUrl from '~/assets/ambience-symbol.svg'
import ambianceLogoUrl from '~/assets/ambiance-logo-dark.svg'
import ambienceBtnUrl from '~/assets/ambience-btn.svg'
import { getSiteSettings, getProducts } from '~/services/api'
import type { Product } from '~/types'

const route = useRoute()
const { data: settings } = useAsyncData('site-settings', getSiteSettings)
// Inside /ambiance the same button takes visitors back to the main website.
const inAmbiance = computed(() => route.path === '/ambiance' || route.path.startsWith('/ambiance/'))
const logoUrl = computed(() => inAmbiance.value ? ambianceLogoUrl : expressLogoUrl)
const p = (path: string) => inAmbiance.value ? (path === '/' ? '/ambiance' : `/ambiance${path}`) : path
const switcher = computed(() => inAmbiance.value
  ? { to: '/', label: 'Express', labelImage: '', hover: 'Go back', icon: 'mdi-arrow-left', iconImage: '', cls: 'site-switch--home' }
  : { to: settings.value?.ambianceUrl || '/ambiance', label: 'Ambience', labelImage: ambienceBtnUrl, hover: 'Explore', icon: 'mdi-lightbulb-on-outline', iconImage: ambienceSymbolUrl, cls: '' })

// Bottom tab bar: highlight the tab of the page the visitor is on (sub-pages count, e.g. a product highlights "Products").
const tabActive = (path: string, exact = false) => exact ? route.path === path : route.path === path || route.path.startsWith(`${path}/`)
// vue-router only marks a link active for its own route and its children; sibling pages such as /categories/products
// or /categories/fans must keep "Categories" selected too, so match on the path prefix instead.
const navActive = (path: string) => route.path === path || route.path.startsWith(`${path}/`)
const onContact = computed(() => route.path === '/contact' || route.path === '/contact/')

const menuOpen = ref(false)
const searchOpen = ref(false)
const query = ref('')
const searchInput = ref<HTMLInputElement | null>(null)

const results = ref<Product[]>([])
const searching = ref(false)
const searched = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let seq = 0

watch(query, (value) => {
  clearTimeout(timer)
  const q = value.trim()
  if (q.length < 2) { results.value = []; searching.value = false; searched.value = false; return }
  searching.value = true
  timer = setTimeout(async () => {
    const id = ++seq
    try {
      const res = await getProducts({ ambiance: inAmbiance.value, search: q })
      if (id === seq) results.value = res.items.slice(0, 6)
    } catch {
      if (id === seq) results.value = []
    } finally {
      if (id === seq) { searching.value = false; searched.value = true }
    }
  }, 300)
})

function clearQuery() { query.value = ''; searchInput.value?.focus() }
function closeSearch() { searchOpen.value = false; query.value = '' }

async function toggleSearch() {
  if (searchOpen.value) return closeSearch()
  searchOpen.value = true
  await nextTick()
  searchInput.value?.focus()
}
function runSearch() {
  const q = query.value.trim()
  if (!q) return
  closeSearch()
  menuOpen.value = false
  navigateTo({ path: p('/products'), query: { q } })
}
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner">
      <NuxtLink :to="p('/')" class="site-brand" :aria-label="inAmbiance ? 'Ambience home' : 'Express Tradecom home'">
        <img class="site-brand__logo" :class="{ 'site-brand__logo--ambiance': inAmbiance }" :src="logoUrl" :alt="inAmbiance ? 'Ambience' : 'Express Tradecom Private Limited'">
      </NuxtLink>
      
      <nav class="site-nav" aria-label="Primary navigation">
        <NuxtLink :to="p('/products')" :class="{ 'router-link-active': navActive(p('/products')) }">Products</NuxtLink>
        <NuxtLink :to="p('/categories')" :class="{ 'router-link-active': navActive(p('/categories')) }">Categories</NuxtLink>
        <NuxtLink :to="p('/brands')" :class="{ 'router-link-active': navActive(p('/brands')) }">Brands</NuxtLink>
        <template v-if="!inAmbiance">
          <NuxtLink to="/about">About Us</NuxtLink>
          <NuxtLink to="/careers">Careers</NuxtLink>
          <NuxtLink to="/contact">Contact</NuxtLink>
        </template>
      </nav>

      <div class="site-header__actions">
        <form class="site-searchbox" :class="{ 'site-searchbox--open': searchOpen, 'site-searchbox--has-text': searchOpen && query }" role="search" @submit.prevent="runSearch">
          <span class="site-searchbox__field">
            <input ref="searchInput" v-model="query" type="search" placeholder="Search products..." aria-label="Search products" :tabindex="searchOpen ? 0 : -1" @keydown.esc="closeSearch">
            <button v-if="searchOpen && query" type="button" class="site-searchbox__clear" aria-label="Clear search" @mousedown.prevent @click="clearQuery"><v-icon icon="mdi-close" /></button>
          </span>
          <button v-if="searchOpen && query" type="submit" class="site-search" aria-label="Search"><v-icon icon="mdi-arrow-right" /></button>
          <button v-else type="button" class="site-search" aria-label="Search products" :aria-expanded="searchOpen" @click="toggleSearch"><v-icon :icon="searchOpen ? 'mdi-close' : 'mdi-magnify'" /></button>
          <div v-if="searchOpen && query.trim().length >= 2" class="site-search-results" role="listbox">
            <p v-if="searching" class="site-search-results__msg">Searching...</p>
            <template v-else-if="results.length">
              <NuxtLink v-for="item in results" :key="item.id" :to="productPath(item)" class="site-search-results__item" @click="closeSearch">
                <img v-if="item.image" :src="item.image" :alt="item.name" loading="lazy">
                <span><strong>{{ item.name }}</strong><small>{{ item.brand }}<template v-if="item.category"> · {{ item.category }}</template></small></span>
              </NuxtLink>
              <NuxtLink :to="{ path: p('/products'), query: { q: query.trim() } }" class="site-search-results__all" @click="closeSearch">View all results</NuxtLink>
            </template>
            <p v-else-if="searched" class="site-search-results__msg">No products found.</p>
          </div>
        </form>
        <ExternalLink :to="switcher.to" class="site-switch" :class="switcher.cls" :aria-label="`${switcher.hover}: ${switcher.label}`">
          <span class="site-switch__logo"><img v-if="switcher.iconImage" class="site-switch__symbol" :src="switcher.iconImage" alt=""><v-icon v-else :icon="switcher.icon" aria-hidden="true" /></span>
          <span class="site-switch__text"><span><img v-if="switcher.labelImage" class="site-switch__wordmark" :src="switcher.labelImage" alt="" aria-hidden="true"><template v-else>{{ switcher.label }}</template></span><span aria-hidden="true">{{ switcher.hover }}</span></span>
        </ExternalLink>
        <NuxtLink to="/contact" class="site-contact">Get in Touch</NuxtLink>
        <button class="site-menu-toggle" type="button" :aria-expanded="menuOpen" aria-label="Toggle menu" @click="menuOpen = !menuOpen">
          <v-icon :icon="menuOpen ? 'mdi-close' : 'mdi-menu'" />
        </button>
      </div>
    </div>
    <nav v-if="menuOpen" class="site-mobile-menu" aria-label="Mobile navigation">
      <NuxtLink :to="p('/products')" @click="menuOpen=false">Products</NuxtLink>
      <NuxtLink :to="p('/categories')" @click="menuOpen=false">Categories</NuxtLink>
      <NuxtLink :to="p('/brands')" @click="menuOpen=false">Brands</NuxtLink>
      <template v-if="!inAmbiance">
        <NuxtLink to="/about" @click="menuOpen=false">About Us</NuxtLink>
        <NuxtLink to="/careers" @click="menuOpen=false">Careers</NuxtLink>
        <NuxtLink to="/contact" @click="menuOpen=false">Contact</NuxtLink>
      </template>
    </nav>
  </header>
  <nav class="mobile-tabs" aria-label="Quick navigation">
    <NuxtLink :to="p('/')" :class="{ 'is-active': tabActive(p('/'), true) }" :aria-current="tabActive(p('/'), true) ? 'page' : undefined"><v-icon icon="mdi-home" /><span>Home</span></NuxtLink>
    <NuxtLink :to="p('/products')" :class="{ 'is-active': tabActive(p('/products')) }" :aria-current="tabActive(p('/products')) ? 'page' : undefined"><v-icon icon="mdi-view-grid-outline" /><span>Products</span></NuxtLink>
    <template v-if="inAmbiance">
      <NuxtLink :to="p('/brands')" :class="{ 'is-active': tabActive(p('/brands')) }" :aria-current="tabActive(p('/brands')) ? 'page' : undefined"><v-icon icon="mdi-tag-outline" /><span>Brands</span></NuxtLink>
      <NuxtLink :to="p('/categories')" :class="{ 'is-active': tabActive(p('/categories')) }" :aria-current="tabActive(p('/categories')) ? 'page' : undefined"><v-icon icon="mdi-shape-outline" /><span>Categories</span></NuxtLink>
    </template>
    <template v-else>
      <NuxtLink to="/contact#enquiry" :class="{ 'is-active': onContact && route.hash === '#enquiry' }"><v-icon icon="mdi-email-outline" /><span>Enquiry</span></NuxtLink>
      <NuxtLink to="/contact" :class="{ 'is-active': onContact && route.hash !== '#enquiry' }"><v-icon icon="mdi-phone-outline" /><span>Contact</span></NuxtLink>
    </template>
  </nav>
</template>

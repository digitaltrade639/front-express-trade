<script setup lang="ts">
import { getProducts } from '~/services/api'

// Products for a Category -> Sub-category -> Brand path: /categories/products?category=fans&subcategory=ceiling-fans&brand=usha
// Only the breadcrumb and a search box; it lives under /categories so the header keeps "Categories" selected.
const route = useRoute()
const router = useRouter()
const ambiance = inAmbiancePath()
const str = (v: unknown) => (typeof v === 'string' ? v : '')

const filters = computed(() => ({ category: str(route.query.category), subcategory: str(route.query.subcategory), brand: str(route.query.brand) }))
const search = ref(str(route.query.q))
const query = ref(search.value) // debounced copy that hits the API
const page = ref(Number(route.query.page) || 1)

const crumbs = await useFlowCrumbs(() => filters.value)

const { data: result, status } = await useAsyncData(
  `category-flow-products-${ambiance}`,
  () => getProducts({ ambiance, sort: 'name', ...filters.value, search: query.value, page: page.value }),
  { watch: [filters, query, page] }
)
const loading = computed(() => status.value === 'pending')

let timer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => { query.value = value.trim(); page.value = 1 }, 350)
})
// Different category / brand picked from the breadcrumb: start again from page 1.
watch(filters, () => { page.value = 1 })
onBeforeUnmount(() => clearTimeout(timer))

// Keep the URL shareable.
watch([query, page], () => {
  router.replace({ query: {
    ...route.query,
    q: query.value || undefined,
    page: page.value > 1 ? String(page.value) : undefined
  } })
})

function goTo(next: number) {
  page.value = next
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

const title = computed(() => crumbs.value.at(-1)?.label || 'Products')
useSeoMeta({ title: () => `${title.value} Products`, description: () => `Browse ${title.value} products from Express Tradecom.` })
</script>

<template>
  <div class="catalogue-page">
    <div class="container-site">
      <nav style="margin-top:-20px" class="catalogue-breadcrumb" aria-label="Breadcrumb">
        <NuxtLink :to="sitePath('/')">Home</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" />
        <template v-if="crumbs.length">
          <template v-for="(crumb, i) in crumbs" :key="crumb.to">
            <v-icon v-if="i" icon="mdi-chevron-right" aria-hidden="true" />
            <span v-if="i === crumbs.length - 1">{{ crumb.label }}</span>
            <NuxtLink v-else :to="crumb.to">{{ crumb.label }}</NuxtLink>
          </template>
        </template>
        <template v-else>
          <NuxtLink :to="sitePath('/categories')">Categories</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" />
          <span>Products</span>
        </template>
      </nav>

      <label class="flow-search">
        <v-icon icon="mdi-magnify" aria-hidden="true" />
        <input v-model="search" type="search" placeholder="Search in these products" aria-label="Search products" autocomplete="off">
        <button v-if="search" type="button" aria-label="Clear search" @click="search = ''; query = ''; page = 1"><v-icon icon="mdi-close" /></button>
      </label>

      <div v-if="loading && !result?.items.length" class="flow-grid" aria-hidden="true">
        <div v-for="n in 6" :key="n" class="flow-skeleton"><span></span><i></i><i></i></div>
      </div>
      <div v-else-if="result?.items.length" class="flow-grid" :class="{ 'is-loading': loading }">
        <ProductCard v-for="product in result.items" :key="product.id" :product="product" variant="catalogue" />
      </div>
      <div v-else class="flow-empty">
        <span class="flow-empty__icon"><v-icon icon="mdi-package-variant-closed" aria-hidden="true" /></span>
        <h2>No products found</h2>
        <p>{{ query ? 'Try a different search.' : 'We are adding products here soon.' }}</p>
      </div>

      <nav v-if="result && (result.hasPrev || result.hasNext)" class="flow-pager" aria-label="Pagination">
        <button type="button" :disabled="!result.hasPrev || loading" @click="goTo(page - 1)"><v-icon icon="mdi-arrow-left" /> Previous</button>
        <span>Page {{ page }}</span>
        <button type="button" :disabled="!result.hasNext || loading" @click="goTo(page + 1)">Next <v-icon icon="mdi-arrow-right" /></button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.flow-search { position: relative; display: flex; align-items: center; width: 100%; margin: 1.4rem 0 1.5rem; }
.flow-search > .v-icon { position: absolute; left: 0.95rem; color: #9a958e; font-size: 1.2rem; pointer-events: none; transition: color 0.2s; }
.flow-search:focus-within > .v-icon { color: var(--brand-red); }
.flow-search input { width: 100%; height: 2.9rem; padding: 0 2.7rem 0 2.8rem; border: 1px solid #eadfd7; border-radius: 999px; background: #fff; color: #242321; font: inherit; font-size: 0.9rem; transition: border-color 0.2s, box-shadow 0.2s; }
.flow-search input:focus { border-color: var(--brand-red); outline: 0; box-shadow: 0 0 0 4px rgba(var(--brand-red-rgb), 12%); }
.flow-search button { position: absolute; right: 0.5rem; display: grid; width: 1.9rem; height: 1.9rem; place-items: center; border: 0; border-radius: 50%; background: #f3f1ed; color: #6b6762; cursor: pointer; transition: background 0.2s, color 0.2s; }
.flow-search button:hover { background: var(--brand-red); color: #fff; }
.flow-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.4rem; transition: opacity 0.2s; }
.flow-grid.is-loading { opacity: 0.55; pointer-events: none; }
.flow-skeleton { overflow: hidden; border: 1px solid #ece8e2; border-radius: 16px; background: #fff; }
.flow-skeleton span { display: block; aspect-ratio: 4 / 3; background: linear-gradient(100deg, #f1eee9 30%, #faf8f5 50%, #f1eee9 70%) 0 0 / 200% 100%; animation: flow-shimmer 1.3s infinite linear; }
.flow-skeleton i { display: block; height: 0.8rem; margin: 1rem 1.1rem 0; border-radius: 6px; background: #f1eee9; }
.flow-skeleton i:last-child { width: 55%; margin-bottom: 1.2rem; }
.flow-empty { display: grid; justify-items: center; padding: 4rem 1rem; border: 1px dashed #e3d6cb; border-radius: 20px; background: linear-gradient(180deg, #fff, #fff7f3); text-align: center; }
.flow-empty__icon { display: grid; width: 3.4rem; height: 3.4rem; place-items: center; border-radius: 50%; background: #fff; color: var(--brand-red); box-shadow: 0 8px 20px rgb(34 33 31 / 8%); }
.flow-empty h2 { margin: 1rem 0 0.35rem; color: #242321; font-size: 1.15rem; }
.flow-empty p { margin: 0; color: #77736f; font-size: 0.88rem; }
.flow-pager { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 2.4rem; color: #77736f; font-size: 0.85rem; }
.flow-pager button { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.7rem 1.2rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #33302c; font: inherit; font-size: 0.82rem; font-weight: 650; cursor: pointer; transition: border-color 0.2s, color 0.2s, transform 0.2s; }
.flow-pager button:hover:not(:disabled) { border-color: var(--brand-red); color: var(--brand-red); transform: translateY(-2px); }
.flow-pager button:disabled { opacity: 0.45; cursor: not-allowed; }
@keyframes flow-shimmer { to { background-position: -200% 0; } }
@media (max-width: 1100px) { .flow-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 760px) {
      .flow-search input { height: 2.9rem; font-size: 16px; } /* 16px stops iOS zooming into the field */
}
@media (max-width: 600px) {
  .flow-grid { gap: 0.7rem; }
  .flow-pager { gap: 0.6rem; margin-top: 1.6rem; }
  .flow-pager button { flex: 1; justify-content: center; min-height: 44px; }
  .flow-empty { padding: 2.5rem 1rem; }
}
@media (max-width: 380px) { .flow-grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .flow-skeleton span { animation: none; } }
</style>

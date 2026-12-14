<script setup lang="ts">
import { getCategories, getProducts } from '~/services/api'

const route = useRoute()
const router = useRouter()
const ambiance = inAmbiancePath()
const { data: categories } = await useAsyncData(`categories-${ambiance}`, () => getCategories(ambiance))

const sortOptions = [{ value: 'newest', label: 'Newest' }, { value: 'name', label: 'Name, A–Z' }]
const sort = ref((route.query.sort as 'name' | 'newest') || 'newest')
const category = ref((route.query.category as string) || '')
// Set when arriving from Category -> Sub-category -> Brand. `brand` may list several slugs, comma separated.
const subcategory = ref((route.query.subcategory as string) || '')
const brand = ref((route.query.brand as string) || '')
const pretty = (slug: string) => slug.replaceAll('-', ' ').replace(/\b\w/g, ch => ch.toUpperCase())
const search = ref((route.query.q as string) || '')
const query = ref(search.value) // debounced copy that actually hits the API
const page = ref(Number(route.query.page) || 1)

const { data: result, status } = await useAsyncData(
  `products-list-${ambiance}`,
  () => getProducts({ ambiance, sort: sort.value, category: category.value, subcategory: subcategory.value, brand: brand.value, search: query.value, page: page.value }),
  { watch: [sort, category, subcategory, brand, query, page] }
)
const loading = computed(() => status.value === 'pending')

let timer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => { query.value = value.trim(); page.value = 1 }, 350)
})
watch([sort, category, subcategory, brand], () => { page.value = 1 })
onBeforeUnmount(() => clearTimeout(timer))

// Keep the URL shareable.
watch([sort, category, subcategory, brand, query, page], () => {
  router.replace({ query: {
    ...(category.value ? { category: category.value } : {}),
    ...(subcategory.value ? { subcategory: subcategory.value } : {}),
    ...(brand.value ? { brand: brand.value } : {}),
    ...(query.value ? { q: query.value } : {}),
    ...(sort.value !== 'newest' ? { sort: sort.value } : {}),
    ...(page.value > 1 ? { page: String(page.value) } : {})
  } })
})

const hasFilters = computed(() => Boolean(category.value || subcategory.value || brand.value || query.value))
const activeCategory = computed(() => categories.value?.find(c => c.slug === category.value))
// Picking another category drops the sub-category and brand that belonged to the previous one.
function setCategory(slug: string) {
  category.value = slug
  subcategory.value = ''
  brand.value = ''
}
function clearFilters() {
  category.value = ''
  subcategory.value = ''
  brand.value = ''
  search.value = ''
  query.value = ''
}
function goTo(next: number) {
  page.value = next
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

useSeoMeta({ title: 'Products', description: 'Browse electrical, lighting and automation products.' })
</script>
<template>
  <div class="catalogue-page">
    <div class="container-site">
      <nav style="margin-top:-20px" class="catalogue-breadcrumb" aria-label="Breadcrumb"><NuxtLink :to="sitePath('/')">Home</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" /><span>Products</span></nav>

      <header class="catalogue-heading" style="margin-top:-15px">
        <div>
          <p class="catalogue-eyebrow"><span aria-hidden="true"></span> The Express collection</p>
          <h2 class="my-n2">Find the right fit<br class="mobile-break"> for your space.</h2>
          <p class="catalogue-intro">Explore considered lighting, electrical and automation solutions for every kind of project.</p>
        </div>
        <div class="catalogue-total"><strong>{{ result?.total ?? 0 }}</strong><span>products<br>to explore</span></div>
      </header>

      <div class="catalogue-controls">
        <label class="catalogue-search">
          <v-icon icon="mdi-magnify" aria-hidden="true" />
          <input v-model="search" type="search" placeholder="Search products or catalogues" aria-label="Search products" autocomplete="off">
          <button v-if="search" type="button" aria-label="Clear search" @click="search = ''; query = ''"><v-icon icon="mdi-close" /></button>
        </label>
        <AppSelect v-model="sort" class="catalogue-sort" label="Sort products" icon="mdi-sort-variant" :options="sortOptions" />
      </div>

      <div class="catalogue-chips" role="group" aria-label="Filter by category">
        <button type="button" :class="{ 'is-active': !category }" @click="setCategory('')">All</button>
        <button v-for="item in categories" :key="item.id" type="button" :class="{ 'is-active': category === item.slug }" @click="setCategory(item.slug)">{{ item.name }}</button>
      </div>

      <section class="catalogue-results" aria-label="Product results" :aria-busy="loading">
        <div class="catalogue-toolbar">
          <p>
            <strong>{{ result?.total ?? 0 }}</strong> {{ result?.total === 1 ? 'product' : 'products' }}
            <span v-if="activeCategory">in {{ activeCategory.name }}</span>
            <span v-if="subcategory">/ {{ pretty(subcategory) }}</span>
            <span v-if="brand">by {{ brand.split(',').map(pretty).join(', ') }}</span>
            <span v-if="query">for “{{ query }}”</span>
          </p>
          <button v-if="hasFilters" type="button" class="catalogue-clear" @click="clearFilters"><v-icon icon="mdi-close-circle-outline" /> Clear filters</button>
        </div>

        <div v-if="loading && !result?.items.length" class="catalogue-grid" aria-hidden="true">
          <div v-for="n in 6" :key="n" class="catalogue-skeleton"><span></span><i></i><i></i></div>
        </div>
        <div v-else-if="result?.items.length" class="catalogue-grid" :class="{ 'is-loading': loading }">
          <ProductCard v-for="product in result.items" :key="product.id" :product="product" variant="catalogue" />
        </div>
        <div v-else class="catalogue-empty">
          <span class="catalogue-empty-icon"><v-icon icon="mdi-magnify" aria-hidden="true" /></span>
          <h2>No products found</h2>
          <p>Try a different search or category to see more of our collection.</p>
          <button type="button" class="catalogue-empty-action" @click="clearFilters">Clear filters</button>
        </div>

        <nav v-if="result && (result.hasPrev || result.hasNext)" class="catalogue-pager" aria-label="Pagination">
          <button type="button" :disabled="!result.hasPrev || loading" @click="goTo(page - 1)"><v-icon icon="mdi-arrow-left" /> Previous</button>
          <span>Page {{ page }}</span>
          <button type="button" :disabled="!result.hasNext || loading" @click="goTo(page + 1)">Next <v-icon icon="mdi-arrow-right" /></button>
        </nav>
      </section>
    </div>
  </div>
</template>

<style scoped>
.catalogue-total {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex: 0 0 auto;
  margin-bottom: 0.25rem;
  color: #77736f;
  font-size: 0.75rem;
  line-height: 1.35;
}
.catalogue-total strong { color: #242321; font-size: 2rem; font-weight: 600; letter-spacing: -0.06em; }
.catalogue-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; min-height: 3.6rem; margin-bottom: 0.8rem; }
.catalogue-toolbar p { margin: 0; color: #77736f; font-size: 0.82rem; }
.catalogue-toolbar p strong { color: #292825; font-weight: 700; }
.catalogue-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; transition: opacity 0.2s; }
.catalogue-grid.is-loading { opacity: 0.55; pointer-events: none; }
.catalogue-empty { display: grid; justify-items: center; padding: 4rem 1rem; border: 1px dashed #dedad4; border-radius: 12px; background: #fff; text-align: center; }
.catalogue-empty-icon { display: grid; width: 3rem; height: 3rem; place-items: center; border-radius: 50%; background: #f5f2ee; color: #77736f; }
.catalogue-empty h2 { margin: 1rem 0 0.35rem; color: #242321; font-size: 1.1rem; }
.catalogue-empty p { margin: 0; color: #77736f; font-size: 0.86rem; }
.catalogue-empty-action { margin-top: 1rem; padding: 0.55rem 0.9rem; border: 0; border-radius: 6px; background: var(--brand-red); color: #fff; font: inherit; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
@media (max-width: 380px) {
  .catalogue-total { margin-top: 1rem; }
  .catalogue-grid { grid-template-columns: 1fr; }
}

.catalogue-controls { display: flex; gap: 0.75rem; margin-bottom: 1rem; }
.catalogue-search { position: relative; display: flex; flex: 1; align-items: center; min-width: 0; }
.catalogue-search > .v-icon { position: absolute; left: 1rem; color: #9a958e; font-size: 1.2rem; pointer-events: none; }
.catalogue-search input { width: 100%; height: 3.1rem; padding: 0 2.8rem 0 2.9rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #242321; font: inherit; font-size: 0.92rem; box-shadow: 0 2px 10px rgb(34 33 31 / 4%); transition: border-color 0.2s, box-shadow 0.2s; }
.catalogue-search input:focus { border-color: var(--brand-red); outline: 0; box-shadow: 0 0 0 4px rgba(var(--brand-red-rgb), 10%); }
.catalogue-search button { position: absolute; right: 0.55rem; display: grid; width: 2rem; height: 2rem; place-items: center; border: 0; border-radius: 50%; background: #f3f1ed; color: #6b6762; cursor: pointer; }
.catalogue-sort { flex: none; }
/* Extra padding (cancelled by the negative margin) so the hover lift and the active chip's shadow are not clipped by the scroll area. */
.catalogue-chips { display: flex; gap: 0.5rem; margin: -0.6rem -0.5rem 0.8rem; padding: 0.6rem 0.5rem 1rem; overflow-x: auto; scrollbar-width: none; }
.catalogue-chips::-webkit-scrollbar { display: none; }
.catalogue-chips button { flex: none; padding: 0.55rem 1.05rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #4c4945; font: inherit; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: all 0.18s ease; }
.catalogue-chips button:hover { border-color: var(--brand-red); color: var(--brand-red); }
.catalogue-chips button.is-active { border-color: var(--brand-red); background: var(--brand-red); color: #fff; box-shadow: 0 6px 16px rgba(var(--brand-red-rgb), 25%); }
.catalogue-toolbar { min-height: 2.4rem; }
.catalogue-clear { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.4rem 0.7rem; border: 0; border-radius: 999px; background: var(--brand-red-tint); color: var(--brand-red-dark); font: inherit; font-size: 0.78rem; font-weight: 650; cursor: pointer; }
.catalogue-skeleton { overflow: hidden; border: 1px solid #ece8e2; border-radius: 16px; background: #fff; }
.catalogue-skeleton span { display: block; aspect-ratio: 4 / 3; background: linear-gradient(100deg, #f1eee9 30%, #faf8f5 50%, #f1eee9 70%) 0 0 / 200% 100%; animation: cat-shimmer 1.3s infinite linear; }
.catalogue-skeleton i { display: block; height: 0.8rem; margin: 1rem 1.1rem 0; border-radius: 6px; background: #f1eee9; animation: cat-shimmer 1.3s infinite linear; }
.catalogue-skeleton i:last-child { width: 55%; margin-bottom: 1.2rem; }
@keyframes cat-shimmer { to { background-position: -200% 0; } }
.catalogue-pager { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 2.2rem; color: #77736f; font-size: 0.85rem; }
.catalogue-pager button { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.65rem 1.1rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #33302c; font: inherit; font-size: 0.82rem; font-weight: 650; cursor: pointer; }
.catalogue-pager button:hover:not(:disabled) { border-color: var(--brand-red); color: var(--brand-red); }
.catalogue-pager button:disabled { opacity: 0.45; cursor: not-allowed; }
@media (max-width: 1100px) { .catalogue-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) {
  .catalogue-controls { flex-direction: column; }
  .catalogue-sort { width: 100%; }
}
@media (prefers-reduced-motion: reduce) { .catalogue-skeleton span, .catalogue-skeleton i { animation: none; } }
@media (max-width: 600px) {
  .catalogue-total { gap: 0.4rem; margin-top: 1.8rem; font-size: 0.65rem; }
  .catalogue-total strong { font-size: 1.5rem; }
  .catalogue-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem; }
}
@media (max-width: 380px) { .catalogue-grid { grid-template-columns: 1fr; } }
@media (max-width: 600px) {
  /* The result count already shows in the toolbar below, so drop the duplicate beside the heading. */
  .catalogue-total { display: none; }
  .catalogue-controls { gap: 0.6rem; margin-bottom: 0.8rem; }
  .catalogue-search input { height: 2.9rem; font-size: 16px; } /* 16px stops iOS zooming into the field */
  /* Category chips: swipe edge to edge, bigger tap targets. */
  .catalogue-chips { margin: -0.4rem -14px 0.2rem; padding: 0.4rem 14px 0.8rem; scroll-snap-type: x proximity; }
  .catalogue-chips button { padding: 0.6rem 1rem; scroll-snap-align: start; }
  .catalogue-toolbar { min-height: 0; margin: 0.4rem 0 0.8rem; }
  .catalogue-pager { gap: 0.6rem; margin-top: 1.6rem; }
  .catalogue-pager button { flex: 1; justify-content: center; min-height: 44px; }
  .catalogue-empty { padding: 2.5rem 1rem; }
}
</style>

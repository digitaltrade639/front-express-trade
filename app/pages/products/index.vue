<script setup lang="ts">
import { getCategories, getProducts } from '~/services/api'
const route = useRoute()
const { data: categories } = await useAsyncData('categories', getCategories)
const sort = ref((route.query.sort as 'name' | 'newest') || 'newest')
const category = ref(route.query.category as string || '')
const application = ref(route.query.application as string || '')
const finish = ref(route.query.finish as string || '')
const filtersOpen = ref(false)
const { data: result } = await useAsyncData(
  () => `products-${sort.value}-${category.value}-${application.value}-${finish.value}`,
  () => getProducts({ sort: sort.value, category: category.value, application: application.value, finish: finish.value })
)
const hasFilters = computed(() => Boolean(category.value || application.value || finish.value))
function clearFilters() {
  category.value = ''
  application.value = ''
  finish.value = ''
}
useSeoMeta({ title: 'Products | Express Tradecom', description: 'Browse electrical, lighting and automation products.' })
</script>
<template>
  <div class="catalogue-page">
    <div class="container-site">
      <nav class="catalogue-breadcrumb" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" /><span>Products</span></nav>

      <header class="catalogue-heading">
        <div>
          <p class="catalogue-eyebrow"><span aria-hidden="true"></span> The Express collection</p>
          <h1>Find the right fit<br class="mobile-break"> for your space.</h1>
          <p class="catalogue-intro">Explore considered lighting, electrical and automation solutions for every kind of project.</p>
        </div>
        <div class="catalogue-total"><strong>{{ result?.total ?? 0 }}</strong><span>products<br>to explore</span></div>
      </header>

      <div class="catalogue-layout">
        <aside class="catalogue-sidebar">
          <div class="catalogue-filters">
            <button type="button" class="catalogue-filter-toggle" :aria-expanded="filtersOpen" @click="filtersOpen = !filtersOpen">
              <span><v-icon icon="mdi-tune-variant" aria-hidden="true" /> Refine your search</span><v-icon icon="mdi-chevron-down" aria-hidden="true" />
            </button>
            <div class="catalogue-filter-content" :class="{ 'is-open': filtersOpen }">
              <div class="catalogue-filter-heading">
                <h2>Filters</h2>
                <button v-if="hasFilters" type="button" class="catalogue-clear" @click="clearFilters">Clear all</button>
              </div>
              <label class="catalogue-field">Category
                <select v-model="category">
                  <option value="">All categories</option>
                  <option v-for="item in categories" :key="item.id" :value="item.slug">{{ item.name }}</option>
                </select>
              </label>
              <label class="catalogue-field">Application
                <select v-model="application">
                  <option value="">All applications</option><option>Residential</option><option>Commercial</option><option>Hospitality</option>
                </select>
              </label>
              <label class="catalogue-field">Finish
                <select v-model="finish">
                  <option value="">All finishes</option><option>Black</option><option>White</option><option>Brass</option>
                </select>
              </label>
            </div>
          </div>
        </aside>

        <section class="catalogue-results" aria-label="Product results">
          <div class="catalogue-toolbar">
            <p><strong>{{ result?.total ?? 0 }}</strong> products <span v-if="hasFilters">matching your filters</span></p>
            <label class="catalogue-sort">Sort by
              <select v-model="sort" aria-label="Sort products">
                <option value="newest">Newest</option><option value="name">Name, A–Z</option>
              </select>
            </label>
          </div>
          <div v-if="result?.items.length" class="catalogue-grid">
            <ProductCard v-for="product in result.items" :key="product.id" :product="product" variant="catalogue" />
          </div>
          <div v-else class="catalogue-empty">
            <span class="catalogue-empty-icon"><v-icon icon="mdi-magnify" aria-hidden="true" /></span>
            <h2>No products found</h2>
            <p>Try adjusting your filters to see more of our collection.</p>
            <button type="button" class="catalogue-empty-action" @click="clearFilters">Clear filters</button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.catalogue-page {
  min-height: 70vh;
  padding: clamp(2rem, 5vw, 4.25rem) 0 clamp(4rem, 7vw, 6rem);
  background: #faf9f7;
}
.catalogue-breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #77736f;
  font-size: 0.8rem;
}
.catalogue-breadcrumb a { color: #4a4744; text-decoration: none; }
.catalogue-breadcrumb a:hover { color: #e10613; }
.catalogue-breadcrumb :deep(.v-icon) { font-size: 1rem; }
.catalogue-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 1.5rem;
  padding: clamp(2.5rem, 6vw, 4.25rem) 0 2.7rem;
}
.catalogue-eyebrow {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0 0 1rem;
  color: #e10613;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.catalogue-eyebrow span { width: 1.35rem; height: 2px; background: currentColor; }
.catalogue-heading h1 {
  margin: 0;
  color: #22211f;
  font-size: clamp(2.25rem, 5vw, 3.65rem);
  font-weight: 600;
  letter-spacing: -0.055em;
  line-height: 1.08;
}
.catalogue-intro { max-width: 34rem; margin: 1rem 0 0; color: #706d68; font-size: 0.98rem; line-height: 1.7; }
.mobile-break { display: none; }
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
.catalogue-layout { display: grid; grid-template-columns: 238px minmax(0, 1fr); align-items: start; gap: clamp(1.5rem, 3vw, 2.6rem); }
.catalogue-filters {
  overflow: hidden;
  border: 1px solid #e9e6e1;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 5px 22px rgb(34 33 31 / 3%);
}
.catalogue-filter-toggle {
  display: none;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  padding: 1.1rem 1.2rem;
  border: 0;
  background: none;
  color: #242321;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}
.catalogue-filter-toggle > span { display: flex; align-items: center; gap: 0.55rem; }
.catalogue-filter-toggle :deep(.v-icon) { color: #77736f; font-size: 1.15rem; }
.catalogue-filter-toggle[aria-expanded="true"] > :last-child { transform: rotate(180deg); }
.catalogue-filter-content { padding: 0 1.2rem 1.25rem; }
.catalogue-filter-heading { display: flex; justify-content: space-between; align-items: center; margin: 0.2rem 0 1rem; }
.catalogue-filter-heading h2 { margin: 0; color: #77736f; font-size: 0.73rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
.catalogue-clear { padding: 0; border: 0; background: none; color: #e10613; font-size: 0.76rem; font-weight: 600; cursor: pointer; }
.catalogue-field { display: block; margin-top: 1rem; color: #383632; font-size: 0.78rem; font-weight: 600; }
.catalogue-field select, .catalogue-sort select {
  width: 100%;
  margin-top: 0.45rem;
  padding: 0.7rem 2rem 0.7rem 0.75rem;
  border: 1px solid #e6e3de;
  border-radius: 7px;
  background-color: #fff;
  color: #4c4945;
  font: inherit;
  font-size: 0.82rem;
}
.catalogue-field select:focus, .catalogue-sort select:focus { border-color: #b7b1a9; outline: 2px solid rgb(225 6 19 / 12%); }
.catalogue-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; min-height: 3.6rem; margin-bottom: 0.8rem; }
.catalogue-toolbar p { margin: 0; color: #77736f; font-size: 0.82rem; }
.catalogue-toolbar p strong { color: #292825; font-weight: 700; }
.catalogue-sort { display: flex; align-items: center; gap: 0.55rem; color: #77736f; font-size: 0.78rem; }
.catalogue-sort select { width: auto; min-width: 132px; margin: 0; padding-block: 0.55rem; }
.catalogue-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.15rem; }
.catalogue-empty { display: grid; justify-items: center; padding: 4rem 1rem; border: 1px dashed #dedad4; border-radius: 12px; background: #fff; text-align: center; }
.catalogue-empty-icon { display: grid; width: 3rem; height: 3rem; place-items: center; border-radius: 50%; background: #f5f2ee; color: #77736f; }
.catalogue-empty h2 { margin: 1rem 0 0.35rem; color: #242321; font-size: 1.1rem; }
.catalogue-empty p { margin: 0; color: #77736f; font-size: 0.86rem; }
.catalogue-empty-action { margin-top: 1rem; padding: 0.55rem 0.9rem; border: 0; border-radius: 6px; background: #e10613; color: #fff; font: inherit; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
@media (min-width: 761px) {
  .catalogue-filter-content { padding-top: 1.2rem; }
}
@media (max-width: 760px) {
  .catalogue-layout { grid-template-columns: 1fr; gap: 1.2rem; }
  .catalogue-filter-toggle { display: flex; }
  .catalogue-filter-content:not(.is-open) { display: none; }
  .catalogue-filter-content.is-open { padding-top: 0; }
  .catalogue-filter-content { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.85rem; padding-bottom: 1rem; }
  .catalogue-filter-heading { grid-column: 1 / -1; margin: 0; }
  .catalogue-field { margin-top: 0; }
}
@media (max-width: 600px) {
  .catalogue-page { padding-top: 1.5rem; }
  .catalogue-heading { align-items: start; padding: 2.25rem 0 1.8rem; }
  .catalogue-heading h1 { font-size: clamp(2rem, 9vw, 2.75rem); }
  .mobile-break { display: block; }
  .catalogue-intro { max-width: 29rem; margin-top: 0.8rem; font-size: 0.9rem; }
  .catalogue-total { gap: 0.4rem; margin-top: 1.8rem; font-size: 0.65rem; }
  .catalogue-total strong { font-size: 1.5rem; }
  .catalogue-layout { gap: 0.9rem; }
  .catalogue-filter-content { grid-template-columns: 1fr; }
  .catalogue-field { margin-top: 0.35rem; }
  .catalogue-toolbar { min-height: 2.8rem; margin-bottom: 0.6rem; }
  .catalogue-toolbar p { font-size: 0.75rem; }
  .catalogue-sort { gap: 0.35rem; font-size: 0.72rem; }
  .catalogue-sort select { min-width: 112px; padding: 0.5rem 1.6rem 0.5rem 0.55rem; font-size: 0.76rem; }
  .catalogue-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem; }
}
@media (max-width: 380px) {
  .catalogue-heading { display: block; }
  .catalogue-total { margin-top: 1rem; }
  .catalogue-grid { grid-template-columns: 1fr; }
}
</style>

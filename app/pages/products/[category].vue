<script setup lang="ts">
import { getCategories, getProducts } from '~/services/api'

const route = useRoute()
const ambiance = inAmbiancePath()
// The nested product page (/products/:category/:slug) renders through <NuxtPage>; only list when no slug.
const { data: result } = await useAsyncData(
  () => `category-products-${ambiance}-${route.params.category}-${route.params.slug ? 'detail' : 'list'}`,
  () => route.params.slug ? Promise.resolve(null) : getProducts({ ambiance, category: route.params.category as string, sort: 'name' }),
  { watch: [() => route.params.category, () => route.params.slug] }
)

const { data: allCategories } = await useAsyncData(`all-categories-${ambiance}`, () => getCategories(ambiance))
// Category (and its sub-categories) for this slug, whether it is a parent or a child.
const current = computed(() => {
  const slug = route.params.category as string
  const list = allCategories.value ?? []
  const parent = list.find(c => c.slug === slug) ?? list.find(c => c.subcategories?.some(s => s.slug === slug))
  return { parent, active: slug }
})
const title = computed(() => {
  const { parent, active } = current.value
  return parent?.slug === active ? parent.name : parent?.subcategories?.find(s => s.slug === active)?.name ?? active.replaceAll('-', ' ')
})

// The nested product page sets its own meta; only the category listing needs it here.
if (!route.params.slug) {
  useSeoMeta({
    title: () => `${title.value.replace(/\b\w/g, c => c.toUpperCase())} Products`,
    description: () => `Browse ${title.value} products from Express Tradecom. Explore the range and enquire about availability and project requirements.`
  })
}
</script>

<template>
  <div>
    <NuxtPage v-if="$route.params.slug" />
    <div v-else class="catalogue-page">
      <div class="container-site">
        <nav style="margin-top:-20px" class="catalogue-breadcrumb" aria-label="Breadcrumb">
          <NuxtLink :to="sitePath('/')">Home</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" />
          <NuxtLink :to="sitePath('/products')">Products</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" />
          <span class="capitalize">{{ title }}</span>
        </nav>

        <header class="catalogue-heading" style="margin-top:-15px">
          <div>
            <p class="catalogue-eyebrow"><span aria-hidden="true"></span> Category</p>
            <h2 class="my-n2 capitalize">{{ title }}</h2>
            <p class="catalogue-intro">Explore products in this category. Use the enquiry action to discuss availability and project requirements.</p>
          </div>
          <div class="cat-total"><strong>{{ result?.total ?? 0 }}</strong><span>{{ result?.total === 1 ? 'product' : 'products' }}<br>to explore</span></div>
        </header>

        <div v-if="current.parent?.subcategories?.length" class="cat-chips" role="group" aria-label="Sub-categories">
          <NuxtLink :to="sitePath(`/products/${current.parent.slug}`)" :class="{ 'is-active': current.active === current.parent.slug }">All {{ current.parent.name }}</NuxtLink>
          <NuxtLink v-for="sub in current.parent.subcategories" :key="sub.id" :to="sitePath(`/products/${sub.slug}`)" :class="{ 'is-active': current.active === sub.slug }">{{ sub.name }}</NuxtLink>
        </div>

        <div v-if="result?.items.length" class="cat-grid">
          <ProductCard v-for="product in result.items" :key="product.id" :product="product" variant="catalogue" />
        </div>
        <div v-else class="cat-empty">
          <span class="cat-empty__icon"><v-icon icon="mdi-package-variant-closed" aria-hidden="true" /></span>
          <h3>No products here yet</h3>
          <p>We are adding products to this category soon.</p>
        </div>

        <NuxtLink :to="sitePath('/products')" class="cat-back"><v-icon icon="mdi-arrow-left" /> View all products</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cat-total { display: flex; align-items: center; gap: 0.7rem; flex: 0 0 auto; margin-bottom: 0.25rem; color: #77736f; font-size: 0.75rem; line-height: 1.35; }
.cat-total strong { color: #242321; font-size: 2rem; font-weight: 600; letter-spacing: -0.06em; }
.cat-chips { display: flex; gap: 0.5rem; margin-bottom: 1.6rem; padding-bottom: 0.2rem; overflow-x: auto; scrollbar-width: none; }
.cat-chips::-webkit-scrollbar { display: none; }
.cat-chips a { flex: none; padding: 0.55rem 1.05rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #4c4945; font-size: 0.82rem; font-weight: 600; text-decoration: none; transition: all 0.18s ease; }
.cat-chips a:hover { border-color: var(--brand-red); color: var(--brand-red); }
.cat-chips a.is-active { border-color: var(--brand-red); background: var(--brand-red); color: #fff; box-shadow: 0 6px 16px rgba(var(--brand-red-rgb), 25%); }
.cat-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; }
.cat-empty { display: grid; justify-items: center; padding: 4rem 1rem; border: 1px dashed #dedad4; border-radius: 12px; background: #fff; text-align: center; }
.cat-empty__icon { display: grid; width: 3rem; height: 3rem; place-items: center; border-radius: 50%; background: #f5f2ee; color: #77736f; }
.cat-empty h3 { margin: 1rem 0 0.35rem; color: #242321; font-size: 1.1rem; }
.cat-empty p { margin: 0; color: #77736f; font-size: 0.86rem; }
.cat-back { display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 2rem; padding: 0.7rem 1.2rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #33302c; font-size: 0.85rem; font-weight: 650; text-decoration: none; transition: border-color 0.2s, color 0.2s; }
.cat-back:hover { border-color: var(--brand-red); color: var(--brand-red); }
@media (max-width: 1100px) { .cat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .cat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem; } .cat-total { margin-top: 1.4rem; } }
@media (max-width: 380px) { .cat-grid { grid-template-columns: 1fr; } }
</style>

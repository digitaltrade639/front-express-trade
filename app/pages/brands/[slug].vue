<script setup lang="ts">
import { getBrandBySlug, getProducts } from '~/services/api'

const route = useRoute()
const slug = route.params.slug as string
const ambiance = inAmbiancePath()
const page = ref(Number(route.query.page) || 1)

const { data: brand } = await useAsyncData(`brand-${slug}`, () => getBrandBySlug(slug))
if (!brand.value) throw createError({ statusCode: 404, statusMessage: 'Brand not found', fatal: true })

const { data: result, status } = await useAsyncData(
  `brand-products-${ambiance}-${slug}`,
  () => getProducts({ ambiance, brand: slug, sort: 'newest', page: page.value }),
  { watch: [page] }
)
const loading = computed(() => status.value === 'pending')

function goTo(next: number) {
  page.value = next
  router.replace({ query: next > 1 ? { page: String(next) } : {} })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
const router = useRouter()

useSeoMeta({
  title: `${brand.value.name} Products | Express Tradecom`,
  description: brand.value.description || `Browse ${brand.value.name} products at Express Tradecom.`
})
</script>

<template>
  <div class="catalogue-page">
    <div class="container-site">
      <nav style="margin-top:-20px" class="catalogue-breadcrumb" aria-label="Breadcrumb">
        <NuxtLink :to="sitePath('/')">Home</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" />
        <NuxtLink :to="sitePath('/brands')">Brands</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" />
        <span>{{ brand?.name }}</span>
      </nav>

      <header class="catalogue-heading" style="margin-top:-15px">
        <div>
          <p class="catalogue-eyebrow"><span aria-hidden="true"></span> Brand</p>
          <h2 class="my-n2">{{ brand?.name }}</h2>
          <p v-if="brand?.description" class="catalogue-intro">{{ brand.description }}</p>
        </div>
        <div class="brand-total"><strong>{{ result?.total ?? 0 }}</strong><span>{{ result?.total === 1 ? 'product' : 'products' }}<br>to explore</span></div>
      </header>

      <div v-if="loading && !result?.items.length" class="brand-grid" aria-hidden="true">
        <div v-for="n in 3" :key="n" class="brand-skeleton"></div>
      </div>
      <div v-else-if="result?.items.length" class="brand-grid" :class="{ 'is-loading': loading }">
        <ProductCard v-for="product in result.items" :key="product.id" :product="product" variant="catalogue" />
      </div>
      <div v-else class="brand-empty">
        <h2>No products yet</h2>
        <p>We are adding {{ brand?.name }} products soon.</p>
        <NuxtLink :to="sitePath('/products')">Browse all products</NuxtLink>
      </div>

      <nav v-if="result && (result.hasPrev || result.hasNext)" class="brand-pager" aria-label="Pagination">
        <button type="button" :disabled="!result.hasPrev || loading" @click="goTo(page - 1)"><v-icon icon="mdi-arrow-left" /> Previous</button>
        <span>Page {{ page }}</span>
        <button type="button" :disabled="!result.hasNext || loading" @click="goTo(page + 1)">Next <v-icon icon="mdi-arrow-right" /></button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.brand-total { display: flex; align-items: center; gap: 0.7rem; flex: 0 0 auto; margin-bottom: 0.25rem; color: #77736f; font-size: 0.75rem; line-height: 1.35; }
.brand-total strong { color: #242321; font-size: 2rem; font-weight: 600; letter-spacing: -0.06em; }
.brand-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; transition: opacity 0.2s; }
.brand-grid.is-loading { opacity: 0.55; pointer-events: none; }
.brand-skeleton { aspect-ratio: 4 / 3; border: 1px solid #ece8e2; border-radius: 16px; background: #f1eee9; }
.brand-empty { display: grid; justify-items: center; padding: 4rem 1rem; border: 1px dashed #dedad4; border-radius: 12px; background: #fff; text-align: center; }
.brand-empty h2 { margin: 0 0 0.35rem; color: #242321; font-size: 1.1rem; }
.brand-empty p { margin: 0; color: #77736f; font-size: 0.86rem; }
.brand-empty a { margin-top: 1rem; padding: 0.55rem 0.9rem; border-radius: 6px; background: var(--brand-red); color: #fff; font-size: 0.82rem; font-weight: 600; text-decoration: none; }
.brand-pager { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 2.2rem; color: #77736f; font-size: 0.85rem; }
.brand-pager button { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.65rem 1.1rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #33302c; font: inherit; font-size: 0.82rem; font-weight: 650; cursor: pointer; }
.brand-pager button:hover:not(:disabled) { border-color: var(--brand-red); color: var(--brand-red); }
.brand-pager button:disabled { opacity: 0.45; cursor: not-allowed; }
@media (max-width: 1100px) { .brand-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) {
  .brand-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem; }
}
@media (max-width: 340px) {
  .brand-grid { grid-template-columns: 1fr; }
}
</style>

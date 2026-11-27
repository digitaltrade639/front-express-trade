<script setup lang="ts">
import { getProductBySlug, getProducts } from '~/services/api'

const route = useRoute()
const { data: product } = await useAsyncData(
  `product-${route.params.slug}`,
  () => getProductBySlug(route.params.slug as string)
)
if (!product.value) throw createError({ statusCode: 404, statusMessage: 'Product not found' })

const { data: relatedResult } = await useAsyncData(
  `related-${route.params.slug}`,
  () => getProducts({ category: route.params.category as string, sort: 'newest' })
)
const relatedProducts = computed(() => (relatedResult.value?.items ?? [])
  .filter(item => item.id !== product.value?.id)
  .slice(0, 4))

const tabs = ['Overview', 'Specifications', 'Applications', 'Downloads', 'Related products']
const activeTab = ref('Overview')
const activeImage = ref(product.value.image)
const galleryImages = computed(() => [...new Set([product.value!.image, ...product.value!.gallery])])
const isZoomOpen = ref(false)
const zoomScale = ref(1)
const shareStatus = ref('')
const activeImageIndex = computed(() => galleryImages.value.indexOf(activeImage.value))

function openZoom() {
  zoomScale.value = 1
  isZoomOpen.value = true
}

function closeZoom() {
  isZoomOpen.value = false
  zoomScale.value = 1
}

function setZoom(amount: number) {
  zoomScale.value = Math.min(3, Math.max(1, Number((zoomScale.value + amount).toFixed(1))))
}

async function shareProduct() {
  if (!import.meta.client) return
  shareStatus.value = ''
  const url = window.location.href

  try {
    if (navigator.share) {
      await navigator.share({ title: product.value!.name, text: product.value!.description, url })
      shareStatus.value = 'Product shared.'
      return
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url)
    } else {
      const field = document.createElement('textarea')
      field.value = url
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
      field.select()
      const copied = document.execCommand('copy')
      field.remove()
      if (!copied) throw new Error('Clipboard copy was not available.')
    }
    shareStatus.value = 'Product link copied to clipboard.'
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return
    shareStatus.value = 'Could not share this product. Please try again.'
  }
}

useSeoMeta({
  title: `${product.value.name} | Express Tradecom`,
  description: product.value.description,
  ogTitle: product.value.name,
  ogDescription: product.value.description,
  ogImage: product.value.image
})
</script>

<template>
  <div v-if="product" class="product-page" @keydown.esc.window="closeZoom">
    <div class="container-site">
      <nav class="product-breadcrumb" aria-label="Breadcrumb">
        <NuxtLink to="/">Home</NuxtLink>
        <v-icon icon="mdi-chevron-right" aria-hidden="true" />
        <NuxtLink to="/products">Products</NuxtLink>
        <v-icon icon="mdi-chevron-right" aria-hidden="true" />
        <NuxtLink :to="`/products/${route.params.category}`" class="capitalize">{{ product.category }}</NuxtLink>
        <v-icon icon="mdi-chevron-right" aria-hidden="true" />
        <span>{{ product.name }}</span>
      </nav>

      <section class="product-hero" aria-label="Product information">
        <div class="product-gallery">
          <div class="product-image-stage">
            <NuxtImg :src="activeImage" :alt="product.name" class="product-main-image" />
            <span class="product-image-count">{{ activeImageIndex + 1 }} / {{ galleryImages.length }}</span>
            <button type="button" class="product-zoom-trigger" aria-label="Zoom product image" @click="openZoom">
              <v-icon icon="mdi-magnify-plus-outline" aria-hidden="true" />
              <span>Zoom</span>
            </button>
          </div>
          <div v-if="galleryImages.length > 1" class="product-thumbnails" aria-label="Product images">
            <button
              v-for="(image, index) in galleryImages"
              :key="image"
              type="button"
              class="product-thumbnail"
              :class="{ 'is-active': activeImage === image }"
              :aria-label="`Show product image ${index + 1}`"
              :aria-pressed="activeImage === image"
              @click="activeImage = image"
            >
              <NuxtImg :src="image" :alt="`${product.name} view ${index + 1}`" />
            </button>
          </div>
        </div>

        <div class="product-summary">
          <div class="product-category-line">
            <span>{{ product.category }}</span>
            <span v-if="product.subcategory" class="product-subcategory">{{ product.subcategory }}</span>
          </div>
          <div class="product-title-row">
            <h1>{{ product.name }}</h1>
            <button type="button" class="product-share" aria-label="Share product" @click="shareProduct">
              <v-icon icon="mdi-share-variant-outline" aria-hidden="true" />
              <span>Share</span>
            </button>
          </div>
          <p class="product-description">{{ product.description }}</p>
          <p v-if="shareStatus" class="product-share-status" role="status">{{ shareStatus }}</p>

          <div v-if="product.variants.length" class="product-variants">
            <h2>Available options</h2>
            <div class="product-chip-list">
              <span v-for="variant in product.variants" :key="`${variant.name}-${variant.value}`" class="product-chip">
                <span>{{ variant.name }}</span>{{ variant.value }}
              </span>
            </div>
          </div>

          <div class="product-features">
            <div v-for="feature in product.features.slice(0, 4)" :key="feature" class="product-feature">
              <v-icon icon="mdi-check-circle-outline" aria-hidden="true" />
              <span>{{ feature }}</span>
            </div>
          </div>

          <div class="product-summary-foot">
            <span><v-icon icon="mdi-truck-fast-outline" aria-hidden="true" /> Project-ready support</span>
            <span><v-icon icon="mdi-shield-check-outline" aria-hidden="true" /> Trusted quality</span>
          </div>
        </div>

        <aside class="product-enquiry">
          <p class="product-enquiry-kicker">Need a recommendation?</p>
          <h2>Let's plan your project.</h2>
          <p class="product-enquiry-copy">Tell us what you need and our team will help you find the right solution.</p>
          <EnquiryForm :product-name="product.name" :product-id="product.id" />
        </aside>
      </section>

      <section class="product-information">
        <div class="product-tabs" role="tablist" aria-label="Product information">
          <button
            v-for="tab in tabs"
            :key="tab"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab"
            class="product-tab"
            :class="{ 'is-active': activeTab === tab }"
            @click="activeTab = tab"
          >
            {{ tab }}
          </button>
        </div>

        <div class="product-tab-panel" role="tabpanel">
          <div v-if="activeTab === 'Overview'" class="product-overview">
            <div>
              <p class="product-section-kicker">Designed for the details</p>
              <h2>Made to work beautifully in your space.</h2>
              <p class="product-overview-copy">{{ product.overview }}</p>
              <ul class="product-overview-list">
                <li v-for="feature in product.features" :key="feature">
                  <v-icon icon="mdi-check" aria-hidden="true" />{{ feature }}
                </li>
              </ul>
            </div>
            <div class="product-overview-card">
              <NuxtImg :src="product.image" :alt="product.name" />
              <div><span>{{ product.brand }}</span><strong>{{ product.name }}</strong></div>
            </div>
          </div>

          <dl v-else-if="activeTab === 'Specifications'" class="product-specifications">
            <div v-for="(value, key) in product.specs" :key="key">
              <dt>{{ key }}</dt><dd>{{ value }}</dd>
            </div>
          </dl>

          <div v-else-if="activeTab === 'Applications'" class="product-applications">
            <article v-for="application in product.application" :key="application">
              <span><v-icon icon="mdi-home-city-outline" aria-hidden="true" /></span>
              <h3>{{ application }}</h3>
              <p>Explore this product for your {{ application.toLowerCase() }} project.</p>
            </article>
          </div>

          <div v-else-if="activeTab === 'Downloads'" class="product-downloads">
            <a v-for="document in product.documents" :key="document.url" :href="document.url" download>
              <span class="product-download-icon"><v-icon icon="mdi-file-document-outline" aria-hidden="true" /></span>
              <span><strong>{{ document.name }}</strong><small>{{ document.type }}</small></span>
              <v-icon icon="mdi-download-outline" aria-hidden="true" />
            </a>
            <p v-if="!product.documents.length" class="product-empty-state">No product documents are available yet.</p>
          </div>

          <div v-else class="product-related">
            <NuxtLink
              v-for="item in relatedProducts"
              :key="item.id"
              :to="`/products/${item.category.toLowerCase().replaceAll(' ', '-')}/${item.slug}`"
              class="product-related-card"
            >
              <NuxtImg :src="item.image" :alt="item.name" />
              <span>{{ item.category }}</span>
              <strong>{{ item.name }}</strong>
              <span class="product-related-link">View product <v-icon icon="mdi-arrow-top-right" aria-hidden="true" /></span>
            </NuxtLink>
            <p v-if="!relatedProducts.length" class="product-empty-state">More products in this collection are coming soon.</p>
          </div>
        </div>
      </section>
    </div>

    <div v-if="isZoomOpen" class="product-zoom-modal" role="dialog" aria-modal="true" :aria-label="`${product.name} image zoom`" @click.self="closeZoom">
      <button type="button" class="product-zoom-close" aria-label="Close image zoom" @click="closeZoom">
        <v-icon icon="mdi-close" aria-hidden="true" />
      </button>
      <div class="product-zoom-controls" aria-label="Image zoom controls">
        <button type="button" aria-label="Zoom out" :disabled="zoomScale <= 1" @click="setZoom(-0.5)">
          <v-icon icon="mdi-minus" aria-hidden="true" />
        </button>
        <span>{{ Math.round(zoomScale * 100) }}%</span>
        <button type="button" aria-label="Zoom in" :disabled="zoomScale >= 3" @click="setZoom(0.5)">
          <v-icon icon="mdi-plus" aria-hidden="true" />
        </button>
        <button type="button" class="product-zoom-reset" :disabled="zoomScale === 1" @click="zoomScale = 1">Reset</button>
      </div>
      <div class="product-zoom-image-wrap">
        <NuxtImg :src="activeImage" :alt="product.name" class="product-zoom-image" :style="{ transform: `scale(${zoomScale})` }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-page {
  min-height: 70vh;
  padding: clamp(1.5rem, 4vw, 3rem) 0 5rem;
  background: #faf9f7;
  color: #242321;
}
.product-breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  overflow: hidden;
  margin-bottom: clamp(1.5rem, 4vw, 2.5rem);
  color: #77736f;
  font-size: 0.78rem;
  white-space: nowrap;
}
.product-breadcrumb a { flex: 0 0 auto; color: #57534f; text-decoration: none; }
.product-breadcrumb a:hover { color: #e10613; }
.product-breadcrumb span { overflow: hidden; text-overflow: ellipsis; }
.product-breadcrumb :deep(.v-icon) { flex: 0 0 auto; font-size: 1rem; }
.product-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.95fr) 320px;
  align-items: start;
  gap: clamp(1.25rem, 2.5vw, 2rem);
}
.product-gallery { min-width: 0; }
.product-image-stage {
  position: relative;
  display: grid;
  overflow: hidden;
  aspect-ratio: 1 / 1;
  place-items: center;
  border: 1px solid #ece8e2;
  border-radius: 14px;
  background: #f0ede8;
}
.product-main-image { width: 100%; height: 100%; object-fit: cover; }
.product-image-count {
  position: absolute;
  right: 0.9rem;
  bottom: 0.9rem;
  padding: 0.35rem 0.55rem;
  border: 1px solid rgb(255 255 255 / 70%);
  border-radius: 999px;
  background: rgb(255 255 255 / 88%);
  color: #514d48;
  font-size: 0.7rem;
  backdrop-filter: blur(8px);
}
.product-zoom-trigger {
  position: absolute;
  top: 0.85rem;
  right: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 0.75rem;
  border: 1px solid rgb(255 255 255 / 75%);
  border-radius: 999px;
  background: rgb(255 255 255 / 92%);
  color: #34312d;
  font: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 3px 12px rgb(34 33 31 / 8%);
}
.product-zoom-trigger :deep(.v-icon) { font-size: 1.1rem; }
.product-thumbnails { display: flex; gap: 0.65rem; overflow-x: auto; padding: 0.8rem 0.1rem 0.2rem; }
.product-thumbnail {
  flex: 0 0 70px;
  overflow: hidden;
  width: 70px;
  height: 70px;
  padding: 0;
  border: 1px solid #e6e1d9;
  border-radius: 8px;
  background: #f0ede8;
  cursor: pointer;
}
.product-thumbnail.is-active { border: 2px solid #e10613; }
.product-thumbnail img { width: 100%; height: 100%; object-fit: cover; }
.product-summary { padding: 0.35rem 0; }
.product-category-line { display: flex; flex-wrap: wrap; align-items: center; gap: 0.55rem; }
.product-category-line > span:first-child {
  color: #e10613;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.product-subcategory { padding-left: 0.55rem; border-left: 1px solid #d5d0c8; color: #77736f; font-size: 0.75rem; }
.product-title-row { display: flex; align-items: start; justify-content: space-between; gap: 0.7rem; margin-top: 0.65rem; }
.product-title-row h1 { margin: 0; color: #242321; font-size: clamp(1.8rem, 3vw, 2.65rem); font-weight: 600; letter-spacing: -0.045em; line-height: 1.12; }
.product-share {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.35rem;
  padding: 0.55rem 0.7rem;
  border: 1px solid #e5e0d9;
  border-radius: 8px;
  background: #fff;
  color: #514d48;
  font: inherit;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
}
.product-share:hover { border-color: #d7aaa9; color: #e10613; }
.product-share :deep(.v-icon) { font-size: 1.05rem; }
.product-description { margin: 1rem 0 0; color: #706d68; font-size: 0.94rem; line-height: 1.75; }
.product-share-status { margin: 0.6rem 0 0; color: #38734a; font-size: 0.78rem; }
.product-variants { margin-top: 1.5rem; }
.product-variants h2 { margin: 0 0 0.65rem; color: #45413d; font-size: 0.78rem; font-weight: 600; }
.product-chip-list { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.product-chip { display: flex; align-items: center; gap: 0.4rem; padding: 0.45rem 0.65rem; border: 1px solid #e6e1d9; border-radius: 6px; background: #fff; color: #373430; font-size: 0.75rem; }
.product-chip span { color: #77736f; }
.product-features { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem 0.8rem; margin-top: 1.5rem; }
.product-feature { display: flex; align-items: start; gap: 0.45rem; color: #4c4945; font-size: 0.76rem; line-height: 1.5; }
.product-feature :deep(.v-icon) { flex: 0 0 auto; color: #e10613; font-size: 1rem; }
.product-summary-foot { display: flex; flex-wrap: wrap; gap: 0.6rem 1rem; margin-top: 1.6rem; padding-top: 1rem; border-top: 1px solid #e7e2db; color: #706d68; font-size: 0.7rem; }
.product-summary-foot span { display: inline-flex; align-items: center; gap: 0.3rem; }
.product-summary-foot :deep(.v-icon) { color: #77736f; font-size: 1rem; }
.product-enquiry {
  position: sticky;
  top: 1.5rem;
  padding: 1.4rem;
  border: 1px solid #e8e4de;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 26px rgb(34 33 31 / 5%);
}
.product-enquiry-kicker { margin: 0; color: #e10613; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.11em; text-transform: uppercase; }
.product-enquiry h2 { margin: 0.5rem 0 0; color: #242321; font-size: 1.35rem; font-weight: 600; letter-spacing: -0.025em; }
.product-enquiry-copy { margin: 0.5rem 0 0; color: #77736f; font-size: 0.8rem; line-height: 1.6; }
.product-enquiry :deep(form) { gap: 0.8rem; margin-top: 1rem; }
.product-enquiry :deep(label), .product-enquiry :deep(legend) { color: #514d48; font-size: 0.74rem; }
.product-enquiry :deep(input:not([type="radio"])), .product-enquiry :deep(textarea) { padding: 0.65rem 0.7rem; border-color: #e4e0da; border-radius: 6px; font-size: 0.8rem; }
.product-enquiry :deep(fieldset) { border: 0; padding: 0; }
.product-enquiry :deep(fieldset > div) { flex-wrap: wrap; gap: 0.35rem 0.65rem; }
.product-enquiry :deep(button[type="submit"]) { padding: 0.85rem 1rem; border-radius: 7px; background: #e10613; font-size: 0.84rem; }
.product-information { margin-top: clamp(3rem, 7vw, 5.5rem); }
.product-tabs { display: flex; gap: clamp(1.2rem, 3vw, 2.5rem); overflow-x: auto; border-bottom: 1px solid #e4dfd8; }
.product-tab { flex: 0 0 auto; padding: 0.95rem 0.1rem; border: 0; border-bottom: 2px solid transparent; background: none; color: #77736f; font: inherit; font-size: 0.83rem; font-weight: 600; cursor: pointer; }
.product-tab:hover, .product-tab.is-active { border-bottom-color: #e10613; color: #e10613; }
.product-tab-panel { min-height: 250px; padding: clamp(1.75rem, 4vw, 3rem) 0; }
.product-overview { display: grid; grid-template-columns: minmax(0, 1fr) minmax(260px, 0.8fr); gap: clamp(2rem, 6vw, 5rem); align-items: center; }
.product-section-kicker { margin: 0 0 0.65rem; color: #e10613; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
.product-overview h2 { max-width: 34rem; margin: 0; font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 600; letter-spacing: -0.04em; line-height: 1.2; }
.product-overview-copy { max-width: 42rem; margin: 1rem 0 0; color: #706d68; font-size: 0.9rem; line-height: 1.8; }
.product-overview-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem 1.2rem; margin: 1.25rem 0 0; padding: 0; list-style: none; }
.product-overview-list li { display: flex; align-items: center; gap: 0.4rem; color: #514d48; font-size: 0.8rem; }
.product-overview-list :deep(.v-icon) { color: #e10613; font-size: 1rem; }
.product-overview-card { position: relative; overflow: hidden; min-height: 250px; border-radius: 12px; background: #ece7df; }
.product-overview-card img { width: 100%; height: 100%; min-height: 250px; object-fit: cover; }
.product-overview-card > div { position: absolute; right: 0.8rem; bottom: 0.8rem; left: 0.8rem; display: grid; gap: 0.2rem; padding: 0.8rem; border-radius: 8px; background: rgb(255 255 255 / 91%); }
.product-overview-card span { color: #e10613; font-size: 0.68rem; font-weight: 600; }
.product-overview-card strong { color: #242321; font-size: 0.9rem; }
.product-specifications { max-width: 760px; overflow: hidden; margin: 0; border: 1px solid #e8e4de; border-radius: 10px; background: #fff; }
.product-specifications > div { display: grid; grid-template-columns: minmax(130px, 0.8fr) minmax(0, 1.2fr); gap: 1rem; padding: 0.9rem 1rem; border-bottom: 1px solid #efede9; font-size: 0.84rem; }
.product-specifications > div:last-child { border-bottom: 0; }
.product-specifications dt { color: #514d48; font-weight: 600; }
.product-specifications dd { margin: 0; color: #77736f; }
.product-applications { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.product-applications article { padding: 1.2rem; border: 1px solid #e8e4de; border-radius: 10px; background: #fff; }
.product-applications article > span { display: grid; width: 2.3rem; height: 2.3rem; place-items: center; border-radius: 7px; background: #f9eeed; color: #e10613; }
.product-applications h3 { margin: 0.85rem 0 0; color: #292825; font-size: 1rem; }
.product-applications p { margin: 0.35rem 0 0; color: #77736f; font-size: 0.8rem; line-height: 1.5; }
.product-downloads { display: grid; max-width: 700px; gap: 0.65rem; }
.product-downloads a { display: flex; align-items: center; gap: 0.8rem; padding: 0.85rem; border: 1px solid #e8e4de; border-radius: 9px; background: #fff; color: #33302c; text-decoration: none; }
.product-downloads a:hover { border-color: #d7aaa9; }
.product-downloads a > span:nth-child(2) { display: grid; flex: 1; gap: 0.2rem; }
.product-downloads strong { font-size: 0.83rem; }
.product-downloads small { color: #77736f; font-size: 0.72rem; }
.product-download-icon { display: grid; width: 2.3rem; height: 2.3rem; place-items: center; border-radius: 7px; background: #f5f2ee; color: #e10613; }
.product-empty-state { margin: 0; padding: 1rem 0; color: #77736f; font-size: 0.85rem; }
.product-related { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
.product-related-card { display: grid; overflow: hidden; padding-bottom: 0.85rem; border: 1px solid #e8e4de; border-radius: 10px; background: #fff; color: inherit; text-decoration: none; }
.product-related-card > img { width: 100%; aspect-ratio: 1.45; object-fit: cover; background: #eeeae4; }
.product-related-card > span, .product-related-card > strong { margin-inline: 0.85rem; }
.product-related-card > span:nth-of-type(1) { margin-top: 0.7rem; color: #e10613; font-size: 0.68rem; font-weight: 600; }
.product-related-card > strong { margin-top: 0.25rem; font-size: 0.86rem; }
.product-related-link { display: flex; align-items: center; justify-content: space-between; margin-top: 0.65rem; color: #514d48; font-size: 0.73rem; }
.product-zoom-modal { position: fixed; z-index: 100; inset: 0; display: grid; place-items: center; padding: 4.5rem 1rem 1rem; background: rgb(18 17 16 / 94%); }
.product-zoom-image-wrap { display: grid; overflow: auto; width: min(90vw, 1050px); height: min(78vh, 850px); place-items: center; }
.product-zoom-image { max-width: 100%; max-height: 100%; object-fit: contain; transition: transform 0.2s ease; }
.product-zoom-close, .product-zoom-controls button { display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgb(255 255 255 / 28%); background: rgb(255 255 255 / 10%); color: #fff; cursor: pointer; }
.product-zoom-close { position: absolute; top: 1.1rem; right: 1.2rem; width: 2.6rem; height: 2.6rem; border-radius: 50%; }
.product-zoom-controls { position: absolute; top: 1.1rem; left: 50%; display: flex; align-items: center; gap: 0.55rem; transform: translateX(-50%); }
.product-zoom-controls button { min-width: 2.4rem; height: 2.4rem; border-radius: 7px; }
.product-zoom-controls button:disabled { opacity: 0.4; cursor: not-allowed; }
.product-zoom-controls > span { min-width: 3.2rem; color: #fff; font-size: 0.78rem; text-align: center; }
.product-zoom-controls .product-zoom-reset { width: auto; padding-inline: 0.7rem; font-size: 0.75rem; }
@media (max-width: 1199px) {
  .product-hero { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 1.75rem; }
  .product-enquiry { position: static; grid-column: 1 / -1; }
  .product-enquiry :deep(form) { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  .product-enquiry :deep(form > label:nth-of-type(4)), .product-enquiry :deep(form > label:nth-of-type(5)), .product-enquiry :deep(form > button), .product-enquiry :deep(form > p) { grid-column: 1 / -1; }
  .product-enquiry :deep(fieldset) { align-self: end; }
}
@media (max-width: 760px) {
  .product-hero { grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
  .product-image-stage { aspect-ratio: 1.1 / 1; }
  .product-summary { padding-top: 0.2rem; }
  .product-title-row h1 { font-size: clamp(1.7rem, 7vw, 2.3rem); }
  .product-enquiry { grid-column: auto; }
  .product-enquiry :deep(form) { grid-template-columns: minmax(0, 1fr); }
  .product-enquiry :deep(form > label:nth-of-type(4)), .product-enquiry :deep(form > label:nth-of-type(5)), .product-enquiry :deep(form > button), .product-enquiry :deep(form > p) { grid-column: auto; }
  .product-overview { grid-template-columns: minmax(0, 1fr); }
  .product-overview-card { min-height: 200px; }
  .product-overview-card img { min-height: 200px; }
  .product-applications { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .product-related { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 480px) {
  .product-breadcrumb { font-size: 0.7rem; }
  .product-title-row { flex-wrap: wrap; }
  .product-features { gap: 0.65rem 0.45rem; }
  .product-feature { font-size: 0.7rem; }
  .product-overview-list { grid-template-columns: minmax(0, 1fr); }
  .product-applications { grid-template-columns: minmax(0, 1fr); }
  .product-zoom-controls { left: 1rem; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .product-zoom-image { transition: none; }
}
</style>

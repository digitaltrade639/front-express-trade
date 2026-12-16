<script setup lang="ts">
import { getProductBySlug } from '~/services/api'

const route = useRoute()
const { data: product } = await useAsyncData(
  `product-${route.params.slug}`,
  () => getProductBySlug(route.params.slug as string)
)
if (!product.value) throw createError({ statusCode: 404, statusMessage: 'Product not found' })


// The page is the product's catalogue: the first document, rendered as a PDF (pages load lazily on scroll).
// Gate: the detail page is only visible after the one-time enquiry. Opened directly (link, refresh, new tab)
// without it, the enquiry popup shows over a hidden page; closing the popup sends the visitor back to the list.
const { target: enquiryTarget, hasEnquired } = useProductEnquiry()
const locked = ref(false)
onMounted(() => {
  if (hasEnquired() || !product.value) return
  locked.value = true
  enquiryTarget.value = product.value
})
watch(enquiryTarget, (t) => {
  if (!locked.value || t) return
  if (hasEnquired()) locked.value = false
  else navigateTo(sitePath('/products'))
})
onBeforeUnmount(() => { if (locked.value && enquiryTarget.value) enquiryTarget.value = null })

const hasImage = computed(() => !!product.value?.image && !product.value.image.includes('placeholder'))
const doc = computed(() => product.value?.documents[0])
const overviewHtml = computed(() => sanitizeHtml(product.value?.overview ?? ''))

// Product video: shown as a full-screen player (same overlay style as the image viewer) when the product has a YouTube link.
const videoId = computed(() => youtubeId(product.value?.youtubeUrl))
const videoOpen = ref(false)

// Image viewer: click the thumbnail to open it full screen; zoom with the buttons, wheel or a click, drag to pan.
const viewerOpen = ref(false)
const zoom = ref(1)
const pan = reactive({ x: 0, y: 0 })
let drag: { x: number, y: number, moved: boolean } | null = null

function openViewer() { zoom.value = 1; pan.x = pan.y = 0; viewerOpen.value = true }
function closeViewer() { viewerOpen.value = false }
function closeVideo() { videoOpen.value = false }
function setZoom(z: number) {
  zoom.value = Math.min(5, Math.max(1, Math.round(z * 100) / 100))
  if (zoom.value === 1) pan.x = pan.y = 0
}
function onWheel(e: WheelEvent) { setZoom(zoom.value + (e.deltaY < 0 ? 0.25 : -0.25)) }
function onDown(e: PointerEvent) {
  drag = { x: e.clientX - pan.x, y: e.clientY - pan.y, moved: false }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onMove(e: PointerEvent) {
  if (!drag || zoom.value === 1) return
  drag.moved = true
  pan.x = e.clientX - drag.x
  pan.y = e.clientY - drag.y
}
function onUp() {
  if (drag && !drag.moved) setZoom(zoom.value === 1 ? 2.5 : 1)
  drag = null
}
function onKey(e: KeyboardEvent) {
  if (videoOpen.value && e.key === 'Escape') return closeVideo()
  if (!viewerOpen.value) return
  if (e.key === 'Escape') closeViewer()
  else if (e.key === '+' || e.key === '=') setZoom(zoom.value + 0.5)
  else if (e.key === '-') setZoom(zoom.value - 0.5)
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  if (product.value) trackEvent('product_view', { item_id: product.value.slug, item_name: product.value.name, item_category: product.value.category })
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch([viewerOpen, videoOpen], ([a, b]) => { document.body.style.overflow = a || b ? 'hidden' : '' })
onBeforeUnmount(() => { document.body.style.overflow = '' })

const downloading = ref(false)
// Save the catalogue as a PDF file (falls back to opening it if the browser blocks the cross-origin fetch).
async function downloadPdf() {
  const url = doc.value?.url
  if (!url || downloading.value) return
  downloading.value = true
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('download failed')
    const href = URL.createObjectURL(await res.blob())
    const a = document.createElement('a')
    a.href = href
    a.download = `${product.value!.slug}.pdf`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(href), 1000)
  } catch {
    window.open(url, '_blank', 'noopener')
  } finally {
    downloading.value = false
  }
}

useSeoMeta({
  title: product.value.brand ? `${product.value.name} by ${product.value.brand}` : product.value.name,
  description: product.value.description || htmlToText(product.value.overview).slice(0, 155),
  ogTitle: product.value.name,
  ogDescription: product.value.description || htmlToText(product.value.overview).slice(0, 155),
  ogImage: hasImage.value ? product.value.image : undefined,
  twitterCard: 'summary_large_image'
})

useSchemaOrg([
  defineProduct({
    name: product.value.name,
    description: product.value.description || htmlToText(product.value.overview).slice(0, 300),
    image: hasImage.value ? product.value.image : undefined,
    brand: product.value.brand ? { '@type': 'Brand', name: product.value.brand } : undefined,
    category: product.value.category
  })
])
</script>

<template>
  <div v-if="product" v-show="!locked" class="catalogue-view">
    <div class="catalogue-view__bar">
      <div class="catalogue-view__inner">
        <nav class="catalogue-view__crumbs" aria-label="Breadcrumb">
          <NuxtLink :to="sitePath('/')">Home</NuxtLink>
          <v-icon icon="mdi-chevron-right" aria-hidden="true" />
          <NuxtLink :to="sitePath(`/categories/${product.categorySlug || route.params.category}`)">{{ product.category }}</NuxtLink>
          <v-icon icon="mdi-chevron-right" aria-hidden="true" />
          <span>{{ product.name }}</span>
          
        </nav>
        <header class="catalogue-view__head">
          <button v-if="hasImage" type="button" class="catalogue-view__thumb-btn" aria-label="View image" @click="openViewer">
            <img :src="product.image" :alt="product.name" class="catalogue-view__thumb" width="120" height="120">
            <span class="catalogue-view__thumb-zoom" aria-hidden="true"><v-icon icon="mdi-magnify-plus-outline" /></span>
          </button>
          <div class="catalogue-view__info">
            <p v-if="product.brand" class="catalogue-view__brand">{{ product.brand }}</p>
            <h1>{{ product.name }}</h1>
            <p v-if="product.category || product.subcategory" class="catalogue-view__cats">
              <span v-if="product.category">{{ product.category }}</span>
              <v-icon v-if="product.category && product.subcategory" icon="mdi-chevron-right" aria-hidden="true" />
              <span v-if="product.subcategory">{{ product.subcategory }}</span>
            </p>
            <p v-if="product.description" class="catalogue-view__desc">{{ product.description }}</p>
          </div>
          <div v-if="doc?.url || videoId" class="catalogue-view__actions">
            <button v-if="videoId" type="button" class="catalogue-view__download catalogue-view__download--video" @click="videoOpen = true">
              <span class="catalogue-view__play" aria-hidden="true"><v-icon icon="mdi-play" /></span> Watch video
            </button>
            <button v-if="doc?.url" type="button" class="catalogue-view__download" :disabled="downloading" @click="downloadPdf">
              <v-icon :icon="downloading ? 'mdi-loading' : 'mdi-file-pdf-box'" :class="{ 'catalogue-view__spin': downloading }" />
              {{ downloading ? 'Preparing...' : 'Download as PDF' }}
            </button>
          </div>
        </header>
      </div>
    </div>
    <Teleport to="body">
      <Transition name="cv-fade">
        <div v-if="videoOpen && videoId" class="cv-viewer" role="dialog" aria-modal="true" :aria-label="`${product.name} video`" @click.self="closeVideo">
          <div class="cv-viewer__tools">
            <button type="button" aria-label="Close video" @click="closeVideo"><v-icon icon="mdi-close" /></button>
          </div>
          <div class="cv-viewer__stage cv-viewer__stage--video" @click.self="closeVideo">
            <div class="cv-viewer__player">
              <iframe :src="`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`" :title="`${product.name} video`" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
            </div>
          </div>
        </div>
      </Transition>
      <Transition name="cv-fade">
        <div v-if="viewerOpen" class="cv-viewer" role="dialog" aria-modal="true" :aria-label="product.name" @click.self="closeViewer">
          <div class="cv-viewer__tools">
            <button type="button" aria-label="Zoom out" :disabled="zoom <= 1" @click="setZoom(zoom - 0.5)"><v-icon icon="mdi-minus" /></button>
            <span>{{ Math.round(zoom * 100) }}%</span>
            <button type="button" aria-label="Zoom in" :disabled="zoom >= 5" @click="setZoom(zoom + 0.5)"><v-icon icon="mdi-plus" /></button>
            <button type="button" aria-label="Close" @click="closeViewer"><v-icon icon="mdi-close" /></button>
          </div>
          <div class="cv-viewer__stage" :class="{ 'is-zoomed': zoom > 1 }" @wheel.prevent="onWheel" @click.self="closeViewer">
            <img
              :src="product.image" :alt="product.name" draggable="false"
              :style="{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }"
              @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp"
            >
          </div>
        </div>
      </Transition>
    </Teleport>
    <div class="catalogue-view__inner catalogue-view__body">
      <PdfViewer v-if="doc?.url" :source="doc.url" :orientation="doc.orientation" />
      <div v-else class="catalogue-view__empty">
        <v-icon icon="mdi-file-document-outline" />
        <h2>Catalogue coming soon</h2>
        <div v-if="overviewHtml" class="catalogue-view__overview" v-html="overviewHtml"></div>
        <p v-else>The catalogue for this product has not been added yet.</p>
        <NuxtLink to="/contact" class="catalogue-view__download">Contact us</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.catalogue-view { background: #fff; min-height: 60vh; }
.catalogue-view__inner { width: min(1100px, calc(100% - 32px)); margin-inline: auto; }
.catalogue-view__bar { background: #fff; padding: 18px 0 20px; }
.catalogue-view__crumbs { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; font-size: 13px; color: #777; margin-bottom: 12px; }
.catalogue-view__crumbs a { color: #555; text-decoration: none; }
.catalogue-view__crumbs a:hover { color: var(--brand-red); }
.catalogue-view__head { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; padding: 8px 0 16px; }
.catalogue-view__thumb-btn { position: relative; flex: none; padding: 0; border: 0; background: none; border-radius: 16px; cursor: zoom-in; }
.catalogue-view__thumb-zoom { position: absolute; right: 6px; bottom: 6px; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,.92); color: #1f2124; box-shadow: 0 2px 8px rgba(0,0,0,.2); transition: transform .2s; }
.catalogue-view__thumb-btn:hover .catalogue-view__thumb-zoom { transform: scale(1.12); }
.catalogue-view__thumb { flex: none; width: 120px; height: 120px; object-fit: cover; border-radius: 16px; background: #f3f4f6; box-shadow: 0 6px 20px rgba(20,20,30,.1); }
.catalogue-view__info { flex: 1 1 280px; min-width: 0; }
.catalogue-view__brand { display: block; font-size: 12px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--brand-red); margin: 0 0 4px; }
.catalogue-view h1 { font-size: clamp(24px, 3.2vw, 34px); font-weight: 750; line-height: 1.15; color: #1f2124; margin: 0; }
.catalogue-view__cats { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; font-size: 18px; color: #777; margin: 6px 0 0; }
.catalogue-view__cats .v-icon { font-size: 20px; }
.catalogue-view__desc { color: #666; margin-top: 10px; max-width: 640px; line-height: 1.6; }
.catalogue-view__download { display: inline-flex; align-items: center; gap: 6px; padding: 8px 18px; border-radius: 10px; border: 0; cursor: pointer; background: var(--brand-red); color: #fff; font-weight: 600; font-size: 14px; text-decoration: none; box-shadow: 0 8px 18px rgba(var(--brand-red-rgb), .25); transition: transform .2s; }
.catalogue-view__download:hover { transform: translateY(-2px); }
.catalogue-view__actions { display: flex; flex-wrap: wrap; gap: 10px; }
.catalogue-view__actions .catalogue-view__download { min-height: 46px; padding: 6px 20px 6px 8px; border-radius: 999px; font-size: 14.5px; font-weight: 650; }
.catalogue-view__actions .catalogue-view__download:not(.catalogue-view__download--video) { padding-left: 18px; }
.catalogue-view__download--video { background: #fff; color: #1f2124; border: 1.5px solid #e3e5e8; box-shadow: 0 4px 14px rgba(20,20,30,.08); }
.catalogue-view__download--video:hover { border-color: var(--brand-red); box-shadow: 0 8px 20px rgba(var(--brand-red-rgb), .18); }
.catalogue-view__play { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--brand-red); color: #fff; box-shadow: 0 4px 10px rgba(var(--brand-red-rgb), .35); }
.catalogue-view__play .v-icon { font-size: 20px; }
.cv-viewer__stage--video { touch-action: auto; }
.cv-viewer__player { position: relative; width: min(1100px, 100%); aspect-ratio: 16 / 9; max-height: 100%; overflow: hidden; border-radius: 14px; background: #000; box-shadow: 0 30px 80px rgba(0,0,0,.5); }
.cv-viewer__player iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
/* .catalogue-view { background: #f6f6f8; } */
.catalogue-view__body { padding: 0 0 56px; }
.catalogue-view__body > :deep(.pdf-viewer) { border: 0; box-shadow: none; }
@media (max-width: 768px) {
  .catalogue-view__inner.catalogue-view__body { width: 100%; }
}
@media (max-width: 600px) {
  .catalogue-view__bar { padding: 14px 0 12px; }
  .catalogue-view__crumbs { font-size: 12px; margin-bottom: 8px; }
  .catalogue-view__head { flex-wrap: wrap; align-items: flex-start; gap: 14px; padding: 4px 0 12px; }
  .catalogue-view__thumb { width: 84px; height: 84px; border-radius: 14px; }
  .catalogue-view__info { flex: 1 1 0; }
  .catalogue-view h1 { font-size: 21px; }
  .catalogue-view__cats { font-size: 14px; margin-top: 4px; }
  .catalogue-view__desc { margin-top: 8px; font-size: 14px; }
  .catalogue-view__actions { flex: 1 0 100%; }
  .catalogue-view__actions { gap: 8px; }
  .catalogue-view__actions .catalogue-view__download { flex: 0 1 auto; min-width: 0; justify-content: center; gap: 6px; min-height: 38px; padding: 4px 14px 4px 5px; font-size: 13px; white-space: nowrap; }
  .catalogue-view__actions .catalogue-view__download:not(.catalogue-view__download--video) { padding-left: 14px; }
  .catalogue-view__actions .catalogue-view__download .v-icon { font-size: 18px; }
  .catalogue-view__play { width: 28px; height: 28px; }
  .catalogue-view__play .v-icon { font-size: 17px !important; }
  .catalogue-view__head > .catalogue-view__download { flex: 1 0 100%; justify-content: center; min-height: 46px; font-size: 15px; }
  .cv-viewer__stage--video { padding: 64px 0 24px; }
  .cv-viewer__player { border-radius: 0; }
  .catalogue-view__body { padding-bottom: 32px; }
}
.catalogue-view__spin { animation: cv-spin 1s linear infinite; }
@keyframes cv-spin { to { transform: rotate(360deg); } }
.catalogue-view__empty { text-align: center; background: #fff; border-radius: 16px; padding: 56px 24px; box-shadow: 0 10px 30px rgba(20,20,30,.08); display: grid; justify-items: center; gap: 10px; }
.catalogue-view__empty .v-icon { font-size: 48px; color: var(--brand-red); }
.catalogue-view__overview { max-width: 640px; text-align: left; color: #444; line-height: 1.7; }
.cv-viewer { position: fixed; inset: 0; z-index: 3000; background: rgba(12,12,16,.92); display: flex; }
.cv-viewer__tools { position: absolute; top: 16px; right: 16px; z-index: 1; display: flex; align-items: center; gap: 6px; padding: 6px; border-radius: 999px; background: rgba(255,255,255,.12); backdrop-filter: blur(8px); color: #fff; font-size: 13px; font-weight: 600; }
.cv-viewer__tools span { min-width: 46px; text-align: center; }
.cv-viewer__tools button { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 50%; background: transparent; color: #fff; cursor: pointer; transition: background .2s; }
.cv-viewer__tools button:hover:not(:disabled) { background: rgba(255,255,255,.2); }
.cv-viewer__tools button:disabled { opacity: .35; cursor: default; }
.cv-viewer__stage { flex: 1; display: grid; place-items: center; overflow: hidden; padding: 64px 16px 24px; touch-action: none; }
.cv-viewer__stage img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 8px; cursor: zoom-in; user-select: none; transition: transform .15s ease-out; }
.cv-viewer__stage.is-zoomed img { cursor: grab; }
.cv-fade-enter-active, .cv-fade-leave-active { transition: opacity .2s; }
.cv-fade-enter-from, .cv-fade-leave-to { opacity: 0; }
</style>

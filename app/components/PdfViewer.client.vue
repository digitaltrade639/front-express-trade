<script setup lang="ts">
import type { ShallowRef } from 'vue'
import VuePdfEmbed, { usePdfDocument } from 'vue-pdf-embed'
import 'vue-pdf-embed/dist/styles/annotationLayer.css'
import 'vue-pdf-embed/dist/styles/textLayer.css'

const props = defineProps<{ source: string; orientation?: 'horizontal' | 'vertical' }>()

// Pages render lazily: a page is drawn only once it scrolls near the viewport.
const failed = ref(false)
// Check the file exists first, so a missing PDF shows a message instead of an unhandled pdf.js error.
const src = shallowRef<string | null>(null)
onMounted(async () => {
  try {
    const res = await fetch(props.source, { method: 'HEAD' })
    if (!res.ok) throw new Error(String(res.status))
    src.value = props.source
  } catch {
    failed.value = true
  }
})
const { doc } = usePdfDocument({
  source: src as ShallowRef<string>,
  onError: () => { failed.value = true }
})
// Backend `orientation`:
//  - vertical   -> shown exactly as uploaded.
//  - horizontal -> every page is turned 90 degrees to the right (clockwise).
// If it is missing, pages are shown as uploaded and only the layout width follows the first page's shape.
const firstPageWide = ref(false)
watch(doc, async (d) => {
  if (!d || props.orientation) return
  try {
    const v = (await d.getPage(1)).getViewport({ scale: 1 })
    firstPageWide.value = v.width > v.height
  } catch { /* keep the default */ }
})
const root = ref<HTMLElement | null>(null)

// Slides exported onto a larger page carry a blank margin that shows as a border and as a gap between slides.
// The first page (the cover) is measured once, and the same crop is applied to every page of a horizontal catalogue.
const crop = ref<{ left: string; top: string; width: string; ratio: number } | null>(null)
function measureCrop() {
  if (crop.value || props.orientation !== 'horizontal') return
  const canvas = root.value?.querySelector<HTMLCanvasElement>('[data-page="1"] canvas')
  if (!canvas?.width || !canvas.height) return
  try {
    const { width: w, height: h } = canvas
    const data = canvas.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data
    let x0 = w, x1 = -1, y0 = h, y1 = -1
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const i = (y * w + x) * 4
        if (data[i + 3] > 10 && (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245)) {
          if (x < x0) x0 = x
          if (x > x1) x1 = x
          if (y < y0) y0 = y
          if (y > y1) y1 = y
        }
      }
    }
    if (x1 < 0 || y1 < 0) return
    const pad = 0.002 // trim the anti-aliased fringe too
    const l = x0 / w + pad, r = 1 - (x1 + 2) / w + pad, t = y0 / h + pad, b = 1 - (y1 + 2) / h + pad
    if (l + r + t + b < 0.01) return // nothing worth cropping
    const sx = 1 - l - r, sy = 1 - t - b
    crop.value = { left: `${-(l / sx) * 100}%`, top: `${-(t / sy) * 100}%`, width: `${100 / sx}%`, ratio: (w * sx) / (h * sy) }
  } catch { /* leave the pages uncropped */ }
}
const cropStyle = computed(() => crop.value
  ? { '--crop-left': crop.value.left, '--crop-top': crop.value.top, '--crop-width': crop.value.width, '--crop-ratio': String(crop.value.ratio) }
  : {})
function onRendered(n: number) {
  if (n === 1) measureCrop()
  ready.value[n] = true
}

const layout = computed(() => props.orientation ?? (firstPageWide.value ? 'horizontal' : 'vertical'))
const rotation = computed(() => props.orientation === 'horizontal' ? 90 : 0)
const pageNums = computed(() => doc.value ? Array.from({ length: doc.value.numPages }, (_, i) => i + 1) : [])
const visible = ref<Record<number, boolean>>({})
const ready = ref<Record<number, boolean>>({})

let observer: IntersectionObserver | null = null
function observe(el: unknown) {
  if (!(el instanceof HTMLElement)) return
  observer ??= new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        visible.value[Number((e.target as HTMLElement).dataset.page)] = true
        observer?.unobserve(e.target)
      }
    }
  }, { rootMargin: '600px' })
  observer.observe(el)
}
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="pdf-viewer" :class="[`pdf-viewer--${layout}`, { 'pdf-viewer--cropped': crop }]" :style="cropStyle">
    <p v-if="failed" class="pdf-viewer__error">Could not load this content. Please try the download button.</p>
    <div v-else-if="!pageNums.length" class="pdf-viewer__skeleton" aria-hidden="true">
      <span /><span /><span class="short" />
    </div>
    <div v-for="n in pageNums" :key="n" :ref="observe" :data-page="n" class="pdf-viewer__page" :class="{ 'is-ready': ready[n] }">
      <div class="pdf-viewer__crop"><VuePdfEmbed v-if="visible[n]" :source="doc" :page="n" :rotation="rotation" @rendered="onRendered(n)" /></div>
    </div>
  </div>
</template>

<style scoped>
/* Pages sit edge to edge on a white surface, with no frame, so the catalogue reads as part of the site. */
.pdf-viewer { display: flex; flex-direction: column; align-items: stretch; background: #fff; overflow: hidden; }
.pdf-viewer__page { width: 100%; min-height: 320px; aspect-ratio: 3 / 4; background: #fff; opacity: 0; transform: translateY(12px); transition: opacity .5s ease, transform .5s ease; }
.pdf-viewer__page.is-ready { opacity: 1; transform: none; min-height: 0; aspect-ratio: auto; }
/* Horizontal (landscape): pages use the full width. Vertical (portrait): a centred reading column, so pages are not oversized on wide screens. */
.pdf-viewer--horizontal .pdf-viewer__page { aspect-ratio: 4 / 3; }
.pdf-viewer--horizontal .pdf-viewer__page.is-ready { aspect-ratio: auto; }
.pdf-viewer--vertical .pdf-viewer__page { width: min(100%, 860px); margin-inline: auto; }
.pdf-viewer--vertical { align-items: center; }
.pdf-viewer__page :deep(canvas) { display: block; width: 100% !important; height: auto !important; }
.pdf-viewer__skeleton { display: grid; gap: 14px; padding: 32px; }
.pdf-viewer__skeleton span { height: 18px; border-radius: 8px; background: linear-gradient(90deg, #f1f1f3 25%, #e6e6ea 50%, #f1f1f3 75%); background-size: 200% 100%; animation: pdf-shimmer 1.4s infinite linear; }
.pdf-viewer__skeleton .short { width: 60%; }
.pdf-viewer__error { color: #b00020; padding: 24px; text-align: center; }
@keyframes pdf-shimmer { to { background-position: -200% 0; } }
/* Cropped (blank margin removed): the page box takes the cropped ratio and the canvas is shifted/scaled inside it. */
.pdf-viewer--cropped .pdf-viewer__page.is-ready { position: relative; overflow: hidden; aspect-ratio: var(--crop-ratio); }
.pdf-viewer--cropped .pdf-viewer__page.is-ready .pdf-viewer__crop { position: absolute; left: var(--crop-left); top: var(--crop-top); width: var(--crop-width); }
</style>

<script setup lang="ts">
import type { ShallowRef } from 'vue'
import VuePdfEmbed, { usePdfDocument } from 'vue-pdf-embed'
import 'vue-pdf-embed/dist/styles/annotationLayer.css'
import 'vue-pdf-embed/dist/styles/textLayer.css'

const props = defineProps<{ source: string }>()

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
  <div class="pdf-viewer">
    <p v-if="failed" class="pdf-viewer__error">Could not load this content. Please try the download button.</p>
    <div v-else-if="!pageNums.length" class="pdf-viewer__skeleton" aria-hidden="true">
      <span /><span /><span class="short" />
    </div>
    <div v-for="n in pageNums" :key="n" :ref="observe" :data-page="n" class="pdf-viewer__page" :class="{ 'is-ready': ready[n] }">
      <VuePdfEmbed v-if="visible[n]" :source="doc" :page="n" @rendered="ready[n] = true" />
    </div>
  </div>
</template>

<style scoped>
/* Pages sit edge to edge on a white surface, with no frame, so the catalogue reads as part of the site. */
.pdf-viewer { display: flex; flex-direction: column; align-items: stretch; background: #fff; overflow: hidden; }
.pdf-viewer__page { width: 100%; min-height: 320px; background: #fff; opacity: 0; transform: translateY(12px); transition: opacity .5s ease, transform .5s ease; }
.pdf-viewer__page.is-ready { opacity: 1; transform: none; min-height: 0; }
.pdf-viewer__page :deep(canvas) { display: block; width: 100% !important; height: auto !important; }
.pdf-viewer__skeleton { display: grid; gap: 14px; padding: 32px; }
.pdf-viewer__skeleton span { height: 18px; border-radius: 8px; background: linear-gradient(90deg, #f1f1f3 25%, #e6e6ea 50%, #f1f1f3 75%); background-size: 200% 100%; animation: pdf-shimmer 1.4s infinite linear; }
.pdf-viewer__skeleton .short { width: 60%; }
.pdf-viewer__error { color: #b00020; padding: 24px; text-align: center; }
@keyframes pdf-shimmer { to { background-position: -200% 0; } }
</style>

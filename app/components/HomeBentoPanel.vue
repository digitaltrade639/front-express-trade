<script setup lang="ts">
export interface BentoItem { id: string; name: string; to: string; image?: string; logo?: string }
const props = defineProps<{ kicker: string; title: string; linkText: string; linkTo: string; items: BentoItem[] }>()

// Carousel: items are shown three at a time (one wide tile + two small); slide through the pages.
const pages = computed(() => {
  const out: BentoItem[][] = []
  for (let i = 0; i < props.items.length; i += 3) out.push(props.items.slice(i, i + 3))
  return out
})
const track = ref<HTMLElement | null>(null)
const active = ref(0)
const paused = ref(false)

function go(i: number) {
  const el = track.value
  if (!el) return
  const n = pages.value.length
  const to = (i + n) % n
  el.scrollTo({ left: to * el.clientWidth, behavior: 'smooth' })
}
function onScroll() {
  const el = track.value
  if (el && el.clientWidth) active.value = Math.round(el.scrollLeft / el.clientWidth)
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => { if (!paused.value && pages.value.length > 1 && !document.hidden) go(active.value + 1) }, 5000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="bento" @mouseenter="paused = true" @mouseleave="paused = false" @focusin="paused = true" @focusout="paused = false">
    <div class="bento__head">
      <div>
        <p class="home-kicker">{{ kicker }}</p>
        <h2>{{ title }}</h2>
      </div>
      <NuxtLink :to="linkTo" class="home-text-link">{{ linkText }} <v-icon icon="mdi-arrow-right" /></NuxtLink>
    </div>

    <div ref="track" class="bento__track" @scroll.passive="onScroll">
      <div v-for="(page, pi) in pages" :key="pi" class="bento__grid" :aria-hidden="pi !== active">
        <NuxtLink v-for="(item, i) in page" :key="item.id" :to="item.to" :tabindex="pi === active ? 0 : -1" class="bento__tile" :class="[{ 'bento__tile--wide': i === 0, 'has-image': item.image }]">
          <img v-if="item.image" :src="item.image" :alt="item.name" class="bento__img" loading="lazy">
          <span v-if="item.logo" class="bento__logo"><img :src="item.logo" :alt="item.name" loading="lazy"></span>
          <span class="bento__foot">
            <span class="bento__name">{{ item.name }}</span>
            <span class="bento__arrow" aria-hidden="true"><v-icon icon="mdi-arrow-right" /></span>
          </span>
        </NuxtLink>
      </div>
    </div>

    <div v-if="pages.length > 1" class="bento__nav">
      <button type="button" class="bento__btn" aria-label="Previous" @click="go(active - 1)"><v-icon icon="mdi-chevron-left" /></button>
      <div class="bento__dots">
        <button v-for="(_, i) in pages" :key="i" type="button" :class="{ 'is-active': i === active }" :aria-label="`Go to slide ${i + 1}`" @click="go(i)"></button>
      </div>
      <button type="button" class="bento__btn" aria-label="Next" @click="go(active + 1)"><v-icon icon="mdi-chevron-right" /></button>
    </div>
  </div>
</template>

<style scoped>
.bento { display: flex; flex-direction: column; padding: 22px; border: 1px solid #efe9e1; border-radius: 22px; background: #fbf8f4; box-shadow: 0 6px 24px rgba(34, 33, 31, .05); }
.bento__head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.bento__head h2 { margin: 2px 0 0; color: #1f2124; font-size: clamp(20px, 2.1vw, 27px); font-weight: 800; letter-spacing: -.015em; line-height: 1.15; }
.bento__head .home-kicker { margin: 0; }
.bento__head .home-text-link { flex: none; white-space: nowrap; }
.bento .bento__head .home-kicker { color: #8a8f95; }
.bento .bento__head .home-kicker::before { background: #c9cdd1; }
.bento__track { display: flex; flex: 1; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.bento__track::-webkit-scrollbar { display: none; }
.bento__grid { flex: 0 0 100%; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1.2fr 1fr; gap: 12px; min-height: 420px; scroll-snap-align: start; }
.bento__nav { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 14px; }
.bento__btn { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid #e3ddd4; border-radius: 50%; background: #fff; color: #4b5563; cursor: pointer; transition: background .2s, color .2s, border-color .2s; }
.bento__btn:hover { border-color: var(--brand-red); background: var(--brand-red); color: #fff; }
.bento__dots { display: flex; align-items: center; gap: 6px; }
.bento__dots button { width: 7px; height: 7px; padding: 0; border: 0; border-radius: 999px; background: #d3cdc4; cursor: pointer; transition: width .25s, background .25s; }
.bento__dots button.is-active { width: 22px; background: var(--brand-red); }
.bento__tile { position: relative; display: flex; align-items: flex-end; min-height: 150px; overflow: hidden; border-radius: 16px; background: linear-gradient(145deg, #f7f2ea, #e9e1d5); color: #1f2124; text-decoration: none; isolation: isolate; transition: transform .3s, box-shadow .3s; }
.bento__tile--wide { grid-column: 1 / -1; }
.bento__tile--wide:only-child { grid-row: 1 / -1; }
.bento__tile:hover, .bento__tile:focus-visible { transform: translateY(-3px); box-shadow: 0 16px 34px rgba(34, 33, 31, .16); outline: 0; }
.bento__img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; transition: transform .6s; }
.bento__tile:hover .bento__img { transform: scale(1.06); }
.bento__tile.has-image::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, rgba(0, 0, 0, .62) 0%, rgba(0, 0, 0, .12) 55%, transparent 100%); }
.bento__logo { position: absolute; top: 12px; left: 12px; display: grid; place-items: center; max-width: 55%; height: 44px; padding: 6px 12px; border-radius: 10px; background: rgba(255, 255, 255, .94); box-shadow: 0 4px 14px rgba(0, 0, 0, .12); }
.bento__tile--wide .bento__logo { height: 54px; }
.bento__logo img { max-width: 100%; max-height: 100%; object-fit: contain; }
.bento__foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; padding: 14px 16px; }
.bento__name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 17px; font-weight: 750; letter-spacing: -.01em; }
.bento__tile--wide .bento__name { font-size: 22px; }
.bento__tile.has-image .bento__name { color: #fff; text-shadow: 0 2px 10px rgba(0, 0, 0, .35); }
.bento__arrow { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: #fff; color: var(--brand-red); box-shadow: 0 4px 12px rgba(0, 0, 0, .15); transition: background .25s, color .25s, transform .25s; }
.bento__tile:hover .bento__arrow { background: var(--brand-red); color: #fff; transform: translateX(3px); }
@media (max-width: 600px) {
  .bento { padding: 14px; border-radius: 18px; }
  .bento__head { margin-bottom: 12px; }
  .bento__grid { grid-template-rows: 150px 120px; gap: 8px; min-height: 0; }
  .bento__nav { margin-top: 10px; }
  .bento__tile--wide .bento__name { font-size: 18px; }
  .bento__name { font-size: 14px; }
  .bento__foot { padding: 10px 12px; }
  .bento__arrow { width: 28px; height: 28px; }
  .bento__logo { top: 8px; left: 8px; height: 34px; padding: 4px 8px; }
  .bento__tile--wide .bento__logo { height: 40px; }
}
@media (prefers-reduced-motion: reduce) { .bento__tile, .bento__img, .bento__arrow, .bento__dots button { transition: none; } .bento__track { scroll-behavior: auto; } }
</style>

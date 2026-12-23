<script setup lang="ts">
import type { HeroSlide } from '~/types'

const props = defineProps<{ slides: HeroSlide[] }>()
const enabled = computed(() => props.slides.filter(slide => slide.enabled))
const index = ref(0)
// 'next' slides in from the right, 'prev' from the left.
const direction = ref<'next' | 'prev'>('next')
const AUTOPLAY_MS = 8000
let timer: ReturnType<typeof setTimeout> | undefined

const stop = () => {
  if (timer) clearTimeout(timer)
  timer = undefined
}
// Single-shot timer, re-armed after every slide change, so each slide shows for exactly 8s.
const start = () => {
  stop()
  if (enabled.value.length < 2) return
  timer = setTimeout(() => { next() }, AUTOPLAY_MS)
}
const next = () => { direction.value = 'next'; index.value = (index.value + 1) % enabled.value.length; start() }
const previous = () => { direction.value = 'prev'; index.value = (index.value - 1 + enabled.value.length) % enabled.value.length; start() }
const goTo = (i: number) => { if (i === index.value) return; direction.value = i > index.value ? 'next' : 'prev'; index.value = i; start() }
// Only pause for keyboard focus, not after a mouse click on an arrow/dot.
const onFocusIn = (e: FocusEvent) => { if ((e.target as HTMLElement).matches(':focus-visible')) stop() }

// Swipe left/right on touch screens to change the slide (vertical scrolling still works).
let touchX = 0
let touchY = 0
let touching = false
const onTouchStart = (e: TouchEvent) => {
  const t = e.touches[0]
  if (!t || enabled.value.length < 2) return
  touchX = t.clientX
  touchY = t.clientY
  touching = true
  stop()
}
const onTouchEnd = (e: TouchEvent) => {
  if (!touching) return
  touching = false
  const t = e.changedTouches[0]
  if (t) {
    const dx = t.clientX - touchX
    const dy = t.clientY - touchY
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? next() : previous()
  }
  start()
}
const onTouchCancel = () => { touching = false; start() }
onMounted(start)
watch(() => enabled.value.length, () => { if (index.value >= enabled.value.length) index.value = 0; start() })
onBeforeUnmount(stop)
const slide = computed(() => enabled.value[index.value])
</script>

<template>
  <section
    v-if="slide"
    class="home-hero"
    :class="`home-hero--${direction}`"
    aria-roledescription="carousel"
    aria-label="Featured content"
    @mouseenter="stop"
    @mouseleave="start"
    @focusin="onFocusIn"
    @focusout="start"
    @keydown.left.prevent="previous"
    @keydown.right.prevent="next"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
    @touchcancel.passive="onTouchCancel"
  >
    <Transition name="hero-slide">
    <div :key="slide.id" class="home-hero__slide">
    <picture>
      <source v-if="slide.imageMobile" media="(max-width: 767px)" :srcset="slide.imageMobile">
      <img
        :src="slide.image"
        :alt="slide.alt"
        :loading="index === 0 ? 'eager' : 'lazy'"
        :fetchpriority="index === 0 ? 'high' : 'auto'"
        class="home-hero__image"
        :style="{ '--hero-mobile-position': slide.mobileImagePosition || 'right center' }"
      >
    </picture>
    <div class="home-hero__shade"></div>
    <div class="home-container home-hero__content">
      <p v-if="slide.eyebrow" class="home-hero__eyebrow">{{ slide.eyebrow }} <span>FOR A BRIGHTER TOMORROW</span></p>
      <h1>{{ slide.headline }} <span>{{ slide.highlightedText }}</span></h1>
      <p class="home-hero__copy">{{ slide.copy }}</p>
      <NuxtLink :to="slide.destination" class="home-button">{{ slide.ctaLabel }} <v-icon icon="mdi-arrow-right" /></NuxtLink>
    </div>
    </div>
    </Transition>
    <div class="home-hero__controls">
      <span class="home-hero__count">{{ String(index + 1).padStart(2, '0') }} / {{ String(enabled.length).padStart(2, '0') }}</span>
      <div class="home-hero__dots">
        <button
          v-for="(item, itemIndex) in enabled"
          :key="item.id"
          type="button"
          :class="{ 'is-active': itemIndex === index }"
          :aria-label="`Go to slide ${itemIndex + 1}`"
          @click="goTo(itemIndex)"
        />
      </div>
      <button class="home-hero__arrow" type="button" aria-label="Previous slide" @click="previous"><v-icon icon="mdi-chevron-left" /></button>
      <button class="home-hero__arrow home-hero__arrow--next" type="button" aria-label="Next slide" @click="next"><v-icon icon="mdi-chevron-right" /></button>
    </div>
  </section>
</template>

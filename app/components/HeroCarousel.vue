<script setup lang="ts">
import type { HeroSlide } from '~/types'

const props = defineProps<{ slides: HeroSlide[] }>()
const enabled = computed(() => props.slides.filter(slide => slide.enabled))
const index = ref(0)
const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
let timer: ReturnType<typeof setInterval> | undefined

const stop = () => {
  if (timer) clearInterval(timer)
  timer = undefined
}
const start = () => {
  stop()
  if (reduceMotion.value || enabled.value.length < 2) return
  timer = setInterval(() => index.value = (index.value + 1) % enabled.value.length, 6000)
}
const next = () => { index.value = (index.value + 1) % enabled.value.length }
const previous = () => { index.value = (index.value - 1 + enabled.value.length) % enabled.value.length }
onMounted(start)
onBeforeUnmount(stop)
const slide = computed(() => enabled.value[index.value])
</script>

<template>
  <section
    v-if="slide"
    class="home-hero"
    aria-roledescription="carousel"
    aria-label="Featured content"
    @mouseenter="stop"
    @mouseleave="start"
    @focusin="stop"
    @focusout="start"
    @keydown.left.prevent="previous"
    @keydown.right.prevent="next"
  >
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
    <div class="home-hero__controls">
      <span class="home-hero__count">{{ String(index + 1).padStart(2, '0') }} / {{ String(enabled.length).padStart(2, '0') }}</span>
      <div class="home-hero__dots">
        <button
          v-for="(item, itemIndex) in enabled"
          :key="item.id"
          type="button"
          :class="{ 'is-active': itemIndex === index }"
          :aria-label="`Go to slide ${itemIndex + 1}`"
          @click="index = itemIndex"
        />
      </div>
      <button class="home-hero__arrow" type="button" aria-label="Previous slide" @click="previous"><v-icon icon="mdi-chevron-left" /></button>
      <button class="home-hero__arrow home-hero__arrow--next" type="button" aria-label="Next slide" @click="next"><v-icon icon="mdi-chevron-right" /></button>
    </div>
  </section>
</template>

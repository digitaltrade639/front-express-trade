<script setup lang="ts">
import greensLogoUrl from '~/assets/9greens.svg'
import ambianceLogoUrl from '~/assets/ambiance-logo-dark.svg'
import ambienceSymbolUrl from '~/assets/ambience-symbol.svg'
import electrizeLogoUrl from '~/assets/Electrize.svg'
import { getHeroSlides, getCategories, getBrands, getFeaturedProducts, getSiteSettings, getTestimonials } from '~/services/api'

const ambiance = inAmbiancePath()
const { data: slides } = await useAsyncData(`hero-slides-${ambiance}`, () => getHeroSlides(ambiance))
const { data: categories } = await useAsyncData(`home-categories-${ambiance}`, () => getCategories(ambiance))
const { data: brands } = await useAsyncData(`home-brands-${ambiance}`, () => getBrands(ambiance))
const { data: testimonials } = await useAsyncData('home-testimonials', getTestimonials)
const { data: settings } = await useAsyncData('site-settings', getSiteSettings)
const { data: featured } = await useAsyncData(`featured-products-${ambiance}`, () => getFeaturedProducts(ambiance))

// If the backend points Ambiance at its own domain, /ambiance sends visitors there.
if (ambiance && /^https?:\/\//i.test(settings.value?.ambianceUrl ?? '')) await navigateTo(settings.value!.ambianceUrl, { external: true })

useSeoMeta(ambiance
  ? {
      title: 'Decorative Lighting',
      description: 'Explore decorative lighting for residential, commercial and hospitality spaces from Ambience.',
      ogTitle: 'Ambience',
      ogDescription: 'Premium lighting for beautiful spaces.',
      ogType: 'website'
    }
  : {
      title: 'Modern Electrical and Lighting Solutions',
      description: 'Explore lighting, ceiling fans, home automation and electrical products from Express Tradecom.',
      ogTitle: 'Express Tradecom',
      ogDescription: 'Modern, reliable electrical and lighting solutions.',
      ogType: 'website'
    })

const verticals = computed(() => [
  { name: '9Greens', image: greensLogoUrl, tone: 'light', tagline: 'Sustainable solutions for a greener future.', available: true, to: 'https://9greens.in/', cta: 'Explore 9Greens', icon: 'mdi-leaf' },
  { name: 'Ambience', image: ambianceLogoUrl, tone: 'light', tagline: 'Premium lighting for beautiful spaces.', available: true, to: settings.value?.ambianceUrl || '/ambiance', cta: 'Explore Ambience', icon: 'mdi-lightbulb-outline', iconImage: ambienceSymbolUrl },
  { name: 'Electrize', image: electrizeLogoUrl, tone: 'light', tagline: 'Reliable electrical solutions for every need.', available: false, icon: 'mdi-lightning-bolt-outline' }
])

const tRail = ref<HTMLElement | null>(null)
const scrollTestimonials = (dir: number) => tRail.value?.scrollBy({ left: dir * tRail.value.clientWidth, behavior: 'smooth' })

// Mobile: which testimonial is in view (for the dots under the slider).
const tActive = ref(0)
function onTestimonialScroll() {
  const el = tRail.value
  const first = el?.firstElementChild as HTMLElement | null
  if (!el || !first) return
  tActive.value = Math.round(el.scrollLeft / (first.offsetWidth + 12))
}
const goToTestimonial = (i: number) => {
  const el = tRail.value
  const first = el?.firstElementChild as HTMLElement | null
  if (el && first) el.scrollTo({ left: i * (first.offsetWidth + 12), behavior: 'smooth' })
}

const rail = ref<HTMLElement | null>(null)
const scrollRail = (dir: number) => rail.value?.scrollBy({ left: dir * Math.max(240, rail.value.clientWidth * 0.8), behavior: 'smooth' })

const brandRail = ref<HTMLElement | null>(null)
const scrollBrands = (dir: number) => brandRail.value?.scrollBy({ left: dir * Math.max(240, brandRail.value.clientWidth * 0.8), behavior: 'smooth' })

// Scroll reveal: headings, rails and grids fade up as they come into view (skipped when the visitor prefers reduced motion).
let revealObserver: IntersectionObserver | undefined
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
  revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('in')
      revealObserver?.unobserve(entry.target)
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
  document.querySelectorAll('.home-page .home-section__heading, .home-page .home-category-rail, .home-page .home-product-grid, .home-page .home-vertical-grid, .home-page .home-testimonial-dots, .home-page .home-bottom > *').forEach((el) => {
    el.classList.add('reveal')
    revealObserver!.observe(el)
  })
})
onBeforeUnmount(() => revealObserver?.disconnect())

// A small scroll between two "screens" jumps to the whole next one (or back to the previous), so nothing is left half on screen.
const categoriesSection = ref<HTMLElement | null>(null)
let lastY = 0
let snapping = false
let snapTimer: ReturnType<typeof setTimeout> | undefined
function snapTo(top: number) {
  snapping = true
  window.scrollTo({ top, behavior: 'smooth' })
  clearTimeout(snapTimer)
  snapTimer = setTimeout(() => { snapping = false; lastY = window.scrollY }, 900)
}
function onPageScroll() {
  const y = window.scrollY
  const dy = y - lastY
  lastY = y
  if (snapping || !dy || y <= 0) return
  const headerH = (document.querySelector('.site-header') as HTMLElement | null)?.offsetHeight ?? 70
  // Phones scroll normally. Larger screens: hero, then categories + brands, then Our Brands + featured products.
  if (matchMedia('(max-width: 760px)').matches) return
  const els = [categoriesSection.value, document.querySelector<HTMLElement>('.home-page .home-section--verticals, .home-page .home-section--products')]
  const points = [0, ...els.filter((el): el is HTMLElement => !!el).map(el => el.getBoundingClientRect().top + y - headerH)]
    .filter((p, i, a) => i === 0 || p > a[i - 1]! + 2)
  const visible = window.innerHeight - headerH
  for (let i = 0; i < points.length - 1; i++) {
    // A section taller than the screen scrolls freely; snapping only starts once its bottom is in view.
    const lo = points[i]! + Math.max(0, points[i + 1]! - points[i]! - visible)
    if (y > lo + 2 && y < points[i + 1]! - 2) return snapTo(dy > 0 ? points[i + 1]! : lo)
  }
}
onMounted(() => {
  lastY = window.scrollY
  window.addEventListener('scroll', onPageScroll, { passive: true })
})
onBeforeUnmount(() => { window.removeEventListener('scroll', onPageScroll); clearTimeout(snapTimer) })

const clientMarks = ['TATA', 'Reliance', 'DLF', 'Godrej', 'L&T', 'adani']
</script>

<template>
  <div class="home-page">
    <HeroCarousel v-if="slides?.length" :slides="slides" />

    <section ref="categoriesSection" class="home-section home-section--categories">
      <div class="home-container">
        <div class="home-section__heading">
          <div>
            <p class="home-kicker">Browse our range</p>
            <h2>Explore Our Product Categories</h2>
          </div>
          <NuxtLink :to="sitePath('/categories')" class="home-text-link">View All Categories <v-icon icon="mdi-arrow-right" /></NuxtLink>
        </div>
        <div class="home-category-rail">
          <button type="button" class="home-category-rail__arrow home-category-rail__arrow--prev" aria-label="Scroll categories left" @click="scrollRail(-1)"><v-icon icon="mdi-chevron-left" /></button>
          <div ref="rail" class="home-category-rail__track">
            <CategoryCard v-for="category in categories" :key="category.id" :category="category" />
          </div>
          <button type="button" class="home-category-rail__arrow home-category-rail__arrow--next" aria-label="Scroll categories right" @click="scrollRail(1)"><v-icon icon="mdi-chevron-right" /></button>
        </div>
      </div>
    </section>

    <section v-if="brands?.length" class="home-section home-section--brands">
      <div class="home-container">
        <div class="home-section__heading">
          <div>
            <p class="home-kicker">Trusted names</p>
            <h2>Shop by Brand</h2>
          </div>
          <NuxtLink :to="sitePath('/brands')" class="home-text-link">View All Brands <v-icon icon="mdi-arrow-right" /></NuxtLink>
        </div>
        <div class="home-category-rail home-brand-rail">
          <button type="button" class="home-category-rail__arrow home-category-rail__arrow--prev" aria-label="Scroll brands left" @click="scrollBrands(-1)"><v-icon icon="mdi-chevron-left" /></button>
          <div ref="brandRail" class="home-brand-grid">
            <BrandCard v-for="brand in brands" :key="brand.id" :brand="brand" />
          </div>
          <button type="button" class="home-category-rail__arrow home-category-rail__arrow--next" aria-label="Scroll brands right" @click="scrollBrands(1)"><v-icon icon="mdi-chevron-right" /></button>
        </div>
      </div>
    </section>

    <section v-if="!ambiance" class="home-section home-section--verticals">
      <div class="home-container">
        <div class="home-section__heading">
          <div>
            <p class="home-kicker">Express Tradecom</p>
            <h2>Our Brands</h2>
          </div>
        </div>
        <div class="home-vertical-grid">
          <article v-for="vertical in verticals" :key="vertical.name" class="home-vertical">
            <div class="home-vertical__panel" :class="`home-vertical__panel--${vertical.tone}`"><img :src="vertical.image" :alt="`${vertical.name} logo`" loading="lazy"></div>
            <div class="home-vertical__content">
              <span class="home-vertical__icon"><img v-if="vertical.iconImage" class="home-vertical__symbol" :src="vertical.iconImage" alt=""><v-icon v-else :icon="vertical.icon" /></span>
              <div>
                <h3>{{ vertical.name }}</h3>
                <p>{{ vertical.tagline }}</p>
                <ExternalLink v-if="vertical.available" :to="vertical.to!" class="home-vertical__link">{{ vertical.cta }} <v-icon icon="mdi-arrow-right" /></ExternalLink>
                <span v-else class="home-vertical__coming"><v-icon icon="mdi-clock-outline" /> Coming soon</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="home-section home-section--products">
      <div class="home-container">
        <div class="home-section__heading">
          <div>
            <p class="home-kicker">Explore the catalogue</p>
            <h2>Featured Products</h2>
          </div>
          <NuxtLink :to="sitePath('/products')" class="home-text-link">View All Products <v-icon icon="mdi-arrow-right" /></NuxtLink>
        </div>
        <div class="home-product-grid">
          <ProductCard v-for="product in featured" :key="product.id" :product="product" />
        </div>
      </div>
    </section>

    <section v-if="testimonials?.length" id="testimonials" class="home-section home-section--testimonials">
      <div class="home-container">
        <div class="home-section__heading">
          <div>
            <p class="home-kicker">Testimonials</p>
            <h2>What Our Customers Say</h2>
          </div>
        </div>
        <div class="home-category-rail">
          <button type="button" class="home-category-rail__arrow home-category-rail__arrow--prev" aria-label="Previous testimonials" @click="scrollTestimonials(-1)"><v-icon icon="mdi-chevron-left" /></button>
          <div ref="tRail" class="home-testimonial-track" @scroll.passive="onTestimonialScroll">
            <TestimonialCard v-for="t in testimonials" :key="t.id" :testimonial="t" />
          </div>
          <button type="button" class="home-category-rail__arrow home-category-rail__arrow--next" aria-label="Next testimonials" @click="scrollTestimonials(1)"><v-icon icon="mdi-chevron-right" /></button>
        </div>
        <div v-if="testimonials.length > 1" class="home-testimonial-dots" aria-hidden="true">
          <button v-for="(t, i) in testimonials" :key="t.id" type="button" tabindex="-1" :class="{ 'is-active': i === tActive }" @click="goToTestimonial(i)" />
        </div>
      </div>
    </section>

    <section class="home-bottom">
      <div class="home-clients">
        <div class="home-clients__inner">
          <p>Trusted by Leading Clients</p>
          <div class="home-client-marks" aria-label="Client logos pending approval">
            <span v-for="client in clientMarks" :key="client">{{ client }}</span>
          </div>
        </div>
      </div>
      <div class="home-branches">
        <div>
          <p class="home-kicker">Our Branches</p>
          <h2>Multiple locations across India for better service and support.</h2>
          <NuxtLink to="/contact" class="home-button home-button--light">View Branch Locations <v-icon icon="mdi-arrow-right" /></NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Desktop: "Browse our range" and "Shop by Brand" are tightened so both fit on one screen after the snap. */
@media (min-width: 761px) {
  .home-section--categories { padding-top: 14px; padding-bottom: 8px; }
  .home-section--brands { padding-top: 8px; }
  .home-section--verticals { padding-top: 14px; padding-bottom: 8px; }
  .home-section--products { padding-top: 8px; }
  .home-section--verticals :deep(.home-section__heading),
  .home-section--products :deep(.home-section__heading) { margin-bottom: 10px; }
  .home-section--categories :deep(.home-section__heading),
  .home-section--brands :deep(.home-section__heading) { margin-bottom: 10px; }
}
.home-vertical__symbol { width: 70%; height: 70%; object-fit: contain; }
.home-brand-grid { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: none; padding: 2px; }
.home-brand-grid::-webkit-scrollbar { display: none; }
/* Desktop: one scrolling row, 5 brands per view (arrows or swipe). */
.home-brand-grid > * { flex: 0 0 calc((100% - 64px) / 5); scroll-snap-align: start; }
@media (max-width: 1050px) { .home-brand-grid > * { flex-basis: calc((100% - 32px) / 3); } }
/* Phones: back to the 2-column grid. */
@media (max-width: 760px) { .home-brand-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; overflow: visible; padding: 0; } .home-brand-grid > * { flex: none; } }
.home-section--testimonials { scroll-margin-top: 90px; padding-bottom: clamp(36px, 5vw, 64px); }
/* 3 cards per view; arrows (or swipe) move one view at a time. */
.home-testimonial-track { display: flex; align-items: stretch; gap: 18px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding: 4px 2px 10px; }
.home-testimonial-track::-webkit-scrollbar { display: none; }
.home-testimonial-track > * { flex: 0 0 calc((100% - 36px) / 3); scroll-snap-align: start; }
@media (max-width: 1000px) { .home-testimonial-track > * { flex-basis: calc((100% - 18px) / 2); } }
@media (max-width: 640px) { .home-testimonial-track > * { flex-basis: 86%; } }
.home-testimonial-dots { display: none; }
@media (max-width: 600px) {
  .home-testimonial-track { gap: 12px; padding: 4px 0 8px; }
  .home-testimonial-track :deep(.testimonial) { padding: 1.1rem 1.1rem 1rem; border-radius: 16px; }
  .home-testimonial-track :deep(.testimonial__quote) { font-size: 2rem; margin-bottom: 0.2rem; }
  .home-testimonial-track :deep(.testimonial blockquote) { margin-bottom: 1rem; font-size: 0.9rem; line-height: 1.6; }
  .home-testimonial-track :deep(.testimonial figcaption) { padding-top: 0.8rem; }
  .home-testimonial-track :deep(.testimonial figcaption strong) { font-size: 0.9rem; }
  .home-testimonial-track :deep(.testimonial figcaption small) { font-size: 0.75rem; }
  .home-testimonial-dots { display: flex; justify-content: center; gap: 6px; margin-top: 10px; }
  .home-testimonial-dots button { width: 7px; height: 7px; padding: 0; border: 0; border-radius: 999px; background: #d8d3cc; transition: width 0.2s, background 0.2s; }
  .home-testimonial-dots button.is-active { width: 20px; background: var(--brand-red); }
}
</style>

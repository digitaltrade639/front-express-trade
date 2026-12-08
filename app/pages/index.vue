<script setup lang="ts">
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
      title: 'Ambiance | Decorative Lighting by Express Tradecom',
      description: 'Explore decorative lighting for residential, commercial and hospitality spaces from Ambiance.',
      ogTitle: 'Ambiance',
      ogDescription: 'Premium lighting for beautiful spaces.',
      ogType: 'website'
    }
  : {
      title: 'Express Tradecom | Modern Electrical and Lighting Solutions',
      description: 'Explore lighting, ceiling fans, home automation and electrical products from Express Tradecom.',
      ogTitle: 'Express Tradecom',
      ogDescription: 'Modern, reliable electrical and lighting solutions.',
      ogType: 'website'
    })

const verticals = computed(() => [
  { name: '9Greens', tagline: 'Sustainable solutions for a greener future.', available: true, to: 'https://9greens.in/', cta: 'Explore 9Greens', icon: 'mdi-leaf', image: '/images/placeholder.svg' },
  { name: 'Ambiance', tagline: 'Premium lighting for beautiful spaces.', available: true, to: settings.value?.ambianceUrl || '/ambiance', cta: 'Explore Ambiance', icon: 'mdi-lightbulb-outline', image: '/images/placeholder.svg' },
  { name: 'Electrize', tagline: 'Reliable electrical solutions for every need.', available: false, icon: 'mdi-lightning-bolt-outline', image: '/images/placeholder.svg' }
])

const tRail = ref<HTMLElement | null>(null)
const scrollTestimonials = (dir: number) => tRail.value?.scrollBy({ left: dir * tRail.value.clientWidth, behavior: 'smooth' })

const rail = ref<HTMLElement | null>(null)
const scrollRail = (dir: number) => rail.value?.scrollBy({ left: dir * Math.max(240, rail.value.clientWidth * 0.8), behavior: 'smooth' })

const clientMarks = ['TATA', 'Reliance', 'DLF', 'Godrej', 'L&T', 'adani']
</script>

<template>
  <div class="home-page">
    <HeroCarousel v-if="slides?.length" :slides="slides" />

    <section class="home-section home-section--categories">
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
        <div class="home-brand-grid">
          <NuxtLink v-for="brand in brands" :key="brand.id" :to="sitePath(`/brands/${brand.slug}`)" class="home-brand">
            <span class="home-brand__logo">
              <img v-if="brand.logo" :src="brand.logo" :alt="brand.name" loading="lazy">
              <strong v-else>{{ brand.name.charAt(0) }}</strong>
            </span>
            <span class="home-brand__name">{{ brand.name }}</span>
            <v-icon icon="mdi-arrow-top-right" class="home-brand__arrow" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <section v-if="!ambiance" class="home-section home-section--verticals">
      <div class="home-container">
        <div class="home-section__heading">
          <div>
            <p class="home-kicker">Express Tradecom</p>
            <h2>Our Business Verticals</h2>
          </div>
        </div>
        <div class="home-vertical-grid">
          <article v-for="vertical in verticals" :key="vertical.name" class="home-vertical">
            <img class="home-vertical__image" :src="vertical.image" :alt="`${vertical.name} brand`" loading="lazy">
            <div class="home-vertical__shade"></div>
            <div class="home-vertical__content">
              <span class="home-vertical__icon"><v-icon :icon="vertical.icon" /></span>
              <div>
                <h3>{{ vertical.name }}</h3>
                <p>{{ vertical.tagline }}</p>
                <ExternalLink v-if="vertical.available" :to="vertical.to!" class="home-vertical__link">{{ vertical.cta }} <v-icon icon="mdi-arrow-right" /></ExternalLink>
                <span v-else class="home-vertical__coming">Coming soon</span>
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
          <div ref="tRail" class="home-testimonial-track">
            <TestimonialCard v-for="t in testimonials" :key="t.id" :testimonial="t" />
          </div>
          <button type="button" class="home-category-rail__arrow home-category-rail__arrow--next" aria-label="Next testimonials" @click="scrollTestimonials(1)"><v-icon icon="mdi-chevron-right" /></button>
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
        <img src="/images/placeholder.svg" alt="Express Tradecom location image placeholder" loading="lazy">
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-brand-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
.home-brand { position: relative; display: flex; align-items: center; gap: 14px; padding: 14px 16px; border: 1px solid #ece8e2; border-radius: 14px; background: #fff; color: #242321; text-decoration: none; transition: border-color .2s, box-shadow .2s, transform .2s; }
.home-brand:hover { border-color: var(--brand-red); box-shadow: 0 10px 26px rgb(34 33 31 / 8%); transform: translateY(-2px); }
.home-brand__logo { display: grid; flex: none; width: 56px; height: 56px; place-items: center; border-radius: 12px; background: #f5f2ee; overflow: hidden; }
.home-brand__logo img { max-width: 78%; max-height: 78%; object-fit: contain; }
.home-brand__logo strong { color: var(--brand-red); font-size: 1.5rem; font-weight: 700; }
.home-brand__name { flex: 1; font-size: 1rem; font-weight: 650; }
.home-brand__arrow { color: #9a958e; font-size: 1.1rem; transition: color .2s, transform .2s; }
.home-brand:hover .home-brand__arrow { color: var(--brand-red); transform: translate(2px, -2px); }
@media (max-width: 600px) { .home-brand-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .home-brand { padding: 10px; gap: 10px; } .home-brand__logo { width: 44px; height: 44px; } .home-brand__name { font-size: .9rem; } .home-brand__arrow { display: none; } }
.home-section--testimonials { scroll-margin-top: 90px; padding-bottom: clamp(36px, 5vw, 64px); }
/* 3 cards per view; arrows (or swipe) move one view at a time. */
.home-testimonial-track { display: flex; align-items: stretch; gap: 18px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding: 4px 2px 10px; }
.home-testimonial-track::-webkit-scrollbar { display: none; }
.home-testimonial-track > * { flex: 0 0 calc((100% - 36px) / 3); scroll-snap-align: start; }
@media (max-width: 1000px) { .home-testimonial-track > * { flex-basis: calc((100% - 18px) / 2); } }
@media (max-width: 640px) { .home-testimonial-track > * { flex-basis: 88%; } }
</style>

<script setup lang="ts">
import { getHeroSlides, getCategories, getFeaturedProducts, getSiteSettings } from '~/services/api'

const { data: slides } = await useAsyncData('hero-slides', getHeroSlides)
const { data: categories } = await useAsyncData('home-categories', getCategories)
const { data: settings } = await useAsyncData('site-settings', getSiteSettings)
const { data: featured } = await useAsyncData('featured-products', getFeaturedProducts)

useSeoMeta({
  title: 'Express Tradecom | Modern Electrical and Lighting Solutions',
  description: 'Explore lighting, ceiling fans, home automation and electrical products from Express Tradecom.',
  ogTitle: 'Express Tradecom',
  ogDescription: 'Modern, reliable electrical and lighting solutions.',
  ogType: 'website'
})

const verticals = computed(() => [
  { name: '9Greens', tagline: 'Sustainable solutions for a greener future.', available: false, icon: 'mdi-leaf', image: '/images/home/hero-1-express.png' },
  { name: 'Ambiance', tagline: 'Premium lighting for beautiful spaces.', available: true, to: settings.value?.ambianceUrl || '/ambiance', icon: 'mdi-lightbulb-outline', image: '/images/home/hero-2-ambiance.png' },
  { name: 'Electrize', tagline: 'Reliable electrical solutions for every need.', available: false, icon: 'mdi-lightning-bolt-outline', image: '/images/home/hero-4-electrical.png' }
])

const rail = ref<HTMLElement | null>(null)
const scrollRail = (dir: number) => rail.value?.scrollBy({ left: dir * Math.max(240, rail.value.clientWidth * 0.8), behavior: 'smooth' })

const clientMarks = ['TATA', 'Reliance', 'DLF', 'Godrej', 'L&T', 'adani']
</script>

<template>
  <div class="home-page">
    <HeroCarousel v-if="slides" :slides="slides" />

    <section class="home-section home-section--categories">
      <div class="home-container">
        <div class="home-section__heading">
          <div>
            <p class="home-kicker">Browse our range</p>
            <h2>Explore Our Product Categories</h2>
          </div>
          <NuxtLink to="/categories" class="home-text-link">View All Categories <v-icon icon="mdi-arrow-right" /></NuxtLink>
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

    <section class="home-section home-section--verticals">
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
                <ExternalLink v-if="vertical.available" :to="vertical.to!" class="home-vertical__link">Explore Ambiance <v-icon icon="mdi-arrow-right" /></ExternalLink>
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
          <NuxtLink to="/products" class="home-text-link">View All Products <v-icon icon="mdi-arrow-right" /></NuxtLink>
        </div>
        <div class="home-product-grid">
          <ProductCard v-for="product in featured" :key="product.id" :product="product" />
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
        <img src="/images/home/hero-4-electrical.png" alt="Express Tradecom location image placeholder" loading="lazy">
      </div>
    </section>
  </div>
</template>

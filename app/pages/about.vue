<script setup lang="ts">
import { getHeroSlides } from '~/services/api'

useSeoMeta({
  title: 'About Us | Express Tradecom',
  description: 'Learn how Express Tradecom brings dependable electrical and lighting solutions together for homes, retailers and project teams.'
})

// Reuse a banner image from the home page carousel instead of the placeholder.
const ambiance = inAmbiancePath()
const { data: heroSlides } = await useAsyncData(`about-hero-slides-${ambiance}`, () => getHeroSlides(ambiance))
const heroImage = computed(() => heroSlides.value?.find(s => s.enabled && s.image)?.image || '/images/placeholder.svg')

const focusAreas = [
  {
    icon: 'mdi-lightbulb-outline',
    title: 'Lighting & ambience',
    description: 'Thoughtful lighting options for homes, workplaces and project spaces.'
  },
  {
    icon: 'mdi-lightning-bolt-outline',
    title: 'Electrical essentials',
    description: 'Practical electrical products for everyday requirements.'
  },
  {
    icon: 'mdi-home-automation',
    title: 'Smarter spaces',
    description: 'Home automation products that bring convenience into modern spaces.'
  }
]
</script>

<template>
  <div class="info-page about-page">
    <section class="info-hero about-hero">
      <div class="info-shell info-hero__inner about-hero__inner">
        <div class="about-hero__copy">
          <p class="info-eyebrow"><span></span> About Express Tradecom</p>
          <h1>Dependable solutions for <span>brighter spaces.</span></h1>
          <p class="info-lead">We bring together electrical, lighting and home automation products for homes, retailers and project teams.</p>
          <div class="info-actions">
            <NuxtLink to="/products" class="info-button">Explore products <v-icon icon="mdi-arrow-right" /></NuxtLink>
            <NuxtLink to="/contact" class="info-button info-button--outline">Talk to our team</NuxtLink>
          </div>
        </div>
        <div class="about-hero__visual">
          <img :src="heroImage" alt="Warm lighting in a contemporary living space">
          <div class="about-hero__badge">
            <v-icon icon="mdi-lightning-bolt" />
            <span>Lighting <i></i> Electricals <i></i> Automation</span>
          </div>
        </div>
      </div>
    </section>

    <section class="about-story info-shell">
      <div class="about-story__label">
        <p class="info-eyebrow"><span></span> What we do</p>
        <h2>One partner for the details that make a space work.</h2>
      </div>
      <div class="about-story__body">
        <p>From a single product enquiry to a broader project requirement, Express Tradecom helps customers find solutions across a considered range of electrical and lighting categories.</p>
        <p>Our catalogue brings specialised verticals together, making it easier for homeowners, retailers, traders and project teams to explore products and connect with us.</p>
      </div>
    </section>

    <section class="about-focus">
      <div class="info-shell">
        <div class="info-section-heading">
          <p class="info-eyebrow"><span></span> Our focus</p>
          <h2>Products for the way spaces are used.</h2>
        </div>
        <div class="about-focus__grid">
          <article v-for="(item, index) in focusAreas" :key="item.title" class="about-focus__card">
            <span class="about-focus__number">0{{ index + 1 }}</span>
            <span class="about-focus__icon"><v-icon :icon="item.icon" /></span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="info-cta">
      <div class="info-shell info-cta__inner">
        <div>
          <p class="info-eyebrow"><span></span> Let’s get started</p>
          <h2>Have a product or project requirement?</h2>
        </div>
        <NuxtLink to="/contact" class="info-button info-button--light">Get in touch <v-icon icon="mdi-arrow-right" /></NuxtLink>
      </div>
    </section>
  </div>
</template>

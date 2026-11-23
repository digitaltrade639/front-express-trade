<script setup lang="ts">
const menuOpen = ref(false)
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner">
      <NuxtLink to="/" class="site-brand" aria-label="Express Tradecom home">
        <span class="site-brand__mark" aria-hidden="true">ET</span>
        <span class="site-brand__copy"><strong>EXPRESS TRADECOM</strong><small>PRIVATE LIMITED</small></span>
      </NuxtLink>

      <nav class="site-nav" aria-label="Primary navigation">
        <NuxtLink to="/products">Products</NuxtLink>
        <NuxtLink to="/products">Brands</NuxtLink>
        <NuxtLink to="/ambiance">Our Verticals</NuxtLink>
        <NuxtLink to="/about">About Us</NuxtLink>
        <NuxtLink to="/careers">Careers</NuxtLink>
        <NuxtLink to="/contact">Contact</NuxtLink>
      </nav>

      <div class="site-header__actions">
        <NuxtLink to="/products" class="site-search" aria-label="Search products"><v-icon icon="mdi-magnify" /></NuxtLink>
        <NuxtLink to="/contact" class="site-contact">Get in Touch</NuxtLink>
        <button class="site-menu-toggle" type="button" :aria-expanded="menuOpen" aria-label="Toggle menu" @click="menuOpen = !menuOpen">
          <v-icon :icon="menuOpen ? 'mdi-close' : 'mdi-menu'" />
        </button>
      </div>
    </div>
    <nav v-if="menuOpen" class="site-mobile-menu" aria-label="Mobile navigation">
      <NuxtLink to="/products" @click="menuOpen=false">Products</NuxtLink>
      <NuxtLink to="/ambiance" @click="menuOpen=false">Our Verticals</NuxtLink>
      <NuxtLink to="/about" @click="menuOpen=false">About Us</NuxtLink>
      <NuxtLink to="/careers" @click="menuOpen=false">Careers</NuxtLink>
      <NuxtLink to="/contact" @click="menuOpen=false">Contact</NuxtLink>
    </nav>
  </header>
  <nav class="mobile-tabs" aria-label="Quick navigation">
    <NuxtLink to="/"><v-icon icon="mdi-home" /><span>Home</span></NuxtLink>
    <NuxtLink to="/products"><v-icon icon="mdi-view-grid-outline" /><span>Products</span></NuxtLink>
    <NuxtLink to="/contact"><v-icon icon="mdi-email-outline" /><span>Enquiry</span></NuxtLink>
    <NuxtLink to="/contact"><v-icon icon="mdi-phone-outline" /><span>Contact</span></NuxtLink>
  </nav>
</template>

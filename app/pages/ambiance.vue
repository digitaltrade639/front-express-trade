<script setup lang="ts">
import { getSiteSettings } from '~/services/api'

// If the backend points Ambiance at its own domain, send visitors there.
const settings = await getSiteSettings()
if (/^https?:\/\//i.test(settings.ambianceUrl)) await navigateTo(settings.ambianceUrl, { external: true })
</script>

<template>
  <div>
    <section class="bg-[#31291f] text-white"><div class="container-site grid min-h-[560px] items-center gap-10 py-16 md:grid-cols-2"><div><p class="text-sm font-bold uppercase tracking-widest text-[#d4b485]">Ambiance</p><h1 class="mt-5 text-5xl font-bold leading-tight">Decorative Lighting with Character</h1><p class="mt-6 max-w-lg text-lg text-white/80">Explore thoughtfully styled lighting for residential, commercial and hospitality spaces.</p><NuxtLink to="/products" class="mt-8 inline-flex rounded-lg bg-[#d4b485] px-6 py-4 font-semibold text-[#31291f]">Explore Products</NuxtLink></div><div class="placeholder-media aspect-[4/3] rounded-card"><!-- Placeholder Ambiance hero image --></div></div></section>
    <section class="section-space"><div class="container-site"><p class="text-sm font-bold uppercase tracking-widest text-[#b58a5a]">About Ambiance</p><h2 class="mt-3 max-w-3xl text-4xl font-semibold">Designed to bring warmth and identity to every space.</h2></div></section>
    <section class="bg-neutral-50 py-16"><div class="container-site flex items-center justify-between rounded-card bg-[#31291f] p-8 text-white"><div><p class="text-[#d4b485]">Project or specification enquiry</p><h2 class="mt-2 text-3xl font-semibold">Find the right Ambiance solution.</h2></div><NuxtLink to="/contact" class="rounded-lg bg-[#d4b485] px-6 py-4 font-semibold text-[#31291f]">Enquire Now</NuxtLink></div></section>
  </div>
</template>

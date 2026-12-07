<script setup lang="ts">
import { getCategories } from '~/services/api'

const { data: categories } = await useAsyncData('all-categories', getCategories)
useSeoMeta({ title: 'All Categories | Express Tradecom', description: 'Browse every product category from Express Tradecom.' })
</script>

<template>
  <div class="info-page categories-page">
    <section class="info-shell categories-page__head">
      <nav class="categories-page__crumbs" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink> / <span>Categories</span></nav>
      <p class="home-kicker">Browse our range</p>
      <h1>All Product Categories</h1>
      <p class="info-lead">Pick a category to see its products, sub-categories and catalogues.</p>
    </section>
    <section class="info-shell categories-page__grid">
      <article v-for="category in categories" :key="category.id" class="category-tile">
        <NuxtLink :to="`/products/${category.slug}`" class="category-tile__main">
          <img :src="category.image" :alt="category.name" loading="lazy">
          <span>{{ category.name }} <v-icon icon="mdi-arrow-top-right" /></span>
        </NuxtLink>
        <div v-if="category.subcategories?.length" class="category-tile__subs">
          <NuxtLink v-for="sub in category.subcategories" :key="sub.id" :to="`/products/${sub.slug}`">{{ sub.name }}</NuxtLink>
        </div>
      </article>
      <p v-if="!categories?.length" class="jobs-empty">Categories will appear here soon.</p>
    </section>
  </div>
</template>

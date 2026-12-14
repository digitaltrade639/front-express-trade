<script setup lang="ts">
import { getCategories } from '~/services/api'

const ambiance = inAmbiancePath()
const { data: categories } = await useAsyncData(`all-categories-${ambiance}`, () => getCategories(ambiance))
useSeoMeta({ title: 'All Categories', description: 'Browse every product category from Express Tradecom.' })
</script>

<template>
  <div class="catalogue-page">
    <div class="container-site">
      <nav style="margin-top:-20px" class="catalogue-breadcrumb" aria-label="Breadcrumb"><NuxtLink :to="sitePath('/')">Home</NuxtLink><v-icon icon="mdi-chevron-right" aria-hidden="true" /><span>Categories</span></nav>

      <header class="catalogue-heading" style="margin-top:-15px">
        <div>
          <p class="catalogue-eyebrow"><span aria-hidden="true"></span> Browse our range</p>
          <h2 class="my-n2">All Product Categories</h2>
          <p class="catalogue-intro">Pick a category to see its products, sub-categories and catalogues.</p>
        </div>
      </header>

    <section class="categories-page__grid">
      <article v-for="category in categories" :key="category.id" class="category-tile">
        <NuxtLink :to="sitePath(`/categories/${category.slug}`)" class="category-tile__main">
          <img :src="category.image" :alt="category.name" loading="lazy">
          <span>{{ category.name }} <v-icon icon="mdi-arrow-top-right" /></span>
        </NuxtLink>
        <div v-if="category.subcategories?.length" class="category-tile__subs">
          <NuxtLink v-for="sub in category.subcategories" :key="sub.id" :to="sitePath(`/categories/${category.slug}/${sub.slug}`)">{{ sub.name }}</NuxtLink>
        </div>
      </article>
      <p v-if="!categories?.length" class="jobs-empty">Categories will appear here soon.</p>
    </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getJobBySlug } from '~/services/api'

const route = useRoute()
const { data: job } = await useAsyncData(`job-${route.params.slug}`, () => getJobBySlug(route.params.slug as string))
if (!job.value) throw createError({ statusCode: 404, statusMessage: 'Job not found' })

const postedOn = computed(() => new Date(job.value!.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }))

useSeoMeta({ title: `${job.value.title} | Careers | Express Tradecom`, description: htmlToText(job.value.description).slice(0, 155) })
</script>

<template>
  <div class="info-page careers-page job-page">
    <section class="info-hero job-hero">
      <div class="info-shell job-hero__inner">
        <NuxtLink to="/careers" class="job-hero__back"><v-icon icon="mdi-arrow-left" /> All openings</NuxtLink>
        <p class="info-eyebrow"><span></span> Job opening</p>
        <h1>{{ job!.title }}</h1>
        <ul class="job-hero__pills">
          <li v-if="job!.location"><v-icon icon="mdi-map-marker-outline" /> {{ job!.location }}</li>
          <li v-if="job!.employmentType"><v-icon icon="mdi-clock-outline" /> {{ job!.employmentType }}</li>
          <li><v-icon icon="mdi-calendar-outline" /> Posted {{ postedOn }}</li>
        </ul>
        <a href="#apply-form" class="info-button job-hero__cta">Apply for this role <v-icon icon="mdi-arrow-down" /></a>
      </div>
    </section>

    <section class="careers-split info-shell">
      <article class="job-detail">
        <h2>About the role</h2>
        <div class="job-detail__body" v-html="sanitizeHtml(job!.description)"></div>
      </article>

      <CareerApplyForm :job="job" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { getJobs } from '~/services/api'

const { data: jobs } = await useAsyncData('career-jobs', getJobs)

useSeoMeta({ title: 'Careers | Express Tradecom', description: 'Explore career opportunities with Express Tradecom.' })

const highlights = [
  { icon: 'mdi-account-group-outline', title: 'People first', text: 'A close-knit team in Raipur that values dependable work and honest service.' },
  { icon: 'mdi-trending-up', title: 'Room to grow', text: 'Learn across lighting, fans, automation and electrical products as we expand.' },
  { icon: 'mdi-handshake-outline', title: 'Lasting relationships', text: 'We build long-term trust with customers, partners and each other.' }
]
// Photo slots: replace `src` with real employee and HR-activity photos when supplied.
const photos = [
  { src: '', icon: 'mdi-account-group', caption: 'Our team' },
  { src: '', icon: 'mdi-party-popper', caption: 'Celebrations and festivals' },
  { src: '', icon: 'mdi-school-outline', caption: 'Training and workshops' },
  { src: '', icon: 'mdi-bus-multiple', caption: 'Team outings' }
]
</script>

<template>
  <div class="info-page careers-page">
    <section class="info-hero careers-hero">
      <div class="info-shell info-hero__inner careers-hero__inner">
        <div>
          <p class="info-eyebrow"><span></span> Careers</p>
          <h1>Bring your ideas to <span>Express Tradecom.</span></h1>
          <p class="info-lead">Interested in working with us? Tell us a little about yourself and share your resume.</p>
        </div>
        <div class="careers-hero__note">
          <span><v-icon icon="mdi-account-group-outline" /></span>
          <p>Let’s build better spaces, together.</p>
          <small>We welcome applications from people who care about dependable products and service.</small>
        </div>
      </div>
    </section>

    <section class="careers-intro info-shell" aria-labelledby="careers-intro-title">
      <p class="home-kicker">Life at Express Tradecom</p>
      <h2 id="careers-intro-title">Work with a team that powers homes and projects.</h2>
      <p class="careers-intro__lead">Express Tradecom is a growing supplier of electrical and lighting solutions. We hire people who are curious, reliable and keen to learn, and we give them the room to build a career with us.</p>
      <div class="careers-intro__cards">
        <article v-for="h in highlights" :key="h.title">
          <span><v-icon :icon="h.icon" /></span>
          <h3>{{ h.title }}</h3>
          <p>{{ h.text }}</p>
        </article>
      </div>
    </section>

    <section class="careers-split info-shell" id="openings">
      <div class="jobs-list">
        <h2>Open positions</h2>
        <p v-if="!jobs?.length" class="jobs-empty">No openings right now. You can still send us a general application.</p>
        <article v-for="job in jobs" :key="job.slug" class="job-card">
          <h3>{{ job.title }}</h3>
          <p class="job-card__meta">
            <span v-if="job.location"><v-icon icon="mdi-map-marker-outline" /> {{ job.location }}</span>
            <span v-if="job.employmentType"><v-icon icon="mdi-clock-outline" /> {{ job.employmentType }}</span>
          </p>
          <p v-if="job.description" class="job-card__desc">{{ htmlToText(job.description) }}</p>
          <div class="job-card__actions">
            <NuxtLink :to="`/careers/${job.slug}`" class="info-button">Apply now <v-icon icon="mdi-arrow-right" /></NuxtLink>
          </div>
        </article>
      </div>

      <CareerApplyForm />
    </section>

    <section class="careers-gallery info-shell" aria-labelledby="careers-gallery-title">
      <p class="home-kicker">Our people</p>
      <h2 id="careers-gallery-title">Life, learning and celebrations</h2>
      <div class="careers-gallery__grid">
        <figure v-for="photo in photos" :key="photo.caption">
          <img v-if="photo.src" :src="photo.src" :alt="photo.caption" loading="lazy">
          <div v-else class="careers-gallery__ph"><v-icon :icon="photo.icon" /></div>
          <figcaption>{{ photo.caption }}</figcaption>
        </figure>
      </div>
    </section>
  </div>
</template>

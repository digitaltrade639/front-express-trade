<script setup lang="ts">
import { submitContactEnquiry } from '~/services/api'
const form = reactive({ name: '', email: '', phone: '', message: '', website: '' })
const loading = ref(false)
const status = ref('')

async function submit() {
  if (form.website) return
  loading.value = true
  try {
    const response = await submitContactEnquiry(form)
    status.value = response.message
  } catch {
    status.value = 'Please try again.'
  } finally {
    loading.value = false
  }
}

useSeoMeta({ title: 'Contact Us | Express Tradecom', description: 'Get in touch with Express Tradecom for product and project enquiries.' })
</script>

<template>
  <div class="info-page contact-page">
    <section class="info-hero contact-hero">
      <div class="info-shell info-hero__inner contact-hero__inner">
        <div>
          <p class="info-eyebrow"><span></span> Contact Express Tradecom</p>
          <h1>Let’s find the right solution <span>for your space.</span></h1>
          <p class="info-lead">Tell us what you’re looking for. Our team is ready to help with product and project enquiries.</p>
        </div>
        <div class="contact-hero__mark" aria-hidden="true">
          <v-icon icon="mdi-message-processing-outline" />
          <span>Here to help</span>
        </div>
      </div>
    </section>

    <section class="contact-content info-shell">
      <div class="contact-details">
        <div class="info-section-heading">
          <p class="info-eyebrow"><span></span> Get in touch</p>
          <h2>We’d love to hear from you.</h2>
        </div>

        <div class="contact-details__grid">
          <a class="contact-method" href="mailto:hello@expresstradecom.com">
            <span class="contact-method__icon"><v-icon icon="mdi-email-outline" /></span>
            <span class="contact-method__label">Email us</span>
            <strong>hello@expresstradecom.com</strong>
            <span class="contact-method__action">Send an email <v-icon icon="mdi-arrow-top-right" /></span>
          </a>

          <a class="contact-method" href="https://wa.me/" target="_blank" rel="noopener noreferrer">
            <span class="contact-method__icon"><v-icon icon="mdi-whatsapp" /></span>
            <span class="contact-method__label">WhatsApp</span>
            <strong>Start a conversation</strong>
            <span class="contact-method__action">Chat with us <v-icon icon="mdi-arrow-top-right" /></span>
          </a>
        </div>

        <div class="contact-branches">
          <span class="contact-branches__icon"><v-icon icon="mdi-map-marker-outline" /></span>
          <div>
            <h3>Our branches</h3>
            <p>Branch addresses will be confirmed and displayed here.</p>
            <a href="mailto:hello@expresstradecom.com?subject=Branch%20locations">Ask us about locations <v-icon icon="mdi-arrow-right" /></a>
          </div>
        </div>
      </div>

      <div class="page-form contact-form">
        <div class="page-form__heading">
          <span><v-icon icon="mdi-message-text-outline" /></span>
          <div>
            <h2>Send an enquiry</h2>
            <p>Share a few details and we’ll be in touch.</p>
          </div>
        </div>

        <form class="page-form__fields" @submit.prevent="submit">
          <input v-model="form.website" class="page-form__honeypot" tabindex="-1" aria-hidden="true" autocomplete="off">

          <label class="page-field">
            <span>Name <i>*</i></span>
            <input v-model="form.name" autocomplete="name" required>
          </label>

          <label class="page-field">
            <span>Email <i>*</i></span>
            <input v-model="form.email" type="email" autocomplete="email" required>
          </label>

          <label class="page-field">
            <span>Phone <i>*</i></span>
            <input v-model="form.phone" type="tel" autocomplete="tel" required>
          </label>

          <label class="page-field">
            <span>How can we help? <i>*</i></span>
            <textarea v-model="form.message" rows="4" placeholder="Tell us about your product or project requirement" required></textarea>
          </label>

          <button :disabled="loading" class="info-button page-form__submit">
            {{ loading ? 'Sending...' : 'Send enquiry' }}
            <v-icon :icon="loading ? 'mdi-loading' : 'mdi-arrow-right'" />
          </button>
          <p v-if="status" role="status" class="page-form__status">{{ status }}</p>
        </form>

        <a class="contact-form__meet" href="mailto:hello@expresstradecom.com?subject=Google%20Meet%20request">
          <v-icon icon="mdi-video-outline" />
          Request a Google Meet
          <v-icon icon="mdi-arrow-top-right" />
        </a>
      </div>
    </section>
  </div>
</template>

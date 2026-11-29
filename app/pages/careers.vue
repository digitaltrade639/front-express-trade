<script setup lang="ts">
import { submitCareerApplication } from '~/services/api'
const form = reactive({ name: '', email: '', phone: '', message: '' })
const file = ref<File | null>(null)
const resumeInput = ref<HTMLInputElement | null>(null)
const error = ref('')
const status = ref('')
const loading = ref(false)

function updatePhone(event: Event) {
  const input = event.target as HTMLInputElement
  const digits = input.value.replace(/\D/g, '').slice(0, 10)
  input.value = digits
  form.phone = digits
}

function validateFile(event: Event) {
  const input = event.target as HTMLInputElement
  const selected = input.files?.[0] ?? null
  error.value = ''
  if (!selected) {
    file.value = null
    return
  }
  if (!/\.(pdf|doc|docx)$/i.test(selected.name) || selected.size > 5 * 1024 * 1024) {
    error.value = 'Upload a PDF, DOC or DOCX file up to 5 MB.'
    file.value = null
    input.value = ''
    return
  }
  file.value = selected
}

async function submit() {
  if (error.value) return
  if (!file.value) {
    error.value = 'Please attach your resume.'
    return
  }
  loading.value = true
  try {
    const body = new FormData()
    body.append('name', form.name)
    body.append('email', form.email)
    body.append('phone', form.phone)
    body.append('message', form.message)
    body.append('resume', file.value)
    const response = await submitCareerApplication(body)
    status.value = response.message
    Object.assign(form, { name: '', email: '', phone: '', message: '' })
    file.value = null
    error.value = ''
    if (resumeInput.value) resumeInput.value.value = ''
  } catch {
    status.value = 'Please try again.'
  } finally {
    loading.value = false
  }
}

useSeoMeta({ title: 'Careers | Express Tradecom', description: 'Explore career opportunities with Express Tradecom.' })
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

    <section class="careers-content info-shell">
      <form class="page-form careers-form" @submit.prevent="submit">
        <div class="page-form__heading">
          <span><v-icon icon="mdi-send-outline" /></span>
          <div>
            <h2>Application form</h2>
            <p>Fields marked with * are required.</p>
          </div>
        </div>

        <label class="page-field">
          <span>Name <i>*</i></span>
          <input v-model="form.name" autocomplete="name" required>
        </label>

        <div class="page-form__row">
          <label class="page-field">
            <span>Email <i>*</i></span>
            <input
              v-model="form.email"
              type="email"
              autocomplete="email"
              pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
              maxlength="254"
              title="Enter an email address like test@gmail.com."
              required
            >
          </label>
          <label class="page-field">
            <span>Phone <i>*</i></span>
            <input
              :value="form.phone"
              type="tel"
              inputmode="numeric"
              autocomplete="tel"
              pattern="[0-9]{10}"
              minlength="10"
              maxlength="10"
              title="Enter exactly 10 digits."
              @input="updatePhone"
              required
            >
          </label>
        </div>

        <label class="page-field">
          <span>Message</span>
          <textarea v-model="form.message" rows="4" placeholder="Tell us what kind of opportunity you’re looking for"></textarea>
        </label>

        <div class="page-file-upload">
          <span class="page-field__label">Resume <i>*</i></span>
          <input
            id="career-resume"
            ref="resumeInput"
            class="page-file-upload__input"
            type="file"
            accept=".pdf,.doc,.docx"
            aria-label="Resume"
            aria-describedby="career-resume-help"
            @change="validateFile"
          >
          <label for="career-resume" class="page-file-upload__control">
            <span class="page-file-upload__icon"><v-icon icon="mdi-paperclip" /></span>
            <span class="page-file-upload__name">{{ file?.name || 'Choose a resume file' }}</span>
            <span class="page-file-upload__browse">Browse</span>
          </label>
          <p id="career-resume-help" class="page-file-upload__help">PDF, DOC or DOCX — up to 5 MB</p>
        </div>
        

        <p v-if="error" role="alert" class="page-form__error">{{ error }}</p>
        <button :disabled="loading || !!error" class="info-button page-form__submit">
          {{ loading ? 'Submitting...' : 'Submit application' }}
          <v-icon :icon="loading ? 'mdi-loading' : 'mdi-arrow-right'" />
        </button>
        <p v-if="status" role="status" class="page-form__status">{{ status }}</p>
      </form>
    </section>
  </div>
</template>

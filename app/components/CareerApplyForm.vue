<script setup lang="ts">
import { submitCareerApplication } from '~/services/api'

const props = defineProps<{ job?: { slug: string; title: string } | null; clearable?: boolean }>()
const emit = defineEmits<{ clear: [] }>()
const form = reactive({ name: '', email: '', phone: '', message: '' })
const file = ref<File | null>(null)
const resumeInput = ref<HTMLInputElement | null>(null)
const error = ref('')
const { message: fbMessage, type: fbType, ok, fail, clear } = useFormFeedback()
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
  clear()
  try {
    const body = new FormData()
    body.append('name', form.name)
    body.append('email', form.email)
    body.append('phone', form.phone)
    body.append('message', form.message)
    if (props.job) body.append('job', props.job.slug)
    body.append('resume', file.value)
    const response = await submitCareerApplication(body)
    ok(response.message)
    trackEvent('career_application', { job: props.job?.slug ?? 'general' })
    Object.assign(form, { name: '', email: '', phone: '', message: '' })
    file.value = null
    error.value = ''
    if (resumeInput.value) resumeInput.value.value = ''
  } catch (err: unknown) {
    const e = err as { statusCode?: number; data?: { message?: string; errors?: Record<string, string[]> | null } }
    const first = e.data?.errors ? Object.values(e.data.errors).flat()[0] : ''
    fail(e.statusCode === 429 ? 'Too many requests. Please try again later.' : first || e.data?.message || 'Please try again.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form id="apply-form" class="page-form careers-form" :class="{ 'form-busy': loading }" :aria-busy="loading" @submit.prevent="submit">
    <div class="page-form__heading">
      <span><v-icon icon="mdi-send-outline" /></span>
      <div>
        <h2>Application form</h2>
        <p>{{ job ? `Applying for ${job.title}` : 'General application. Fields marked with * are required.' }}</p>
      </div>
    </div>

    <p v-if="job" class="apply-chip">
        <v-icon icon="mdi-briefcase-outline" /> <span>{{ job.title }}</span>
        <button v-if="clearable" type="button" aria-label="Remove selected job" @click="emit('clear')"><v-icon icon="mdi-close" /></button>
      </p>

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
    

    <FormFeedback :message="error" type="error" @dismiss="error = ''" />
    <button :disabled="loading || !!error" class="info-button page-form__submit" :class="{ 'btn-loading': loading }">
      {{ loading ? 'Submitting your application...' : 'Submit application' }}
      <v-icon :icon="loading ? 'mdi-loading' : 'mdi-arrow-right'" />
    </button>
    <FormFeedback :message="fbMessage" :type="fbType" @dismiss="clear" />
  </form>
</template>

<style scoped>
#apply-form { width: 100%; scroll-margin-top: 90px; }
.apply-chip { display: flex; align-items: center; gap: 8px; margin: 0; padding: 10px 12px; border-radius: 10px; background: var(--brand-red-tint); color: var(--brand-red-dark); font-size: 14px; font-weight: 650; }
.apply-chip span { flex: 1; min-width: 0; }
.apply-chip button { display: grid; place-items: center; width: 24px; height: 24px; border: 0; border-radius: 50%; background: transparent; color: inherit; cursor: pointer; }
.apply-chip button:hover { background: rgba(var(--brand-red-rgb), .12); }
</style>

<script setup lang="ts">
import { submitContactEnquiry, submitProductEnquiry, requestInstantMeeting, requestScheduledMeeting } from '~/services/api'
import type { FormResponse } from '~/services/api'
import type { Product } from '~/types'
// With a `product` (product popup) the enquiry is filed against that product and `sent` is emitted on success.
const props = withDefaults(defineProps<{ formId?: string; product?: Product | null }>(), { formId: 'enquiry', product: null })
const emit = defineEmits<{ sent: [] }>()
const { markEnquired } = useProductEnquiry()
const emptyForm = () => ({ name: '', email: '', phone: '', dateTime: '', message: '', website: '', sqft: '', subscribe: false })
const form = reactive(emptyForm())
const poll = useMeetingPoll()
const { visitorType, visitorLocation } = useVisitorType()
onMounted(() => poll.resume())
const loading = ref(false)
const { message: fbMessage, type: fbType, ok, fail, clear } = useFormFeedback()
const busy = ref<'' | 'enquiry' | 'instant' | 'scheduled'>('')

function updatePhone(event: Event) {
  const input = event.target as HTMLInputElement
  const digits = input.value.replace(/\D/g, '').slice(0, 10)
  input.value = digits
  form.phone = digits
}

// Digits with one optional decimal point, up to 2 decimal places (e.g. 1250.50)
function updateSqft(event: Event) {
  const input = event.target as HTMLInputElement
  const [whole = '', ...rest] = input.value.replace(/[^\d.]/g, '').split('.')
  const value = rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole
  input.value = value
  form.sqft = value
}

// '' = closed, 'choose' = instant or schedule?, 'schedule' = pick a date and time
const meetStep = ref<'' | 'choose' | 'schedule'>('')
const formEl = ref<HTMLFormElement | null>(null)

function errorMessage(err: unknown) {
  const e = err as { statusCode?: number; data?: { message?: string; errors?: Record<string, string[]> | null } }
  const first = e.data?.errors ? Object.values(e.data.errors).flat()[0] : ''
  return e.statusCode === 429 ? 'Too many requests. Please try again later.' : first || e.data?.message || 'Please try again.'
}

async function send(kind: 'enquiry' | 'instant' | 'scheduled', action: () => Promise<FormResponse>) {
  loading.value = true
  busy.value = kind
  clear()
  try {
    const response = await action()
    ok(response.message)
    trackEvent(kind === 'enquiry' ? 'enquiry_success' : 'meeting_request', { form: kind })
    // Only an instant request returns a `meeting` to poll for the Meet link.
    if (response.data?.meeting) poll.start(response.data.meeting)
    Object.assign(form, emptyForm())
    meetStep.value = ''
    if (props.product) { markEnquired(props.product.slug); emit('sent') }
  } catch (err: unknown) {
    fail(errorMessage(err))
  } finally {
    loading.value = false
    busy.value = ''
  }
}

const basePayload = () => ({
  name: form.name, email: form.email, phone: form.phone, message: form.message,
  subscribe_newsletter: form.subscribe,
  ...(visitorLocation.value ? { location: visitorLocation.value } : {}),
  ...(form.sqft ? { sqft: form.sqft } : {})
})
const meetPayload = () => ({ ...basePayload(), ...(visitorType.value ? { visitor_type: visitorType.value } : {}) })
// basePayload already carries location and sqft, so meeting requests get them too

// "Send enquiry" button -> contact enquiry (email to the team)
function submit() {
  if (form.website) return
  const product = props.product
  return send('enquiry', () => (product
    ? submitProductEnquiry({ product: product.slug, ...basePayload(), ...(visitorType.value ? { visitor_type: visitorType.value } : {}) })
    : submitContactEnquiry(basePayload())) as Promise<FormResponse>)
}

// "Request a Google Meet" button -> ask instant or scheduled first
function openMeet() {
  if (!formEl.value?.reportValidity()) return // name, email, phone must be valid
  meetStep.value = meetStep.value ? '' : 'choose'
}
function meetInstant() {
  if (form.website) return
  // Ask (from this click) to be allowed to notify the visitor when the Meet link is ready, even if they leave this page.
  if (poll.notifyPermission.value === 'default') void poll.enableNotifications()
  return send('instant', () => requestInstantMeeting(meetPayload()) as Promise<FormResponse>)
}
function meetScheduled() {
  if (form.website || !form.dateTime) { fail('Please pick a date and time.'); return }
  return send('scheduled', () => requestScheduledMeeting({ ...meetPayload(), preferred_at: new Date(form.dateTime).toISOString() }) as Promise<FormResponse>)
}
</script>

<template>
        <form :id="props.formId" ref="formEl" class="page-form__fields" :class="{ 'form-busy': loading }" :aria-busy="loading" @submit.prevent="submit">
          <input v-model="form.website" class="page-form__honeypot" tabindex="-1" aria-hidden="true" autocomplete="off">

          <label class="page-field">
            <span>Name <i>*</i></span>
            <input v-model="form.name" autocomplete="name" required>
          </label>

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

          <label class="page-field">
            <span>Built-up Area</span>
            <input v-model="form.sqft" inputmode="decimal" maxlength="10" placeholder="Approx. area in sq ft" @input="updateSqft">
          </label>

          <label class="page-field">
            <span>How can we help? </span>
            <textarea v-model="form.message" rows="4" maxlength="2000" placeholder="Tell us about your product or project requirement"></textarea>
          </label>

          <label class="enquiry-subscribe">
            <input v-model="form.subscribe" type="checkbox">
            <span>
              <strong>Subscribe to our newsletter</strong>
              <small>This information will be used for newsletters.</small>
            </span>
          </label>

          <button :disabled="loading" class="info-button page-form__submit" :class="{ 'btn-loading': busy === 'enquiry' }">
            {{ busy === 'enquiry' ? 'Sending...' : 'Send enquiry' }}
            <v-icon :icon="loading ? 'mdi-loading' : 'mdi-arrow-right'" />
          </button>
          <button type="button" class="contact-form__meet contact-form__meet--dark" :disabled="loading || poll.state.value === 'waiting'" :aria-expanded="!!meetStep" @click="openMeet">
            <v-icon icon="mdi-video-outline" />
            Request a Google Meet
            <v-icon :icon="meetStep ? 'mdi-chevron-up' : 'mdi-chevron-down'" />
          </button>

          <div v-if="meetStep" class="meet-choice" role="group" aria-label="Meeting type">
            <template v-if="meetStep === 'choose'">
              <p><strong>How would you like to meet?</strong></p>
              <button type="button" class="contact-form__meet" :class="{ 'btn-loading': busy === 'instant' }" :disabled="loading" @click="meetInstant">{{ busy === 'instant' ? 'Requesting meeting...' : 'Instant meeting (join now)' }}</button>
              <button type="button" class="contact-form__meet" :disabled="loading" @click="meetStep = 'schedule'">Schedule for later</button>
            </template>
            <template v-else>
              <label class="page-field">
                <span>Preferred date and time <i>*</i></span>
                <input v-model="form.dateTime" type="datetime-local">
              </label>
              <button type="button" class="contact-form__meet" :class="{ 'btn-loading': busy === 'scheduled' }" :disabled="loading" @click="meetScheduled">{{ busy === 'scheduled' ? 'Scheduling...' : 'Confirm scheduled meeting' }}</button>
              <button type="button" class="contact-form__meet" :disabled="loading" @click="meetStep = 'choose'">Back</button>
            </template>
          </div>

          <FormFeedback :message="fbMessage" :type="fbType" @dismiss="clear" />
        </form>
</template>

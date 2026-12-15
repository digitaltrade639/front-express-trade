<script setup lang="ts">
import { submitContactEnquiry, requestInstantMeeting, requestScheduledMeeting } from '~/services/api'
import type { FormResponse } from '~/services/api'
const emptyForm = () => ({ name: '', email: '', phone: '', dateTime: '', message: '', website: '' })
const form = reactive(emptyForm())
const poll = useMeetingPoll()
const { visitorType } = useVisitorType()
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

const branches = [
  {
    name: 'City Head Office',
    address: ['Mehboob Plaza,', 'Evergreen Chowk,', 'Shastri Market, Raipur (Chhattisgarh) 492001'],
    mapQuery: 'Mehboob Plaza, Evergreen Chowk, Shastri Market, Raipur, Chhattisgarh 492001',
    phones: [
      { label: '0771-2234137', href: '+917712234137' },
      { label: '2226363', href: '+917712226363' },
    ],
  },
  {
    name: 'Phillips Lounge',
    description: 'Home Decorative Lighting Showroom',
    address: ['1st Floor, Mehboob Plaza,', 'Evergreen Chowk, Shastri Market,', 'Raipur (Chhattisgarh) 492001'],
    mapQuery: '1st Floor, Mehboob Plaza, Evergreen Chowk, Shastri Market, Raipur, Chhattisgarh 492001',
    phones: [
      { label: '0771-2234137', href: '+917712234137' },
      { label: '2226363', href: '+917712226363' },
    ],
  },
  {
    name: 'Ambience',
    description: 'Decorative Lighting Showroom',
    address: ['Beside Water Front, Opp. Telibandha Talab,', 'Telibandha, Raipur (Chhattisgarh) 492001'],
    mapQuery: 'Beside Water Front, Opposite Telibandha Talab, Telibandha, Raipur, Chhattisgarh 492001',
    phones: [{ label: '0771-9999999', href: '+917719999999' }],
  },
  {
    name: 'Godown',
    address: ['Behind Laxmi Timber,', 'Sardar Patel Timber Market, Bhanpuri,', 'Raipur (Chhattisgarh) 492001'],
    mapQuery: 'Behind Laxmi Timber, Sardar Patel Timber Market, Bhanpuri, Raipur, Chhattisgarh 492001',
    phones: [
      { label: '0771-4001049', href: '+917714001049' },
      { label: '4039514', href: '+917714039514' },
    ],
  },
]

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
  } catch (err: unknown) {
    fail(errorMessage(err))
  } finally {
    loading.value = false
    busy.value = ''
  }
}

const basePayload = () => ({ name: form.name, email: form.email, phone: form.phone, message: form.message })
const meetPayload = () => ({ ...basePayload(), ...(visitorType.value ? { visitor_type: visitorType.value } : {}) })

// "Send enquiry" button -> contact enquiry (email to the team)
function submit() {
  if (form.website) return
  return send('enquiry', () => submitContactEnquiry(basePayload()) as Promise<FormResponse>)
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

function getBranchDirectionsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

useSeoMeta({ title: 'Contact Us', description: 'Get in touch with Express Tradecom for product and project enquiries.' })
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
          <a class="contact-method" href="mailto:digital@etplraipur.in">
            <span class="contact-method__icon"><v-icon icon="mdi-email-outline" /></span>
            <span class="contact-method__label">Support email</span>
            <strong>digital@etplraipur.in</strong>
            <span class="contact-method__action">Send an email <v-icon icon="mdi-arrow-top-right" /></span>
          </a>

          <a class="contact-method" href="tel:+917771009094">
            <span class="contact-method__icon"><v-icon icon="mdi-phone-outline" /></span>
            <span class="contact-method__label">Customer support</span>
            <strong>+91 77710 09094</strong>
            <span class="contact-method__action">Call our team <v-icon icon="mdi-arrow-top-right" /></span>
          </a>
        </div>

        <section class="contact-office" aria-labelledby="contact-office-title">
          <div class="contact-office__details">
            <p class="contact-office__eyebrow"><v-icon icon="mdi-map-marker-outline" /> Visit us</p>
            <h3 id="contact-office-title">Registered office</h3>
            <p class="contact-office__address">
              <strong>Express Tradecom Private Limited</strong>
              GST Tower, Opp. Agrasen Bhawan, Electrical Market,<br>
              M.G. Road, Raipur (Chhattisgarh) - 492001
            </p>
            <div class="contact-office__numbers">
              <span>Office</span>
              <a href="tel:+917714228100">(0771) 4228100</a>
              <a href="tel:+917712234137">(0771) 2234137</a>
              <a href="tel:+917713294558">(0771) 3294558</a>
              <a href="tel:+917714038137">(0771) 4038137</a>
            </div>
            <p class="contact-office__extra">Fax: <a href="tel:+917714024007">(0771) 4024007</a></p>
            <p class="contact-office__extra">Additional contact: <a href="tel:+919389408114">+91 93894 08114</a></p>
            <a class="contact-office__directions" href="https://maps.app.goo.gl/qZE6R3H5CwA7JMyd9" target="_blank" rel="noopener noreferrer">
              Open in Google Maps <v-icon icon="mdi-arrow-top-right" aria-hidden="true" />
            </a>
            <nav class="contact-office__socials" aria-label="Social media">
              <span>Follow us</span>
              <a href="https://www.instagram.com/express_tradecom_pvt_ltd_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <v-icon icon="mdi-instagram" aria-hidden="true" />
              </a>
              <a href="https://www.linkedin.com/company/express-tradecom-private-limited/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <v-icon icon="mdi-linkedin" aria-hidden="true" />
              </a>
            </nav>
          </div>
          <div class="contact-office__map">
            <iframe
              title="Map to Express Tradecom Private Limited, Raipur"
              src="https://maps.google.com/maps?q=GST+Tower%2C+Opp.+Agrasen+Bhawan%2C+Electrical+Market%2C+M.G.+Road%2C+Raipur%2C+Chhattisgarh+492001&output=embed"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen
            ></iframe>
          </div>
        </section>
      </div>

      <div class="page-form contact-form">
        <div class="page-form__heading">
          <span><v-icon icon="mdi-message-text-outline" /></span>
          <div>
            <h2>Send an enquiry</h2>
            <p>Share a few details and we’ll be in touch.</p>
          </div>
        </div>

        <form id="enquiry" ref="formEl" class="page-form__fields" :class="{ 'form-busy': loading }" :aria-busy="loading" @submit.prevent="submit">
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
            <span>How can we help? <i>*</i></span>
            <textarea v-model="form.message" rows="4" maxlength="2000" placeholder="Tell us about your product or project requirement" required></textarea>
          </label>

          <button :disabled="loading" class="info-button page-form__submit" :class="{ 'btn-loading': busy === 'enquiry' }">
            {{ busy === 'enquiry' ? 'Sending...' : 'Send enquiry' }}
            <v-icon :icon="loading ? 'mdi-loading' : 'mdi-arrow-right'" />
          </button>
          <button type="button" class="contact-form__meet" :disabled="loading || poll.state.value === 'waiting'" :aria-expanded="!!meetStep" @click="openMeet">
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
          <MeetingStatusPanel :state="poll.state.value" :meet-link="poll.meetLink.value" :message="poll.message.value" :wait-seconds="poll.waitSeconds.value" />
        </form>

      </div>
    </section>

    <section class="branch-locations info-shell" aria-labelledby="branch-locations-title">
      <div class="branch-locations__heading">
        <p class="info-eyebrow"><span></span> Find us in Raipur</p>
        <h2 id="branch-locations-title">Branch <strong>Location</strong></h2>
      </div>
      <div class="branch-locations__grid">
        <article v-for="branch in branches" :key="branch.name" class="branch-location-card">
          <span class="branch-location-card__icon"><v-icon icon="mdi-map-marker-outline" aria-hidden="true" /></span>
          <h3>{{ branch.name }}</h3>
          <p v-if="branch.description" class="branch-location-card__description">{{ branch.description }}</p>
          <address>
            <span v-for="line in branch.address" :key="line">{{ line }}</span>
          </address>
          <div class="branch-location-card__phones">
            <v-icon icon="mdi-phone" aria-hidden="true" />
            <template v-for="(phone, index) in branch.phones" :key="phone.href">
              <a :href="`tel:${phone.href}`">{{ phone.label }}</a><span v-if="index < branch.phones.length - 1">, </span>
            </template>
          </div>
          <a
            v-if="branch.name !== 'Godown'"
            class="branch-location-card__directions"
            :href="getBranchDirectionsUrl(branch.mapQuery)"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`Get directions to ${branch.name}`"
          >
            Get directions <v-icon icon="mdi-arrow-top-right" aria-hidden="true" />
          </a>
        </article>
      </div>
    </section>
  </div>
</template>

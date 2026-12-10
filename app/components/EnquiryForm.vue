<script setup lang="ts">
import { submitProductEnquiry } from '~/services/api'
import type { FormResponse } from '~/services/api'
const props = defineProps<{ productSlug: string }>()
const loading = ref(false)
const { message: fbMessage, type: fbType, ok, fail, clear } = useFormFeedback()
const meetingPoll = useMeetingPoll()
onMounted(() => meetingPoll.resume())
const form = reactive({ name: '', email: '', phone: '', method: 'Call', dateTime: '', message: '', website: '' })
function updatePhone(event: Event) {
  const input = event.target as HTMLInputElement
  const digits = input.value.replace(/\D/g, '').slice(0, 10)
  input.value = digits
  form.phone = digits
}

async function submit() {
  if (form.website) return
  loading.value = true
  clear()
  try {
    const response = await submitProductEnquiry({
      product: props.productSlug,
      name: form.name,
      email: form.email,
      phone: form.phone,
      preferred_contact: form.method.toLowerCase().replace(' ', '_'),
      callback_at: form.method !== 'Email' && form.dateTime ? new Date(form.dateTime).toISOString() : null,
      message: form.message
    })
    const result = response as FormResponse
    ok(result.message)
    trackEvent('enquiry_success', { form: 'product_enquiry', product: props.productSlug })
    const meeting = result.data?.meeting
    // Only live Google Meet enquiries (no callback_at) return a `meeting` to poll.
    if (meeting?.poll_url?.startsWith('/api/v1/meetings/')) meetingPoll.start(meeting)
    Object.assign(form, { name: '', email: '', phone: '', method: 'Call', dateTime: '', message: '', website: '' })
  } catch {
    fail('We could not submit your enquiry. Please try again.')
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <form class="mt-5 grid gap-4" @submit.prevent="submit">
    <input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">
    <label class="text-sm font-medium">Name<input v-model="form.name" class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3" required></label>
    <label class="text-sm font-medium">Email<input v-model="form.email" type="email" pattern="[^@\s]+@[^@\s]+\.[^@\s]+" maxlength="254" title="Enter an email address like test@gmail.com." class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3" required></label>
    <label class="text-sm font-medium">WhatsApp / contact number<input :value="form.phone" type="tel" inputmode="numeric" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Enter exactly 10 digits." class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3" @input="updatePhone" required></label>
    <fieldset><legend class="text-sm font-medium">Preferred contact method</legend><div class="mt-2 flex gap-3 text-sm"><label v-for="method in ['Call','Email','Google Meet']" :key="method"><input v-model="form.method" type="radio" :value="method" class="mr-1">{{ method }}</label></div></fieldset>
    <label v-if="form.method !== 'Email'" class="text-sm font-medium">Preferred date and time<input v-model="form.dateTime" type="datetime-local" class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3"></label>
    <label class="text-sm font-medium">Requirement<textarea v-model="form.message" rows="3" class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3"></textarea></label>
    <button type="submit" :disabled="loading" class="rounded-lg bg-brand-red px-5 py-4 font-semibold text-white">{{ loading ? 'Submitting...' : 'Submit Enquiry' }}</button>
    <FormFeedback :message="fbMessage" :type="fbType" @dismiss="clear" />
    <MeetingStatusPanel :state="meetingPoll.state.value" :meet-link="meetingPoll.meetLink.value" :message="meetingPoll.message.value" :wait-seconds="meetingPoll.waitSeconds.value" />
  </form>
</template>

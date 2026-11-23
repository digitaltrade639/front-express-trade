<script setup lang="ts">
import { submitProductEnquiry } from '~/services/api'
const props = defineProps<{ productName: string; productId: string }>()
const loading = ref(false)
const status = ref('')
const form = reactive({ name: '', email: '', phone: '', method: 'Call', dateTime: '', message: '', website: '' })
async function submit() {
  if (form.website) return
  loading.value=true
  status.value=''
  try {
    const response = await submitProductEnquiry({ ...form, productName: props.productName, productId: props.productId })
    status.value=response.message
  } catch {
    status.value='We could not submit your enquiry. Please try again.'
  } finally { loading.value=false }
}
</script>
<template>
  <form class="mt-5 grid gap-4" @submit.prevent="submit">
    <input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">
    <label class="text-sm font-medium">Name<input v-model="form.name" class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3" required></label>
    <label class="text-sm font-medium">Email<input v-model="form.email" type="email" class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3" required></label>
    <label class="text-sm font-medium">WhatsApp / contact number<input v-model="form.phone" type="tel" class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3" required></label>
    <fieldset><legend class="text-sm font-medium">Preferred contact method</legend><div class="mt-2 flex gap-3 text-sm"><label v-for="method in ['Call','Email','Google Meet']" :key="method"><input v-model="form.method" type="radio" :value="method" class="mr-1">{{ method }}</label></div></fieldset>
    <label v-if="form.method !== 'Email'" class="text-sm font-medium">Preferred date and time<input v-model="form.dateTime" type="datetime-local" class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3"></label>
    <label class="text-sm font-medium">Requirement<textarea v-model="form.message" rows="3" class="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-3"></textarea></label>
    <button type="submit" :disabled="loading" class="rounded-lg bg-brand-red px-5 py-4 font-semibold text-white">{{ loading ? 'Submitting...' : 'Submit Enquiry' }}</button>
    <p v-if="status" role="status" class="text-sm text-brand-dark">{{ status }}</p>
  </form>
</template>

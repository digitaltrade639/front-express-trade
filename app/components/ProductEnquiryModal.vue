<script setup lang="ts">
import { submitProductEnquiry } from '~/services/api'
import type { FormResponse } from '~/services/api'

const { target, markEnquired, close } = useProductEnquiry()
const { visitorType } = useVisitorType()
const { message: fbMessage, type: fbType, ok, fail, clear } = useFormFeedback()

const loading = ref(false)
const done = ref(false)
const form = reactive({ name: '', email: '', phone: '', method: 'call', message: '', website: '' })
const first = ref<HTMLInputElement | null>(null)
const card = ref<HTMLElement | null>(null)
const overlay = ref<HTMLElement | null>(null)

// Embed URL for the product's YouTube link (any format); null when the product has no valid video.
const videoEmbed = computed(() => {
  const id = youtubeId(target.value?.youtubeUrl)
  return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&enablejsapi=1&controls=0&disablekb=1&fs=0&modestbranding=1&iv_load_policy=3&cc_load_policy=0&showinfo=0&rel=0&playsinline=1&loop=1&playlist=${id}` : null
})

// Autoplay must start muted to be allowed; the modal opens from a user click, so we can unmute right after load.
function unmuteVideo(e: Event) {
  const win = (e.target as HTMLIFrameElement).contentWindow
  if (!win) return
  const send = (func: string, args: unknown[] = []) => win.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
  setTimeout(() => { send('unMute'); send('setVolume', [100]); send('playVideo') }, 600)
}

watch(target, async (p) => {
  if (!import.meta.client) return
  document.body.style.overflow = p ? 'hidden' : ''
  if (p) {
    clear()
    done.value = false
    await nextTick()
    // Always start at the top (header + video); focusing the field must not scroll the modal down to it.
    card.value?.scrollTo(0, 0)
    overlay.value?.scrollTo(0, 0)
    first.value?.focus({ preventScroll: true })
  }
})
onBeforeUnmount(() => { if (import.meta.client) document.body.style.overflow = '' })

function updatePhone(event: Event) {
  const input = event.target as HTMLInputElement
  const digits = input.value.replace(/\D/g, '').slice(0, 10)
  input.value = digits
  form.phone = digits
}

async function submit() {
  const product = target.value
  if (!product || form.website || loading.value) return
  loading.value = true
  clear()
  try {
    const res = await submitProductEnquiry({
      product: product.slug,
      name: form.name,
      email: form.email,
      phone: form.phone,
      preferred_contact: form.method,
      message: form.message,
      ...(visitorType.value ? { visitor_type: visitorType.value } : {})
    }) as FormResponse
    ok(res.message)
    trackEvent('enquiry_success', { form: 'product_enquiry', product: product.slug })
    markEnquired(product.slug)
    done.value = true
    Object.assign(form, { name: '', email: '', phone: '', method: 'call', message: '', website: '' })
    // Let the success state show for a moment, then open the product.
    await new Promise(r => setTimeout(r, 1100))
    const path = productPath(product)
    close()
    await navigateTo(path)
  }
  catch (err: unknown) {
    const e = err as { statusCode?: number; data?: { message?: string; errors?: Record<string, string[]> | null } }
    const firstError = e.data?.errors ? Object.values(e.data.errors).flat()[0] : ''
    fail(e.statusCode === 429 ? 'Too many requests. Please try again later.' : firstError || e.data?.message || 'We could not submit your enquiry. Please try again.')
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="pem">
      <div v-if="target" ref="overlay" class="pem" role="dialog" aria-modal="true" aria-labelledby="pem-title" @keydown.esc="close" @click.self="!loading && close()">
        <div ref="card" class="pem__card">
          <div v-if="done" class="pem__done" role="status">
            <span class="pem__tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
            <h3>Thank you!</h3>
            <p>{{ fbMessage }}</p>
            <p class="pem__hint">Opening {{ target.name }}...</p>
          </div>

          <template v-else>
            <header class="pem__head">
              <img :src="target.image" :alt="target.name" width="56" height="56">
              <div class="pem__headtext">
                <p class="pem__kicker">Product enquiry</p>
                <h2 id="pem-title">{{ target.name }}</h2>
                <p class="pem__cat">{{ target.category }}</p>
              </div>
              <button type="button" class="pem__close" aria-label="Close" :disabled="loading" @click="close"><v-icon icon="mdi-close" /></button>
            </header>

            <div v-if="videoEmbed" class="pem__video" aria-hidden="true">
              <iframe :src="videoEmbed" :title="`${target.name} video`" tabindex="-1" allow="autoplay; encrypted-media" @load="unmuteVideo" referrerpolicy="strict-origin-when-cross-origin"></iframe>
            </div>

            <div class="pem__body">
              <p class="pem__lead">Share your details to view the full product information. Our team will get in touch.</p>

              <form class="pem__form" :class="{ 'form-busy': loading }" :aria-busy="loading" @submit.prevent="submit">
                <input v-model="form.website" class="pem__trap" tabindex="-1" aria-hidden="true" autocomplete="off">
                <label>Name <i>*</i><input ref="first" v-model="form.name" autocomplete="name" maxlength="120" placeholder="Your full name" required></label>
                <div class="pem__row">
                  <label>Email <i>*</i><input v-model="form.email" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" pattern="[^@\s]+@[^@\s]+\.[^@\s]+" title="Enter an email address like test@gmail.com." required></label>
                  <label>Phone <i>*</i><input :value="form.phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="10-digit number" pattern="[0-9]{10}" minlength="10" maxlength="10" title="Enter exactly 10 digits." required @input="updatePhone"></label>
                </div>
                <fieldset class="pem__method">
                  <legend>How should we contact you?</legend>
                  <label><input v-model="form.method" type="radio" value="call"> <span><v-icon icon="mdi-phone-outline" /> Call</span></label>
                  <label><input v-model="form.method" type="radio" value="email"> <span><v-icon icon="mdi-email-outline" /> Email</span></label>
                </fieldset>
                <label>Requirement<textarea v-model="form.message" rows="3" maxlength="2000" placeholder="Quantity, project type or any questions (optional)"></textarea></label>

                <FormFeedback :message="fbMessage" :type="fbType" @dismiss="clear" />
                <button class="pem__submit" :class="{ 'btn-loading': loading }" :disabled="loading">
                  {{ loading ? 'Sending...' : 'Submit & view product' }} <v-icon icon="mdi-arrow-right" />
                </button>
              </form>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.pem { position: fixed; inset: 0; z-index: 3000; display: grid; place-items: center; padding: 16px; background: rgba(15, 15, 18, .6); backdrop-filter: blur(6px); overflow-y: auto; }
.pem__card { position: relative; width: min(760px, 100%); margin: auto; overflow: hidden; border-radius: 24px; background: #fff; box-shadow: 0 40px 100px rgba(0, 0, 0, .4); }

/* 1. Header */
.pem__head { display: flex; align-items: center; gap: 14px; padding: 18px 20px; border-bottom: 1px solid #eef0f2; }
.pem__head img { flex: none; width: 56px; height: 56px; border-radius: 14px; object-fit: cover; background: #f3f4f6; }
.pem__headtext { min-width: 0; flex: 1; }
.pem__kicker { margin: 0; color: var(--brand-red); font-size: 11px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
.pem__head h2 { margin: 2px 0 0; color: #17181a; font-size: 20px; font-weight: 780; line-height: 1.25; }
.pem__cat { margin: 2px 0 0; color: #77736f; font-size: 13px; }
.pem__close { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #f3f4f6; color: #4b5563; cursor: pointer; transition: background .15s, transform .15s; }
.pem__close:hover:not(:disabled) { background: #e5e7eb; transform: rotate(90deg); }

/* 2. Full-width video (YouTube UI cropped out, not clickable) */
.pem__video { position: relative; aspect-ratio: 16 / 9; container-type: size; overflow: hidden; background: #000; }
.pem__video iframe { position: absolute; top: 50%; left: 50%; width: max(100cqw, 177.78cqh); height: max(100cqh, 56.25cqw); border: 0; pointer-events: none; transform: translate(-50%, -50%) scale(1.35); }

/* 3. Form */
.pem__body { padding: 20px 22px 24px; }
.pem__lead { margin: 0; color: #6b7076; font-size: 14px; line-height: 1.6; }
.pem__form { display: grid; gap: 14px; margin-top: 16px; }
.pem__form label, .pem__method legend { display: block; color: #33383d; font-size: 12.5px; font-weight: 700; }
.pem__form label i { color: var(--brand-red); font-style: normal; }
.pem__form input:not([type='radio']), .pem__form textarea { width: 100%; margin-top: 6px; padding: 12px 14px; border: 1.5px solid #e6e8eb; border-radius: 12px; background: #f8f9fa; color: #252525; font: inherit; font-size: 14.5px; transition: border-color .15s, background .15s, box-shadow .15s; }
.pem__form textarea { resize: vertical; min-height: 84px; }
.pem__form input::placeholder, .pem__form textarea::placeholder { color: #a3a8ad; font-weight: 400; }
.pem__form input:not([type='radio']):focus, .pem__form textarea:focus { border-color: var(--brand-red); background: #fff; outline: 0; box-shadow: 0 0 0 4px rgba(var(--brand-red-rgb), .12); }
.pem__row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pem__method { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 0; padding: 0; border: 0; }
.pem__method legend { width: 100%; margin-bottom: 8px; padding: 0; }
.pem__method label { position: relative; }
.pem__method input { position: absolute; opacity: 0; }
.pem__method span { display: inline-flex; align-items: center; gap: 6px; padding: 9px 18px; border: 1.5px solid #e6e8eb; border-radius: 999px; background: #fff; font-weight: 650; cursor: pointer; transition: all .15s; }
.pem__method span:hover { border-color: #cfd3d7; }
.pem__method input:checked + span { border-color: var(--brand-red); background: var(--brand-red-tint); color: var(--brand-red-dark); }
.pem__method input:focus-visible + span { outline: 3px solid rgba(var(--brand-red-rgb), .2); }
.pem__trap { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.pem__submit { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; margin-top: 4px; border: 0; border-radius: 14px; background: linear-gradient(135deg, var(--brand-red), var(--brand-red-dark)); color: #fff; font: inherit; font-size: 15px; font-weight: 750; cursor: pointer; box-shadow: 0 10px 24px rgba(var(--brand-red-rgb), .28); transition: transform .15s, box-shadow .15s; }
.pem__submit:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 14px 30px rgba(var(--brand-red-rgb), .36); }
.pem__done { display: grid; justify-items: center; padding: 56px 26px 44px; text-align: center; }
.pem__done h3 { margin: 16px 0 6px; font-size: 26px; font-weight: 780; }
.pem__done p { margin: 0; color: #5b6168; font-size: 14.5px; }
.pem__hint { margin-top: 14px !important; color: #9aa0a6 !important; font-size: 13px !important; }
.pem__tick { display: grid; place-items: center; width: 68px; height: 68px; border-radius: 50%; background: #16a34a; animation: pem-pop .45s cubic-bezier(.2, 1.4, .4, 1); }
.pem__tick svg { width: 34px; height: 34px; fill: none; stroke: #fff; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.pem__tick path { stroke-dasharray: 30; stroke-dashoffset: 30; animation: pem-draw .45s .2s ease forwards; }
.pem-enter-active, .pem-leave-active { transition: opacity .2s ease; }
.pem-enter-active .pem__card, .pem-leave-active .pem__card { transition: transform .25s cubic-bezier(.2, .9, .3, 1.1); }
.pem-enter-from, .pem-leave-to { opacity: 0; }
.pem-enter-from .pem__card { transform: translateY(24px) scale(.97); }
@keyframes pem-pop { from { transform: scale(.3); } to { transform: scale(1); } }
@keyframes pem-draw { to { stroke-dashoffset: 0; } }
@media (max-width: 600px) {
  /* Phones: bottom sheet; header stays pinned while the rest scrolls. */
  .pem { place-items: end stretch; padding: 0; }
  .pem__card { width: 100%; margin: 0; max-height: 94vh; max-height: 94dvh; overflow-y: auto; overscroll-behavior: contain; border-radius: 24px 24px 0 0; }
  .pem__head { position: sticky; top: 0; z-index: 2; padding: 14px 14px; background: #fff; }
  .pem__head img { width: 46px; height: 46px; }
  .pem__head h2 { font-size: 17px; }
  .pem__body { padding: 16px 16px calc(20px + env(safe-area-inset-bottom)); }
  .pem__row { grid-template-columns: 1fr; }
  .pem__form input:not([type='radio']), .pem__form textarea { padding: 13px 14px; font-size: 16px; } /* 16px stops iOS zooming into the field */
  .pem__method label { flex: 1; }
  .pem__method span { justify-content: center; width: 100%; padding: 12px 10px; }
  .pem-enter-from .pem__card, .pem-leave-to .pem__card { transform: translateY(100%); }
}
@media (prefers-reduced-motion: reduce) { .pem *, .pem-enter-active, .pem-leave-active { animation: none !important; transition: none !important; } .pem__tick path { stroke-dashoffset: 0; } }
</style>

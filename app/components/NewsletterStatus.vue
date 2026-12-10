<script setup lang="ts">
import { confirmNewsletter, unsubscribeNewsletter } from '~/services/api'

const props = defineProps<{ action: 'confirm' | 'unsubscribe'; token: string }>()
const isConfirm = props.action === 'confirm'

useHead({ title: isConfirm ? 'Confirm subscription' : 'Unsubscribe', meta: [{ name: 'robots', content: 'noindex' }] })
const state = ref<'loading' | 'success' | 'error'>('loading')
const message = ref('')

// Confetti is generated only after a successful confirm (client-side), so there's no SSR mismatch.
const colors = ['#e30613', '#16a34a', '#f5b301', '#2563eb', '#ec4899', '#1f1f1f']
const confetti = Array.from({ length: 36 }, (_, i) => ({
  left: Math.round(Math.random() * 100),
  delay: +(Math.random() * 0.8).toFixed(2),
  dur: +(2.4 + Math.random() * 1.8).toFixed(2),
  size: 6 + Math.round(Math.random() * 6),
  drift: Math.round(Math.random() * 120 - 60),
  color: colors[i % colors.length],
  round: i % 3 === 0
}))

// Confirm on the client only (POST), so link pre-fetchers / email scanners can't confirm for the visitor.
onMounted(async () => {
  try {
    const response = isConfirm ? await confirmNewsletter(props.token) : await unsubscribeNewsletter(props.token)
    message.value = response.message || (isConfirm ? 'Your subscription is confirmed. Thank you!' : 'You have been unsubscribed.')
    state.value = 'success'
    if (isConfirm) trackEvent('newsletter_confirmed')
  } catch (err: unknown) {
    const data = (err as { data?: { message?: string } })?.data
    message.value = data?.message || isConfirm ? 'We could not confirm your subscription. Please try again.' : 'We could not unsubscribe you. Please try again.'
    state.value = 'error'
  }
})
</script>

<template>
  <section class="nc">
    <div v-if="state === 'success' && isConfirm" class="nc__confetti" aria-hidden="true">
      <i
        v-for="(c, i) in confetti" :key="i"
        :class="{ 'is-round': c.round }"
        :style="{ left: c.left + '%', width: c.size + 'px', height: (c.round ? c.size : c.size * 1.6) + 'px', background: c.color, animationDelay: c.delay + 's', animationDuration: c.dur + 's', '--drift': c.drift + 'px' }"
      />
    </div>
    <div class="nc__card" :class="[`nc__card--${state}`, { 'nc__card--bye': !isConfirm && state === 'success' }]" :aria-busy="state === 'loading'">
      <div v-if="state === 'success' && isConfirm" class="nc__mail" aria-hidden="true">
        <svg viewBox="0 0 160 120">
          <ellipse class="nc__shadow" cx="80" cy="112" rx="46" ry="5" />
          <g class="nc__envelope">
            <rect x="24" y="36" width="112" height="70" rx="8" fill="#fff" stroke="#e5e5e5" stroke-width="2" />
            <path d="M24 44l56 38 56-38" fill="none" stroke="#d4d4d4" stroke-width="2" stroke-linejoin="round" />
            <path class="nc__flap" d="M24 44l56 38 56-38v-4a8 8 0 0 0-8-8H32a8 8 0 0 0-8 8z" fill="#fde8ea" />
            <circle cx="124" cy="40" r="18" fill="#16a34a" />
            <path class="nc__draw" d="M115 40.5l6 6 11-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          </g>
        </svg>
        <span class="nc__spark nc__spark--1" /><span class="nc__spark nc__spark--2" /><span class="nc__spark nc__spark--3" />
      </div>
      <div v-else-if="state === 'success'" class="nc__mail nc__mail--bye" aria-hidden="true">
        <svg viewBox="0 0 160 120">
          <ellipse class="nc__shadow" cx="80" cy="112" rx="46" ry="5" />
          <g class="nc__envelope nc__envelope--bye">
            <rect x="24" y="36" width="112" height="70" rx="8" fill="#fff" stroke="#e5e5e5" stroke-width="2" />
            <path d="M24 44l56 38 56-38" fill="none" stroke="#d4d4d4" stroke-width="2" stroke-linejoin="round" />
            <path d="M24 44l56 38 56-38v-4a8 8 0 0 0-8-8H32a8 8 0 0 0-8 8z" fill="#e8f6ec" />
            <circle cx="124" cy="40" r="18" fill="#16a34a" />
            <path class="nc__draw" d="M115 40.5l6 6 11-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          </g>
        </svg>
      </div>
      <div v-else class="nc__icon" aria-hidden="true">
        <span v-if="state === 'loading'" class="nc__spinner" />
        <svg v-else viewBox="0 0 24 24"><path class="nc__draw" d="M7 7l10 10M17 7L7 17" /></svg>
      </div>

      <p class="nc__kicker">{{ isConfirm ? 'Newsletter' : 'Unsubscribe' }}</p>
      <h1 class="nc__title">
        <template v-if="state === 'loading'">{{ isConfirm ? 'Confirming your subscription…' : 'Unsubscribing you…' }}</template>
        <template v-else-if="state === 'success'">{{ isConfirm ? "You're subscribed!" : "You're unsubscribed" }}</template>
        <template v-else>{{ isConfirm ? 'Confirmation failed' : 'Unsubscribe failed' }}</template>
      </h1>
      <p v-if="state !== 'loading'" class="nc__text" :role="state === 'error' ? 'alert' : 'status'">{{ message }}</p>
      <p v-else class="nc__text" role="status">Please wait a moment.</p>

      <div v-if="state !== 'loading'" class="nc__actions">
        <NuxtLink to="/" class="home-button">Visit Our Website</NuxtLink>
        <NuxtLink v-if="state === 'success' && isConfirm" to="/products" class="nc__link">Browse products →</NuxtLink>
        <NuxtLink v-else-if="state === 'success'" to="/#newsletter-signup" class="nc__link">Changed your mind? Subscribe again →</NuxtLink>
        <NuxtLink v-else to="/contact" class="nc__link">Contact us →</NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.nc { position: relative; overflow: hidden; display: grid; place-items: center; min-height: 0; padding: clamp(12px, 3vh, 40px) 16px; background: linear-gradient(180deg, #fafafa, #fff); }
.nc__card { position: relative; z-index: 1; width: 100%; max-width: 520px; padding: clamp(28px, 5vw, 48px) clamp(20px, 5vw, 44px); text-align: center; background: #fff; border: 1px solid #ececec; border-radius: 20px; box-shadow: 0 18px 50px rgba(0, 0, 0, .07); border-top: 4px solid #16a34a; }
.nc__card--error { border-top-color: var(--brand-red); }
.nc__envelope--bye { animation: nc-float 3s ease-in-out infinite, nc-drop .6s cubic-bezier(.2, 1.3, .4, 1) both; }
.nc__card--loading { border-top-color: #d4d4d4; }
.nc__icon { display: grid; place-items: center; width: 72px; height: 72px; margin: 0 auto 18px; border-radius: 50%; color: #fff; background: #16a34a; box-shadow: 0 0 0 10px rgba(22, 163, 74, .12); animation: nc-pop .45s cubic-bezier(.2, 1.4, .4, 1); }
.nc__card--error .nc__icon { background: var(--brand-red); box-shadow: 0 0 0 10px rgba(var(--brand-red-rgb), .12); }
.nc__card--loading .nc__icon { background: #f1f1f1; box-shadow: 0 0 0 10px #f7f7f7; animation: none; }
.nc__icon svg { width: 34px; height: 34px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.nc__draw { stroke-dasharray: 30; stroke-dashoffset: 30; animation: nc-draw .45s .2s ease forwards; }
.nc__spinner { width: 30px; height: 30px; border: 3px solid #d4d4d4; border-top-color: var(--brand-red); border-radius: 50%; animation: nc-spin .8s linear infinite; }
.nc__kicker { margin: 0 0 6px; font-size: 12px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: var(--brand-red); }
.nc__title { margin: 0; font-size: clamp(24px, 4vw, 32px); font-weight: 750; line-height: 1.2; color: #1f1f1f; }
.nc__text { margin: 12px auto 0; max-width: 40ch; font-size: 16px; line-height: 1.6; color: #5c5c5c; }
.nc__actions { display: flex; flex-direction: column; align-items: center; gap: 14px; margin-top: 28px; }
.nc__link { font-size: 15px; font-weight: 650; color: #1f1f1f; text-decoration: none; }
.nc__link:hover { color: var(--brand-red); }
.nc__confetti { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.nc__confetti i { position: absolute; top: -20px; border-radius: 2px; opacity: 0; animation: nc-fall linear 1 forwards; }
.nc__confetti i.is-round { border-radius: 50%; }
.nc__mail { position: relative; width: 150px; height: 112px; margin: -8px auto 14px; }
.nc__mail svg { width: 100%; height: 100%; overflow: visible; }
.nc__envelope { animation: nc-float 3s ease-in-out infinite, nc-drop .6s cubic-bezier(.2, 1.3, .4, 1) both; transform-origin: 80px 70px; }
.nc__shadow { fill: rgba(0, 0, 0, .12); animation: nc-shadow 3s ease-in-out infinite; transform-origin: 80px 112px; }
.nc__flap { transform-origin: 80px 44px; animation: nc-flap .6s .3s ease both; }
.nc__mail .nc__draw { animation-delay: .6s; }
.nc__spark { position: absolute; width: 10px; height: 10px; background: #f5b301; clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); animation: nc-twinkle 1.8s ease-in-out infinite; }
.nc__spark--1 { top: 4px; left: 6px; }
.nc__spark--2 { top: 30px; right: -6px; width: 14px; height: 14px; background: var(--brand-red); animation-delay: .5s; }
.nc__spark--3 { bottom: 14px; left: -4px; width: 8px; height: 8px; background: #16a34a; animation-delay: 1s; }
@keyframes nc-fall { 0% { opacity: 1; transform: translate3d(0, 0, 0) rotate(0); } 100% { opacity: 0; transform: translate3d(var(--drift), 105vh, 0) rotate(540deg); } }
@keyframes nc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes nc-drop { from { opacity: 0; transform: translateY(-30px) scale(.8); } to { opacity: 1; } }
@keyframes nc-shadow { 0%, 100% { transform: scaleX(1); opacity: 1; } 50% { transform: scaleX(.85); opacity: .6; } }
@keyframes nc-flap { from { transform: scaleY(-1); opacity: 0; } to { transform: scaleY(1); opacity: 1; } }
@keyframes nc-twinkle { 0%, 100% { transform: scale(.4) rotate(0); opacity: .3; } 50% { transform: scale(1.2) rotate(45deg); opacity: 1; } }
@keyframes nc-sway { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg) translateY(2px); } }
@keyframes nc-draw { to { stroke-dashoffset: 0; } }
@keyframes nc-pop { from { transform: scale(.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes nc-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .nc__icon, .nc__spinner, .nc__envelope, .nc__envelope--bye, .nc__shadow, .nc__flap, .nc__spark { animation: none; } .nc__confetti { display: none; } .nc__draw { animation: none; stroke-dashoffset: 0; } }
</style>

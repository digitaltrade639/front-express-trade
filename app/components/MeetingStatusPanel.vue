<script setup lang="ts">
import type { MeetingState } from '~/composables/useMeetingPoll'

const props = withDefaults(defineProps<{ state: MeetingState; meetLink: string; message: string; waitSeconds?: number; floating?: boolean }>(), { waitSeconds: 300, floating: false })

// Local ticking timer, only while waiting (purely visual; the server decides the real state).
const { notifyPermission, enableNotifications, startedAtMs } = useMeetingPoll()
const elapsed = ref(0)
let tick: ReturnType<typeof setInterval> | null = null
watch(() => props.state, (s) => {
  if (tick) { clearInterval(tick); tick = null }
  if (s === 'waiting') {
    // Measured from when the request started (kept across reloads), not from when this panel mounted.
    const update = () => { elapsed.value = startedAtMs.value ? Math.max(0, Math.floor((Date.now() - startedAtMs.value) / 1000)) : 0 }
    update()
    tick = setInterval(update, 1000)
  }
}, { immediate: true })
onBeforeUnmount(() => { if (tick) clearInterval(tick) })

const progress = computed(() => Math.min(100, (elapsed.value / Math.max(1, props.waitSeconds)) * 100))
const clock = computed(() => `${Math.floor(elapsed.value / 60)}:${String(elapsed.value % 60).padStart(2, '0')}`)
</script>

<template>
  <div v-if="state !== 'idle'" role="status" aria-live="polite" class="mp" :class="[`mp--${state}`, { 'mp--float': floating }]">
    <template v-if="state === 'waiting'">
      <div class="mp__row">
        <span class="mp__pulse" aria-hidden="true"><svg class="mp__logo" viewBox="0 0 87.5 72" aria-hidden="true"><path fill="#00832d" d="M49.5 36l8.53 9.75 11.47 7.33 2-17.02-2-16.64-11.69 6.44z"/><path fill="#0066da" d="M0 51.5V66c0 3.315 2.685 6 6 6h14.5l3-10.96-3-9.54-9.95-3z"/><path fill="#e94235" d="M20.5 0L0 20.5l10.55 3 9.95-3 2.95-9.41z"/><path fill="#2684fc" d="M20.5 20.5H0v31h20.5z"/><path fill="#00ac47" d="M82.6 8.68L69.5 19.42v33.66l13.16 10.79c1.97 1.54 4.85.135 4.85-2.37V11c0-2.535-2.945-3.925-4.91-2.32zM49.5 36v15.5h-29V72h43c3.315 0 6-2.685 6-6V53.08z"/><path fill="#ffba00" d="M63.5 0h-43v20.5h29V36l20-16.57V6c0-3.315-2.685-6-6-6z"/></svg></span>
        <div class="mp__text">
          <p class="mp__title">Preparing your meeting<span class="mp__dots" aria-hidden="true"><i></i><i></i><i></i></span></p>
          <p class="mp__sub">Our team is creating your Google Meet link. Keep this page open.</p>
        </div>
        <span class="mp__live"><b></b>LIVE</span>
      </div>
      <div class="mp__bar" aria-hidden="true"><span :style="{ width: progress + '%' }"></span></div>
      <p class="mp__time">Waiting {{ clock }}</p>
      <button v-if="notifyPermission === 'default'" type="button" class="mp__notify" @click="enableNotifications"><v-icon icon="mdi-bell-ring-outline" /> Notify me when the link is ready</button>
      <p v-else-if="notifyPermission === 'granted'" class="mp__notified"><v-icon icon="mdi-bell-check-outline" /> We will notify you here and in your browser, even if you leave this page.</p>
    </template>

    <template v-else-if="state === 'ready' && meetLink">
      <div class="mp__row">
        <span class="mp__check" aria-hidden="true"><svg class="mp__logo" viewBox="0 0 87.5 72" aria-hidden="true"><path fill="#00832d" d="M49.5 36l8.53 9.75 11.47 7.33 2-17.02-2-16.64-11.69 6.44z"/><path fill="#0066da" d="M0 51.5V66c0 3.315 2.685 6 6 6h14.5l3-10.96-3-9.54-9.95-3z"/><path fill="#e94235" d="M20.5 0L0 20.5l10.55 3 9.95-3 2.95-9.41z"/><path fill="#2684fc" d="M20.5 20.5H0v31h20.5z"/><path fill="#00ac47" d="M82.6 8.68L69.5 19.42v33.66l13.16 10.79c1.97 1.54 4.85.135 4.85-2.37V11c0-2.535-2.945-3.925-4.91-2.32zM49.5 36v15.5h-29V72h43c3.315 0 6-2.685 6-6V53.08z"/><path fill="#ffba00" d="M63.5 0h-43v20.5h29V36l20-16.57V6c0-3.315-2.685-6-6-6z"/></svg></span>
        <div class="mp__text">
          <p class="mp__title">Your Google Meet is ready</p>
          <p class="mp__sub">Click below to join the call.</p>
        </div>
      </div>
      <a :href="meetLink" target="_blank" rel="noopener noreferrer" class="mp__join">Join meeting</a>
    </template>

    <div v-else class="mp__row">
      <span class="mp__check mp__check--soft" aria-hidden="true"><v-icon :icon="state === 'closed' ? 'mdi-close' : 'mdi-email-fast-outline'" /></span>
      <p class="mp__title mp__title--plain">{{ message }}</p>
    </div>
  </div>
</template>

<style scoped>
.mp { border: 1px solid #ececef; border-radius: 14px; padding: 16px; background: linear-gradient(135deg, #fff, #fff5f5); box-shadow: 0 6px 20px rgba(var(--brand-red-rgb), .08); }
.mp--ready { background: linear-gradient(135deg, #fff, #f1fbf4); box-shadow: 0 6px 20px rgba(22, 163, 74, .12); }
.mp__row { display: flex; align-items: center; gap: 14px; }
.mp__text { flex: 1; min-width: 0; }
.mp__title { margin: 0; font-weight: 700; font-size: 15px; color: #1f2124; }
.mp__title--plain { font-weight: 600; }
.mp__sub { margin: 2px 0 0; font-size: 12.5px; color: #6b7076; }

.mp__pulse { position: relative; flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--brand-red); color: #fff; }
.mp__pulse::before, .mp__pulse::after { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 2px solid var(--brand-red); animation: mp-ring 1.8s ease-out infinite; }
.mp__pulse::after { animation-delay: .9s; }
@keyframes mp-ring { from { transform: scale(1); opacity: .6; } to { transform: scale(1.9); opacity: 0; } }

.mp__logo { width: 55%; height: auto; }
.mp__pulse, .mp__check:not(.mp__check--soft) { background: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, .15); }
.mp__pulse::before, .mp__pulse::after { border-color: #2684fc; }
.mp__dots { display: inline-flex; gap: 3px; margin-left: 4px; vertical-align: middle; }
.mp__dots i { width: 5px; height: 5px; border-radius: 50%; background: var(--brand-red); animation: mp-bounce 1.2s infinite ease-in-out; }
.mp__dots i:nth-child(2) { animation-delay: .15s; }
.mp__dots i:nth-child(3) { animation-delay: .3s; }
@keyframes mp-bounce { 0%, 80%, 100% { transform: translateY(0); opacity: .4; } 40% { transform: translateY(-5px); opacity: 1; } }

.mp__live { flex: none; display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px; border-radius: 999px; background: #fee9ea; color: var(--brand-red); font-size: 11px; font-weight: 800; letter-spacing: .08em; }
.mp__live b { width: 7px; height: 7px; border-radius: 50%; background: var(--brand-red); animation: mp-blink 1.2s infinite; }
@keyframes mp-blink { 50% { opacity: .2; } }

.mp__bar { height: 5px; margin-top: 14px; border-radius: 999px; background: #f0d9db; overflow: hidden; }
.mp__bar span { position: relative; display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--brand-red), var(--brand-red-light)); transition: width 1s linear; overflow: hidden; }
.mp__bar span::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .6), transparent); animation: mp-shimmer 1.4s infinite; }
@keyframes mp-shimmer { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
.mp__time { margin: 6px 0 0; font-size: 11.5px; color: #8a8f95; font-variant-numeric: tabular-nums; }

.mp__check { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #16a34a; color: #fff; animation: mp-pop .35s ease-out; }
.mp__check--soft { background: #eceef0; color: #5b6168; animation: none; }
@keyframes mp-pop { from { transform: scale(.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.mp__notify { display: inline-flex; align-items: center; gap: 6px; margin-top: 10px; padding: 8px 14px; border: 1.5px solid var(--brand-red); border-radius: 999px; background: #fff; color: var(--brand-red); font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; transition: background .2s, color .2s; }
.mp__notify:hover { background: var(--brand-red); color: #fff; }
.mp__notified { display: flex; align-items: center; gap: 6px; margin: 10px 0 0; color: #16a34a; font-size: 12.5px; font-weight: 600; }
.mp__join { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 14px; padding: 13px 18px; border-radius: 10px; background: #16a34a; color: #fff; font-weight: 700; text-decoration: none; transition: transform .15s, box-shadow .15s; }
.mp__join:hover { transform: translateY(-1px); box-shadow: 0 8px 18px rgba(22, 163, 74, .35); }

/* Compact version used inside the floating Meet card */
.mp--float { padding: 12px; border: 0; box-shadow: none; background: transparent; }
.mp--float .mp__row { gap: 10px; }
.mp--float .mp__pulse, .mp--float .mp__check { width: 34px; height: 34px; font-size: 18px; }
.mp--float .mp__title { font-size: 13.5px; line-height: 1.3; }
.mp--float .mp__sub { font-size: 11.5px; line-height: 1.35; }
.mp--float .mp__live { display: none; }
.mp--float .mp__bar { margin-top: 10px; height: 4px; }
.mp--float .mp__time { margin-top: 4px; font-size: 11px; }
.mp--float .mp__notify { margin-top: 8px; padding: 6px 10px; font-size: 12px; }
.mp--float .mp__notified { margin-top: 8px; font-size: 11.5px; line-height: 1.35; }
.mp--float .mp__join { margin-top: 10px; padding: 10px 14px; font-size: 13.5px; }

@media (prefers-reduced-motion: reduce) { .mp *, .mp *::before, .mp *::after { animation: none !important; } }
</style>

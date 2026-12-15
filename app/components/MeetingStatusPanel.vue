<script setup lang="ts">
import type { MeetingState } from '~/composables/useMeetingPoll'

const props = withDefaults(defineProps<{ state: MeetingState; meetLink: string; message: string; waitSeconds?: number }>(), { waitSeconds: 300 })

// Local ticking timer, only while waiting (purely visual; the server decides the real state).
const { notifyPermission, enableNotifications } = useMeetingPoll()
const elapsed = ref(0)
let tick: ReturnType<typeof setInterval> | null = null
watch(() => props.state, (s) => {
  if (tick) { clearInterval(tick); tick = null }
  if (s === 'waiting') {
    elapsed.value = 0
    tick = setInterval(() => { elapsed.value += 1 }, 1000)
  }
}, { immediate: true })
onBeforeUnmount(() => { if (tick) clearInterval(tick) })

const progress = computed(() => Math.min(100, (elapsed.value / Math.max(1, props.waitSeconds)) * 100))
const clock = computed(() => `${Math.floor(elapsed.value / 60)}:${String(elapsed.value % 60).padStart(2, '0')}`)
</script>

<template>
  <div v-if="state !== 'idle'" role="status" aria-live="polite" class="mp" :class="`mp--${state}`">
    <template v-if="state === 'waiting'">
      <div class="mp__row">
        <span class="mp__pulse" aria-hidden="true"><v-icon icon="mdi-video-outline" /></span>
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
        <span class="mp__check" aria-hidden="true"><v-icon icon="mdi-check" /></span>
        <div class="mp__text">
          <p class="mp__title">Your Google Meet is ready</p>
          <p class="mp__sub">Click below to join the call.</p>
        </div>
      </div>
      <a :href="meetLink" target="_blank" rel="noopener noreferrer" class="mp__join"><v-icon icon="mdi-video" /> Join meeting</a>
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

@media (prefers-reduced-motion: reduce) { .mp *, .mp *::before, .mp *::after { animation: none !important; } }
</style>

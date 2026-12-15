<script setup lang="ts">
// Site-wide notice for a live-meeting request: shows on every page except /contact (which has its own panel),
// so a visitor who leaves the form still sees when the Google Meet link is ready.
const route = useRoute()
const poll = useMeetingPoll()
const { state, meetLink } = poll

const dismissedLink = ref('')
const visible = computed(() => route.path !== '/contact')
const showReady = computed(() => visible.value && state.value === 'ready' && !!meetLink.value && dismissedLink.value !== meetLink.value)
const showWaiting = computed(() => visible.value && state.value === 'waiting')

onMounted(() => poll.resume())
</script>

<template>
  <Transition name="mt">
    <div v-if="showReady" class="mt mt--ready" role="alert">
      <span class="mt__icon"><v-icon icon="mdi-video" /></span>
      <div class="mt__text">
        <strong>Your Google Meet link is ready</strong>
        <small>Join the meeting you requested.</small>
      </div>
      <a :href="meetLink" target="_blank" rel="noopener noreferrer" class="mt__join" @click="dismissedLink = meetLink">Join</a>
      <button type="button" class="mt__x" aria-label="Dismiss" @click="dismissedLink = meetLink"><v-icon icon="mdi-close" /></button>
    </div>
    <NuxtLink v-else-if="showWaiting" to="/contact" class="mt mt--wait" role="status">
      <span class="mt__icon mt__icon--wait"><v-icon icon="mdi-video-outline" /></span>
      <div class="mt__text">
        <strong>Preparing your meeting...</strong>
        <small>We will tell you as soon as the link is ready.</small>
      </div>
    </NuxtLink>
  </Transition>
</template>

<style scoped>
.mt { position: fixed; left: 18px; bottom: 92px; z-index: 45; display: flex; align-items: center; gap: 12px; width: min(360px, calc(100vw - 36px)); padding: 12px 14px; border: 1px solid #e6e8eb; border-radius: 16px; background: #fff; color: #1f2124; text-decoration: none; box-shadow: 0 18px 44px rgba(0, 0, 0, .22); }
@media (min-width: 1024px) { .mt { bottom: 24px; left: 24px; } }
.mt--ready { border-color: #bbf7d0; }
.mt__icon { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: #16a34a; color: #fff; font-size: 21px; animation: mt-pop .4s ease-out; }
.mt__icon--wait { position: relative; background: var(--brand-red); animation: none; }
.mt__icon--wait::after { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 2px solid var(--brand-red); animation: mt-ring 1.8s ease-out infinite; }
.mt__text { display: grid; min-width: 0; flex: 1; }
.mt__text strong { font-size: 14px; font-weight: 750; }
.mt__text small { color: #6b7076; font-size: 12px; }
.mt__join { flex: none; padding: 9px 18px; border-radius: 999px; background: #16a34a; color: #fff; font-size: 13.5px; font-weight: 700; text-decoration: none; transition: background .2s; }
.mt__join:hover { background: #15803d; }
.mt__x { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 50%; background: transparent; color: #9aa0a6; cursor: pointer; }
.mt__x:hover { background: #f3f4f6; }
.mt-enter-active, .mt-leave-active { transition: opacity .25s, transform .3s cubic-bezier(.2, .9, .3, 1.1); }
.mt-enter-from, .mt-leave-to { opacity: 0; transform: translateY(14px); }
@keyframes mt-pop { from { transform: scale(.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes mt-ring { from { transform: scale(1); opacity: .6; } to { transform: scale(1.7); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .mt__icon, .mt__icon--wait::after { animation: none; } .mt-enter-active, .mt-leave-active { transition: none; } }
</style>

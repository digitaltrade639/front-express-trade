<script setup lang="ts">
// Site-wide Google Meet status (all pages, desktop and mobile): a small Meet icon above the WhatsApp button, bottom-right.
// Tapping it opens the full status card, which can be closed back to the icon.
const poll = useMeetingPoll()
const { state, meetLink, message, waitSeconds } = poll

const expanded = ref(false)
const show = computed(() => state.value === 'waiting' || (state.value === 'ready' && !!meetLink.value))
watch(show, (v) => { if (!v) expanded.value = false })

onMounted(() => poll.resume())
</script>

<template>
  <div v-if="show" class="mm">
    <Transition name="mt">
      <div v-if="expanded" class="mm__card" role="dialog" aria-label="Google Meet status">
        <button type="button" class="mm__x" aria-label="Close" @click="expanded = false"><v-icon icon="mdi-close" /></button>
        <MeetingStatusPanel floating :state="state" :meet-link="meetLink" :message="message" :wait-seconds="waitSeconds" />
      </div>
    </Transition>
    <button v-if="!expanded" type="button" class="mm__btn" :class="{ 'mm__btn--wait': state === 'waiting' }" :aria-label="state === 'ready' ? 'Google Meet link is ready' : 'Preparing your meeting'" @click="expanded = true">
      <svg viewBox="0 0 87.5 72" width="20" height="17" aria-hidden="true"><path fill="#00832d" d="M49.5 36l8.53 9.75 11.47 7.33 2-17.02-2-16.64-11.69 6.44z"/><path fill="#0066da" d="M0 51.5V66c0 3.315 2.685 6 6 6h14.5l3-10.96-3-9.54-9.95-3z"/><path fill="#e94235" d="M20.5 0L0 20.5l10.55 3 9.95-3 2.95-9.41z"/><path fill="#2684fc" d="M20.5 20.5H0v31h20.5z"/><path fill="#00ac47" d="M82.6 8.68L69.5 19.42v33.66l13.16 10.79c1.97 1.54 4.85.135 4.85-2.37V11c0-2.535-2.945-3.925-4.91-2.32zM49.5 36v15.5h-29V72h43c3.315 0 6-2.685 6-6V53.08z"/><path fill="#ffba00" d="M63.5 0h-43v20.5h29V36l20-16.57V6c0-3.315-2.685-6-6-6z"/></svg>
      <span v-if="state === 'ready'" class="mm__dot" aria-hidden="true"></span>
    </button>
  </div>
</template>

<style scoped>
/* Sits right above the floating WhatsApp / Enquiry buttons (2 x 38px + 10px gaps = 86px, then a 10px gap). */
.mm { position: fixed; right: 16px; bottom: 180px; z-index: 45; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
@media (min-width: 1024px) { .mm { right: 20px; bottom: 116px; } }
.mm__btn { position: relative; display: grid; place-items: center; width: 38px; height: 38px; padding: 0; border: 0; border-radius: 50%; background: #fff; cursor: pointer; box-shadow: 0 6px 16px rgba(0, 0, 0, .25); transition: transform .2s; }
/* Same hover grow as the WhatsApp button (.fab__btn). */
.mm__btn:hover { transform: scale(1.08); }
.mm__btn:focus-visible { outline: 3px solid rgba(var(--brand-red-rgb), .45); outline-offset: 4px; }
.mm__btn--wait::after { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 2px solid #2684fc; animation: mt-ring 1.8s ease-out infinite; }
.mm__dot { position: absolute; top: 0; right: 0; width: 11px; height: 11px; border: 2px solid #fff; border-radius: 50%; background: #16a34a; }
.mm__card { position: relative; width: min(270px, calc(100vw - 32px)); padding: 0; border-radius: 14px; background: #fff; box-shadow: 0 12px 32px rgba(0, 0, 0, .25); transform-origin: bottom right; }
.mm__x { position: absolute; top: 4px; right: 4px; z-index: 1; display: grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; background: transparent; color: #6b7076; font-size: 16px; cursor: pointer; }
.mm__card :deep(.mp) { padding-right: 28px; }
.mt-enter-active, .mt-leave-active { transition: opacity .25s, transform .3s cubic-bezier(.2, .9, .3, 1.1); }
.mt-enter-from, .mt-leave-to { opacity: 0; transform: translateY(14px); }
@keyframes mt-ring { from { transform: scale(1); opacity: .6; } to { transform: scale(1.7); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .mm__btn { transition: none; } .mm__btn--wait::after { animation: none; }.mt-enter-active, .mt-leave-active { transition: none; } }
</style>

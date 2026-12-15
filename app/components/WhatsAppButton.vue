<script setup lang="ts">
// Floating chat launcher: opens a small menu with "Chat on WhatsApp" and "Schedule a meeting".
const config = useRuntimeConfig()
const route = useRoute()
const number = computed(() => String(config.public.whatsappNumber || '').replace(/\D/g, ''))

const open = ref(false)
const root = ref<HTMLElement | null>(null)

const waHref = computed(() => {
  const text = 'Hi, I would like to know more about your products.'
  return `https://wa.me/${number.value}?text=${encodeURIComponent(text)}`
})

function toggle() { open.value = !open.value }
function close() { open.value = false }

function chatOnWhatsApp() {
  trackEvent('floating_whatsapp_click')
  close()
}

async function scheduleMeeting() {
  trackEvent('floating_meeting_click')
  close()
  if (route.path === '/contact') {
    document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  await navigateTo({ path: '/contact', hash: '#enquiry' })
}

function onDocClick(e: MouseEvent) {
  if (open.value && root.value && !root.value.contains(e.target as Node)) close()
}
function onKey(e: KeyboardEvent) { if (e.key === 'Escape') close() }
onMounted(() => { document.addEventListener('click', onDocClick); document.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { document.removeEventListener('click', onDocClick); document.removeEventListener('keydown', onKey) })
watch(() => route.fullPath, close)
</script>

<template>
  <div ref="root" class="fab" :class="{ 'is-open': open }">
    <Transition name="fab-pop">
      <div v-if="open" id="fab-menu" class="fab__menu" role="menu" aria-label="Contact options">
        <p class="fab__title">How can we help?</p>
        <p class="fab__sub">Pick the way that suits you best.</p>
        <a v-if="number" :href="waHref" target="_blank" rel="noopener noreferrer" class="fab__item fab__item--wa" role="menuitem" @click="chatOnWhatsApp">
          <span class="fab__icon"><v-icon icon="mdi-whatsapp" /></span>
          <span class="fab__text"><strong>Chat on WhatsApp</strong><small>Quick replies from our team</small></span>
          <v-icon icon="mdi-chevron-right" class="fab__go" aria-hidden="true" />
        </a>
        <button type="button" class="fab__item fab__item--meet" role="menuitem" @click="scheduleMeeting">
          <span class="fab__icon"><v-icon icon="mdi-calendar-clock-outline" /></span>
          <span class="fab__text"><strong>Schedule a meeting</strong><small>Book a call or video meeting</small></span>
          <v-icon icon="mdi-chevron-right" class="fab__go" aria-hidden="true" />
        </button>
      </div>
    </Transition>

    <button type="button" class="fab__btn" :aria-expanded="open" aria-controls="fab-menu" :aria-label="open ? 'Close contact options' : 'Talk to us'" @click="toggle">
      <span class="fab__btn-icon"><v-icon :icon="open ? 'mdi-close' : 'mdi-headset'" /></span>
      <span v-if="!open" class="fab__btn-label">Talk to us</span>
      <span v-if="!open" class="fab__dot" aria-hidden="true"></span>
    </button>
  </div>
</template>

<style scoped>
.fab { position: fixed; right: 18px; bottom: 92px; z-index: 40; display: flex; flex-direction: column; align-items: flex-end; gap: 12px; }
@media (min-width: 1024px) { .fab { right: 24px; bottom: 24px; } }
.fab__btn { position: relative; display: inline-flex; align-items: center; gap: 10px; height: 58px; padding: 0 22px 0 7px; border: 0; border-radius: 999px; background: linear-gradient(135deg, #2fd46f, #0fa958); color: #fff; font: inherit; font-size: 15px; font-weight: 800; letter-spacing: .01em; cursor: pointer; box-shadow: 0 14px 32px rgba(16, 169, 88, .5), 0 0 0 4px rgba(255, 255, 255, .9); transition: transform .2s, box-shadow .2s; animation: fab-bob 3.2s ease-in-out infinite; }
.fab__btn:hover { transform: translateY(-2px) scale(1.04); animation-play-state: paused; }
.fab__btn:focus-visible { outline: 3px solid rgba(16, 169, 88, .45); outline-offset: 5px; }
.fab__btn-icon { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #fff; color: #0fa958; font-size: 24px; }
.fab.is-open .fab__btn { width: 58px; padding: 0; justify-content: center; animation: none; background: linear-gradient(135deg, #2f3640, #16191d); box-shadow: 0 12px 28px rgba(15, 18, 24, .4), 0 0 0 4px rgba(255, 255, 255, .9); }
.fab.is-open .fab__btn-icon { background: transparent; color: #fff; }
.fab:not(.is-open) .fab__btn::before { content: ''; position: absolute; inset: 0; border-radius: 999px; background: #2fd46f; opacity: .45; animation: fab-ping 2s ease-out infinite; z-index: -1; }
.fab__dot { position: absolute; top: -3px; right: -3px; width: 16px; height: 16px; border: 2px solid #fff; border-radius: 50%; background: #ef4444; animation: fab-blink 1.6s ease-in-out infinite; }
.fab__menu { width: min(300px, calc(100vw - 36px)); padding: 16px; border-radius: 20px; background: #fff; box-shadow: 0 24px 60px rgba(0, 0, 0, .25); transform-origin: bottom right; }
.fab__title { margin: 0; color: #17181a; font-size: 17px; font-weight: 800; }
.fab__sub { margin: 2px 0 12px; color: #77736f; font-size: 13px; }
.fab__item { display: flex; align-items: center; gap: 12px; width: 100%; margin-top: 8px; padding: 11px 12px; border: 1.5px solid #eceef0; border-radius: 14px; background: #fff; color: #1f2124; font: inherit; text-align: left; text-decoration: none; cursor: pointer; transition: border-color .2s, background .2s, transform .2s; }
.fab__item:hover { transform: translateY(-1px); }
.fab__item--wa:hover { border-color: #25d366; background: #f0fdf4; }
.fab__item--meet:hover { border-color: var(--brand-red); background: var(--brand-red-tint); }
.fab__icon { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 12px; color: #fff; font-size: 22px; }
.fab__item--wa .fab__icon { background: #25d366; }
.fab__item--meet .fab__icon { background: var(--brand-red); }
.fab__text { display: grid; min-width: 0; flex: 1; }
.fab__text strong { font-size: 14.5px; font-weight: 700; }
.fab__text small { color: #77736f; font-size: 12px; }
.fab__go { color: #9aa0a6; }
.fab-pop-enter-active, .fab-pop-leave-active { transition: opacity .18s, transform .22s cubic-bezier(.2, .9, .3, 1.1); }
.fab-pop-enter-from, .fab-pop-leave-to { opacity: 0; transform: translateY(10px) scale(.94); }
@keyframes fab-ping { 0% { transform: scale(1); opacity: .45; } 80%, 100% { transform: scale(1.35, 1.6); opacity: 0; } }
@keyframes fab-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes fab-blink { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.25); } }
@media (max-width: 420px) { .fab__btn { height: 52px; padding-right: 18px; font-size: 14px; } .fab__btn-icon { width: 38px; height: 38px; font-size: 21px; } }
@media (prefers-reduced-motion: reduce) { .fab__btn, .fab__btn::before, .fab__dot { animation: none !important; } .fab__btn, .fab__item, .fab-pop-enter-active, .fab-pop-leave-active { transition: none; } }
</style>

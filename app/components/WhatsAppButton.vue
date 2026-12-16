<script setup lang="ts">
// Floating chat launcher: two separate buttons: WhatsApp and Enquiry.
const config = useRuntimeConfig()
const number = computed(() => String(config.public.whatsappNumber || '').replace(/\D/g, ''))

const waHref = computed(() => {
  const text = 'Hi, I would like to know more about your products.'
  return `https://wa.me/${number.value}?text=${encodeURIComponent(text)}`
})

function chatOnWhatsApp() {
  trackEvent('floating_whatsapp_click')
}

const enquiryModal = useContactEnquiryModal()
function openEnquiry() {
  trackEvent('floating_meeting_click')
  enquiryModal.open()
}
</script>

<template>
  <div class="fab">
    <a v-if="number" :href="waHref" target="_blank" rel="noopener noreferrer" class="fab__btn fab__btn--wa" aria-label="Chat on WhatsApp" title="Chat on WhatsApp" @click="chatOnWhatsApp">
      <svg class="fab__wa" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m0 1.67c2.2 0 4.26.86 5.82 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24M8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.86-.87 2.07 0 1.22.89 2.39 1 2.56.14.17 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.07-.1-.23-.16-.48-.27-.25-.14-1.47-.74-1.69-.82-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.15.17-.29.19-.54.07-.26-.13-1.06-.39-2.01-1.23-.74-.66-1.23-1.47-1.38-1.72-.12-.25-.01-.39.11-.5.11-.11.25-.29.37-.43s.17-.25.25-.41c.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.4-.42-.56-.43h-.48"/></svg>
    </a>
    <button type="button" class="fab__btn fab__btn--enquiry" aria-label="Enquiry" title="Enquiry" @click="openEnquiry">
      <v-icon icon="mdi-message-text" size="16" />
    </button>
  </div>
</template>

<style>
.fab { position: fixed; right: 16px; bottom: 84px; z-index: 40; display: flex; flex-direction: column; align-items: center; gap: 10px; }
@media (min-width: 1024px) { .fab { right: 20px; bottom: 20px; } }
.fab__btn { display: grid; place-items: center; width: 38px; height: 38px; padding: 0; border: 0; border-radius: 50%; background: var(--brand-red); color: #fff; font-size: 20px; cursor: pointer; text-decoration: none; box-shadow: 0 6px 16px rgba(0, 0, 0, .28); transition: transform .2s, background .2s; }
.fab__wa { width: 20px; height: 20px; }
.fab__btn.fab__btn--wa { background: #25d366; }
.fab__btn.fab__btn--wa:hover { background: #1ebe5b; }
.fab__btn.fab__btn--enquiry { background: #1a1a1a; }
.fab__btn.fab__btn--enquiry:hover { background: #000; }
.fab__btn:hover { background: var(--brand-red-dark); transform: scale(1.08); }
.fab__btn:focus-visible { outline: 3px solid rgba(var(--brand-red-rgb), .45); outline-offset: 4px; }
@media (max-width: 420px) { .fab__btn { width: 34px; height: 34px; } }
@media (prefers-reduced-motion: reduce) { .fab__btn { transition: none; } }
</style>

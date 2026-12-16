<script setup lang="ts">
const { isOpen, close } = useContactEnquiryModal()
const route = useRoute()

watch(isOpen, (v) => { if (import.meta.client) document.body.style.overflow = v ? 'hidden' : '' })
watch(() => route.fullPath, close)
onBeforeUnmount(() => { if (import.meta.client) document.body.style.overflow = '' })
</script>

<template>
  <Teleport to="body">
    <Transition name="cem">
      <div v-if="isOpen" class="cem" role="dialog" aria-modal="true" aria-labelledby="cem-title" @keydown.esc="close" @click.self="close">
        <div class="cem__card">
          <header class="cem__head">
            <div>
              <h2 id="cem-title">Send an enquiry</h2>
              <p>Share a few details and we’ll be in touch.</p>
            </div>
            <button type="button" class="cem__close" aria-label="Close" @click="close"><v-icon icon="mdi-close" /></button>
          </header>
          <div class="cem__body">
            <ContactEnquiryForm form-id="enquiry-modal" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cem { position: fixed; inset: 0; z-index: 3000; display: grid; place-items: center; padding: 16px; background: rgba(15, 15, 18, .6); backdrop-filter: blur(6px); overflow-y: auto; }
.cem__card { width: min(520px, 100%); max-height: calc(100dvh - 32px); margin: auto; overflow-y: auto; border-radius: 20px; background: #fff; box-shadow: 0 40px 100px rgba(0, 0, 0, .4); }
.cem__head { position: sticky; top: 0; z-index: 2; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 14px 20px; background: #fff; border-bottom: 1px solid #eef0f2; }
.cem__head h2 { margin: 0; color: #17181a; font-size: 20px; font-weight: 780; }
.cem__head p { margin: 2px 0 0; color: #77736f; font-size: 13px; }
.cem__close { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #f3f4f6; color: #4b5563; cursor: pointer; }
.cem__close:hover { background: #e5e7eb; }
.cem__body { padding: 14px 20px 18px; }
/* Compact the shared form so it fits the modal without scrolling. */
.cem__body :deep(.page-form__fields) { gap: 10px; }
.cem__body :deep(.page-field) { gap: 4px; font-size: 12.5px; }
.cem__body :deep(.page-field input), .cem__body :deep(.page-field textarea) { min-height: 40px; padding: 8px 11px; }
.cem__body :deep(.page-field textarea) { min-height: 68px; height: 68px; resize: none; }
.cem__body :deep(.page-form__submit) { width: 100%; min-height: 42px; margin-top: 0; }
.cem__body :deep(.contact-form__meet) { margin-top: 0; min-height: 40px; }
.cem-enter-active, .cem-leave-active { transition: opacity .2s ease; }
.cem-enter-from, .cem-leave-to { opacity: 0; }
@media (max-width: 600px) {
  /* Phones: full screen */
  .cem { padding: 0; place-items: stretch; }
  .cem__card { width: 100%; height: 100dvh; max-height: none; margin: 0; border-radius: 0; }
  .cem__body { padding-bottom: calc(18px + env(safe-area-inset-bottom)); }
}
@media (prefers-reduced-motion: reduce) { .cem-enter-active, .cem-leave-active { transition: none; } }
</style>

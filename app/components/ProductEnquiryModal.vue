<script setup lang="ts">
// Same popup and form as the contact "Send an enquiry" modal; the product is attached to the enquiry,
// and after a successful enquiry / meeting request the visitor is taken to the product.
const { target, close } = useProductEnquiry()

watch(target, (p) => { if (import.meta.client) document.body.style.overflow = p ? 'hidden' : '' })
onBeforeUnmount(() => { if (import.meta.client) document.body.style.overflow = '' })

async function onSent() {
  const product = target.value
  if (!product) return
  // Let the success message show for a moment, then open the product.
  await new Promise(r => setTimeout(r, 1100))
  const path = productPath(product)
  close()
  await navigateTo(path)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="cem">
      <div v-if="target" class="cem" role="dialog" aria-modal="true" aria-labelledby="pem-title" @keydown.esc="close" @click.self="close">
        <div class="cem__card">
          <header class="cem__head">
            <img v-if="target.image" class="cem__img" :src="target.image" :alt="target.name" width="52" height="52">
            <div class="cem__headtext">
              <h2 id="pem-title">Send a Product Enquiry</h2>
              <p class="cem__product">{{ target.name }}</p>
              <p class="cem__desc">{{ target.description || 'Share a few details and we’ll be in touch.' }}</p>
            </div>
            <button type="button" class="cem__close" aria-label="Close" @click="close"><v-icon icon="mdi-close" /></button>
          </header>
          <div class="cem__body">
            <ContactEnquiryForm form-id="product-enquiry-modal" :product="target" @sent="onSent" />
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
.cem__head { align-items: center; }
.cem__img { flex: none; width: 52px; height: 52px; border-radius: 12px; object-fit: cover; background: #f3f4f6; }
.cem__headtext { min-width: 0; flex: 1; }
.cem__head p.cem__desc { display: -webkit-box; overflow: hidden; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; }
.cem__head p.cem__product { margin: 3px 0 0; color: var(--brand-red); font-size: 13px; font-weight: 700; }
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

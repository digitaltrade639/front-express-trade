<script setup lang="ts">
const props = withDefaults(defineProps<{ message: string; type?: 'success' | 'error'; dark?: boolean }>(), { type: 'success', dark: false })
const emit = defineEmits<{ dismiss: [] }>()
const el = ref<HTMLElement | null>(null)

// Bring the result into view (the submit button can be far below the fold on mobile).
watch(() => props.message, async (m) => {
  if (!m) return
  await nextTick()
  el.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
})
</script>

<template>
  <Transition name="ff">
    <div v-if="message" ref="el" class="ff" :class="[`ff--${type}`, { 'ff--dark': dark }]" :role="type === 'error' ? 'alert' : 'status'">
      <span class="ff__icon" aria-hidden="true">
        <svg v-if="type === 'success'" viewBox="0 0 24 24"><path class="ff__check" d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <svg v-else viewBox="0 0 24 24"><path class="ff__cross" d="M7 7l10 10M17 7L7 17" /></svg>
      </span>
      <p class="ff__text">
        <strong>{{ type === 'success' ? 'Success' : 'Something went wrong' }}</strong>
        {{ message }}
      </p>
      <button type="button" class="ff__close" aria-label="Dismiss message" @click="emit('dismiss')">&times;</button>
    </div>
  </Transition>
</template>

<style scoped>
.ff { display: flex; align-items: flex-start; gap: 12px; padding: 13px 14px; border: 1px solid; border-radius: 12px; font-size: 14px; line-height: 1.5; }
.ff--success { border-color: #bfe6cb; background: #effaf2; color: #1d6b38; }
.ff--error { border-color: #f5c2c5; background: #fff1f2; color: #a8101a; }
.ff--dark.ff--success { border-color: rgba(74, 222, 128, .4); background: rgba(22, 163, 74, .16); color: #b8f5cd; }
.ff--dark.ff--error { border-color: rgba(255, 120, 130, .45); background: rgba(var(--brand-red-rgb), .18); color: #ffc9cd; }
.ff__icon { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; color: #fff; }
.ff--success .ff__icon { background: #16a34a; animation: ff-pop .4s cubic-bezier(.2, 1.4, .4, 1); }
.ff--error .ff__icon { background: var(--brand-red); animation: ff-shake .45s ease; }
.ff__icon svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.ff__check, .ff__cross { stroke-dasharray: 30; stroke-dashoffset: 30; animation: ff-draw .4s .15s ease forwards; }
.ff__text { flex: 1; min-width: 0; margin: 0; }
.ff__text strong { display: block; font-weight: 750; }
.ff__close { flex: none; width: 24px; height: 24px; border: 0; border-radius: 50%; background: transparent; color: inherit; font-size: 20px; line-height: 1; cursor: pointer; opacity: .6; }
.ff__close:hover { opacity: 1; background: rgba(0, 0, 0, .07); }
.ff-enter-active { transition: opacity .25s ease, transform .25s ease; }
.ff-leave-active { transition: opacity .15s ease; }
.ff-enter-from { opacity: 0; transform: translateY(8px) scale(.98); }
.ff-leave-to { opacity: 0; }
@keyframes ff-draw { to { stroke-dashoffset: 0; } }
@keyframes ff-pop { from { transform: scale(.3); } to { transform: scale(1); } }
@keyframes ff-shake { 20%, 60% { transform: translateX(-4px); } 40%, 80% { transform: translateX(4px); } }
@media (prefers-reduced-motion: reduce) { .ff *, .ff { animation: none !important; transition: none !important; } .ff__check, .ff__cross { stroke-dashoffset: 0; } }
</style>

<script setup lang="ts">
interface Option { value: string; label: string }

const props = defineProps<{ modelValue: string; options: Option[]; label?: string; icon?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const active = ref(0)
const id = useId()

const current = computed(() => props.options.find(o => o.value === props.modelValue) ?? props.options[0])

function toggle() {
  open.value = !open.value
  if (open.value) active.value = Math.max(0, props.options.findIndex(o => o.value === props.modelValue))
}
function choose(option: Option) {
  emit('update:modelValue', option.value)
  open.value = false
}
function onKey(event: KeyboardEvent) {
  if (!open.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) { event.preventDefault(); toggle() }
    return
  }
  if (event.key === 'Escape') { open.value = false; return }
  if (event.key === 'ArrowDown') { event.preventDefault(); active.value = (active.value + 1) % props.options.length }
  else if (event.key === 'ArrowUp') { event.preventDefault(); active.value = (active.value - 1 + props.options.length) % props.options.length }
  else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); const o = props.options[active.value]; if (o) choose(o) }
  else if (event.key === 'Tab') open.value = false
}

onClickOutside(root, () => { open.value = false })
</script>

<template>
  <div ref="root" class="app-select" :class="{ 'is-open': open }">
    <button type="button" class="app-select__trigger" role="combobox" aria-haspopup="listbox" :aria-expanded="open" :aria-controls="`${id}-list`" :aria-label="label" @click="toggle" @keydown="onKey">
      <v-icon v-if="icon" :icon="icon" class="app-select__icon" aria-hidden="true" />
      <span class="app-select__value">{{ current?.label }}</span>
      <v-icon icon="mdi-chevron-down" class="app-select__chevron" aria-hidden="true" />
    </button>
    <Transition name="app-select-pop">
      <ul v-if="open" :id="`${id}-list`" class="app-select__menu" role="listbox" :aria-label="label">
        <li v-for="(option, i) in options" :key="option.value" role="option" :aria-selected="option.value === modelValue" :class="{ 'is-selected': option.value === modelValue, 'is-active': i === active }" @click="choose(option)" @mouseenter="active = i">
          <span>{{ option.label }}</span>
          <v-icon v-if="option.value === modelValue" icon="mdi-check" aria-hidden="true" />
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.app-select { position: relative; display: inline-block; }
.app-select__trigger { display: flex; align-items: center; gap: 0.6rem; width: 100%; height: 3.1rem; padding: 0 1rem 0 0.95rem; border: 1px solid #e6e2dc; border-radius: 999px; background: #fff; color: #4c4945; font: inherit; font-size: 0.86rem; font-weight: 600; text-align: left; cursor: pointer; box-shadow: 0 2px 10px rgb(34 33 31 / 4%); transition: border-color 0.2s, box-shadow 0.2s; }
.app-select__trigger:hover { border-color: #d3cec6; }
.app-select__trigger:focus-visible, .app-select.is-open .app-select__trigger { border-color: var(--brand-red); outline: 0; box-shadow: 0 0 0 4px rgba(var(--brand-red-rgb), 10%); }
.app-select__icon { color: #9a958e; font-size: 1.15rem; }
.app-select__value { flex: 1; min-width: 6.5rem; white-space: nowrap; }
.app-select__chevron { color: #9a958e; font-size: 1.2rem; transition: transform 0.2s; }
.app-select.is-open .app-select__chevron { transform: rotate(180deg); color: var(--brand-red); }
.app-select__menu { position: absolute; z-index: 30; top: calc(100% + 0.45rem); right: 0; min-width: 100%; margin: 0; padding: 0.35rem; border: 1px solid #ece8e2; border-radius: 14px; background: #fff; box-shadow: 0 16px 40px rgb(34 33 31 / 14%); list-style: none; transform-origin: top right; }
.app-select__menu li { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.6rem 0.8rem; border-radius: 10px; color: #4c4945; font-size: 0.86rem; font-weight: 550; white-space: nowrap; cursor: pointer; }
.app-select__menu li.is-active { background: #f5f2ee; }
.app-select__menu li.is-selected { color: var(--brand-red); font-weight: 650; }
.app-select__menu li .v-icon { font-size: 1.05rem; }
.app-select-pop-enter-active, .app-select-pop-leave-active { transition: opacity 0.15s, transform 0.15s; }
.app-select-pop-enter-from, .app-select-pop-leave-to { opacity: 0; transform: translateY(-6px) scale(0.98); }
@media (max-width: 600px) { .app-select { display: block; width: 100%; } .app-select__menu { left: 0; right: 0; } }
@media (prefers-reduced-motion: reduce) { .app-select-pop-enter-active, .app-select-pop-leave-active, .app-select__chevron { transition: none; } }
</style>

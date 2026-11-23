<script setup lang="ts">
const config = useRuntimeConfig()
const number = computed(() => config.public.whatsappNumber || '')
const href = computed(() => number.value ? `https://wa.me/${number.value}` : 'https://wa.me/')
</script>

<template>
  <a :href="href" target="_blank" rel="noopener" class="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-2xl text-white shadow-xl lg:bottom-6" aria-label="Contact us on WhatsApp">W</a>
</template>

<script setup lang="ts">
const consent = useCookie<boolean>('express_cookie_consent', { default: () => false })
const show = ref(!consent.value)
function accept() { consent.value=true; show.value=false; window.dispatchEvent(new Event('express:consent')) }
</script>
<template>
  <div v-if="show" class="cookie-banner fixed bottom-0 left-0 right-0 z-50 border-t border-neutral-200 bg-white p-4 shadow-2xl" role="dialog" aria-label="Cookie consent"><div class="container-site flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><p class="text-sm">We use essential and analytics cookies with your consent. <NuxtLink to="/privacy" class="underline">Privacy policy</NuxtLink></p><div class="flex gap-3"><button type="button" class="rounded-lg border px-4 py-2" @click="show=false">Decline</button><button type="button" class="rounded-lg bg-brand-dark px-4 py-2 text-white" @click="accept">Accept</button></div></div></div>
</template>

<script setup lang="ts">
import logoUrl from '~/assets/logo.svg'
</script>

<!-- Minimal layout: only the logo, no header navigation or footer. -->
<template>
  <v-app>
    <main class="nl-layout">
      <NuxtLink to="/" class="nl-layout__brand" aria-label="Express Tradecom home">
        <img :src="logoUrl" alt="Express Tradecom Private Limited">
      </NuxtLink>
      <slot />
    </main>
  </v-app>
</template>

<style scoped>
.nl-layout { display: flex; flex-direction: column; height: 100vh; height: 100dvh; overflow: hidden; background: linear-gradient(180deg, #fafafa, #fff); }
.nl-layout__brand { display: block; width: fit-content; margin: 0 auto; padding: clamp(16px, 3vh, 32px) 16px 0; flex: none; }
.nl-layout__brand img { display: block; height: clamp(40px, 6vh, 56px); width: auto; }
.nl-layout :deep(.nc) { flex: 1; min-height: 0; }
</style>

<style>
/* No page scrollbar on the newsletter status pages. */
html:has(.nl-layout) { overflow: hidden; }
</style>

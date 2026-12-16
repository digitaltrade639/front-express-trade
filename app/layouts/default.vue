<script setup lang="ts">
const route = useRoute()
const theme = useTheme()
const inAmbiance = computed(() => route.path === '/ambiance' || route.path.startsWith('/ambiance/'))

// Ambiance gets its own palette (CSS variables in main.css + a matching Vuetify theme).
useHead({ htmlAttrs: { class: computed(() => inAmbiance.value ? 'theme-ambiance' : '') } })
watchEffect(() => { theme.global.name.value = inAmbiance.value ? 'ambiance' : 'express' })
</script>

<template>
  <v-app>
    <AppHeader />
    <main class="flex-1"><slot /></main>
    <AppFooter />
    <WhatsAppButton />
    <ContactEnquiryModal />
    <MeetingToast />
    <CookieConsent />
    <VisitorTypeModal />
    <ProductEnquiryModal />
  </v-app>
</template>

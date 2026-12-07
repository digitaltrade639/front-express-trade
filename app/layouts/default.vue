<template>
  <v-app>
    <AppHeader />
    <main class="flex-1"><slot /></main>
    <AppFooter />
    <WhatsAppButton />
    <CookieConsent />
    <VisitorTypeModal />
    <ProductEnquiryModal />
  </v-app>
</template>

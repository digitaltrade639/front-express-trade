<template>
  <footer class="site-footer">
    <div class="site-footer__main">
      <div class="site-footer__brand">
        <p class="site-footer__wordmark"><span>Express</span> Tradecom</p>
        <p class="site-footer__description">Reliable electrical and lighting solutions for homes and projects.</p>
      </div>

      <nav class="site-footer__links" aria-label="Footer navigation">
        <h2>Quick links</h2>
        <div>
          <NuxtLink to="/about">About Us</NuxtLink>
          <NuxtLink to="/careers">Careers</NuxtLink>
          <NuxtLink to="/contact">Contact</NuxtLink>
          <NuxtLink to="/privacy">Privacy</NuxtLink>
        </div>
      </nav>

      <div class="site-footer__branches">
        <h2>Branches</h2>
        <p>Regional branches and contact locations available on the Contact page.</p>
        <NuxtLink to="/contact">View branch locations <v-icon icon="mdi-arrow-right" /></NuxtLink>
      </div>

      <div class="site-footer__newsletter">
        <h2>Newsletter</h2>
        <form class="site-footer__form" @submit.prevent>
          <label class="sr-only" for="newsletter">Email address</label>
          <input id="newsletter" type="email" placeholder="Email address" autocomplete="email" required>
          <button type="submit">Join</button>
        </form>
        <label class="site-footer__consent"><input type="checkbox" required> <span>I consent to receive updates.</span></label>
      </div>
    </div>
    <div class="site-footer__bottom">
      <p>© {{ new Date().getFullYear() }} Express Tradecom. All rights reserved.</p>
    </div>
  </footer>
</template>

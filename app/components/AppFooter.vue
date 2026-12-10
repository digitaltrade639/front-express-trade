<script setup lang="ts">
import expressWhiteLogoUrl from '~/assets/white-logo.svg'
import ambianceWhiteLogoUrl from '~/assets/ambiance-logo-light.svg'
import { subscribeNewsletter } from '~/services/api'

const route = useRoute()
const inAmbiance = computed(() => route.path === '/ambiance' || route.path.startsWith('/ambiance/'))
const whiteLogoUrl = computed(() => inAmbiance.value ? ambianceWhiteLogoUrl : expressWhiteLogoUrl)
const newsletter = reactive({ email: '', consent: false })
const newsletterLoading = ref(false)
const { message: fbMessage, type: fbType, ok, fail, clear } = useFormFeedback()

async function submitNewsletter() {
  newsletterLoading.value = true
  clear()
  try {
    const response = await subscribeNewsletter(newsletter)
    ok(response.message)
    trackEvent('newsletter_signup')
    newsletter.email = ''
    newsletter.consent = false
  } catch {
    fail('Please try again.')
  } finally {
    newsletterLoading.value = false
  }
}
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__main">
      <div class="site-footer__brand">
        <NuxtLink :to="inAmbiance ? '/ambiance' : '/'" :aria-label="inAmbiance ? 'Ambiance home' : 'Express Tradecom home'">
          <img class="site-footer__logo" :class="{ 'site-footer__logo--ambiance': inAmbiance }" :src="whiteLogoUrl" :alt="inAmbiance ? 'Ambiance' : 'Express Tradecom Private Limited'" width="499.63" height="112.46">
        </NuxtLink>
        <p class="site-footer__description">Reliable electrical and lighting solutions for homes and projects.</p>
        <nav class="site-footer__socials" aria-label="Social media">
          <a href="https://www.instagram.com/express_tradecom_pvt_ltd_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <v-icon icon="mdi-instagram" aria-hidden="true" />
          </a>
          <a href="https://www.linkedin.com/company/express-tradecom-private-limited/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <v-icon icon="mdi-linkedin" aria-hidden="true" />
          </a>
        </nav>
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

      <section class="site-footer__office" aria-labelledby="footer-office-title">
        <h2 id="footer-office-title">Registered office</h2>
        <p class="site-footer__address">
          <v-icon icon="mdi-map-marker-outline" aria-hidden="true" />
          <span>
            <strong>Express Tradecom Private Limited</strong>
            GST Tower, Opp. Agrasen Bhawan, Electrical Market,<br>
            M.G. Road, Raipur (Chhattisgarh) - 492001
          </span>
        </p>
        <div class="site-footer__office-phones">
          <a href="tel:+917714228100">(0771) 4228100</a>
          <a href="tel:+917712234137">(0771) 2234137</a>
          <a href="tel:+917713294558">(0771) 3294558</a>
          <a href="tel:+917714038137">(0771) 4038137</a>
        </div>
        <p class="site-footer__fax">Fax: <a href="tel:+917714024007">(0771) 4024007</a></p>
        <a class="site-footer__map-link" href="https://maps.app.goo.gl/qZE6R3H5CwA7JMyd9" target="_blank" rel="noopener noreferrer">
          Get directions <v-icon icon="mdi-arrow-top-right" aria-hidden="true" />
        </a>
      </section>

      <div class="site-footer__contact">
        <h2>Contact us</h2>
        <div class="site-footer__contact-list">
          <a href="tel:+917771009094"><v-icon icon="mdi-phone-outline" aria-hidden="true" /><span><small>Customer support</small>+91 77710 09094</span></a>
          <a href="mailto:digital@etplraipur.in"><v-icon icon="mdi-email-outline" aria-hidden="true" /><span><small>Support email</small>digital@etplraipur.in</span></a>
          <a href="tel:+919389408114"><v-icon icon="mdi-phone-in-talk-outline" aria-hidden="true" /><span><small>Additional contact</small>+91 93894 08114</span></a>
        </div>
        <div id="newsletter-signup" class="site-footer__newsletter">
          <h2>Newsletter</h2>
          <form class="site-footer__form" :class="{ 'form-busy': newsletterLoading }" @submit.prevent="submitNewsletter">
            <label class="sr-only" for="newsletter">Email address</label>
            <input id="newsletter" v-model="newsletter.email" type="email" placeholder="Email address" autocomplete="email" pattern="[^@\s]+@[^@\s]+\.[^@\s]+" maxlength="254" title="Enter an email address like test@gmail.com." required>
            <button type="submit" :disabled="newsletterLoading || !newsletter.consent" :class="{ 'btn-loading': newsletterLoading }">{{ newsletterLoading ? 'Joining' : 'Join' }}</button>
          </form>
          <label class="site-footer__consent"><input v-model="newsletter.consent" type="checkbox" required> <span>I consent to receive updates.</span></label>
          <FormFeedback class="mt-3" dark :message="fbMessage" :type="fbType" @dismiss="clear" />
        </div>
      </div>
    </div>
    <div class="site-footer__bottom">
      <p>© {{ new Date().getFullYear() }} Express Tradecom. All rights reserved.</p>
    </div>
  </footer>
</template>

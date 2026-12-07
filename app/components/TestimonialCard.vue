<script setup lang="ts">
import type { Testimonial } from '~/types'
const props = defineProps<{ testimonial: Testimonial }>()
const initials = computed(() => props.testimonial.author.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join(''))
const role = computed(() => [props.testimonial.designation, props.testimonial.company].filter(Boolean).join(', '))
</script>

<template>
  <figure class="testimonial">
    <v-icon icon="mdi-format-quote-open" class="testimonial__quote" aria-hidden="true" />
    <blockquote>{{ testimonial.text }}</blockquote>
    <figcaption>
      <span class="testimonial__avatar" aria-hidden="true">{{ initials }}</span>
      <span>
        <strong>{{ testimonial.author }}</strong>
        <small v-if="role">{{ role }}</small>
      </span>
    </figcaption>
  </figure>
</template>

<style scoped>
.testimonial { position: relative; display: flex; flex-direction: column; margin: 0; padding: 1.6rem 1.5rem 1.4rem; border: 1px solid #ece8e2; border-radius: 18px; background: #fff; transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s; }
.testimonial:hover { border-color: #f0c4c8; box-shadow: 0 14px 34px rgb(34 33 31 / 8%); transform: translateY(-2px); }
.testimonial__quote { align-self: flex-start; margin-bottom: 0.4rem; color: #e10613; font-size: 2.4rem; opacity: 0.9; }
.testimonial blockquote { flex: 1; margin: 0 0 1.4rem; color: #3a3733; font-size: 0.98rem; line-height: 1.75; }
.testimonial figcaption { display: flex; align-items: center; gap: 0.85rem; padding-top: 1.1rem; border-top: 1px solid #f0ece6; }
.testimonial__avatar { display: grid; flex: none; width: 2.8rem; height: 2.8rem; place-items: center; border-radius: 50%; background: linear-gradient(135deg, #e10613, #8f040c); color: #fff; font-size: 0.95rem; font-weight: 700; letter-spacing: 0.02em; }
.testimonial figcaption strong { display: block; color: #22211f; font-size: 0.95rem; font-weight: 650; }
.testimonial figcaption small { display: block; margin-top: 0.1rem; color: #77736f; font-size: 0.8rem; }
</style>

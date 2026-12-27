<script setup lang="ts">
defineProps<{ name: 'instagram' | 'linkedin' }>()

// Unique per instance: footer and contact page render on the same screen.
const gradientId = useId()
</script>

<template>
  <svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <template v-if="name === 'instagram'">
      <defs>
        <radialGradient :id="gradientId" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stop-color="#fdf497" />
          <stop offset="5%" stop-color="#fdf497" />
          <stop offset="45%" stop-color="#fd5949" />
          <stop offset="60%" stop-color="#d6249f" />
          <stop offset="90%" stop-color="#285aeb" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6" :fill="`url(#${gradientId})`" />
      <g fill="none" stroke="#fff" stroke-width="1.8">
        <rect x="4.8" y="4.8" width="14.4" height="14.4" rx="4.3" />
        <circle cx="12" cy="12" r="3.4" />
      </g>
      <circle cx="16.4" cy="7.6" r="1.1" fill="#fff" />
    </template>
    <template v-else>
      <rect x="1" y="1" width="22" height="22" fill="#fff" />
      <path fill="#0a66c2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </template>
  </svg>
</template>

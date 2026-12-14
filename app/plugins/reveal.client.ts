// Scroll reveal for every page except the home page (which has its own in pages/index.vue).
// Blocks fade up as they scroll into view; grids reveal their cards one after another.
// Skipped when the visitor prefers reduced motion.
const BLOCKS = [
  '.catalogue-heading', '.catalogue-controls', '.catalogue-chips', '.catalogue-toolbar',
  '.about-story', '.about-focus .info-section-heading', '.info-cta__inner',
  '.contact-content > *', '.branch-locations__heading',
  '.careers-intro', '.careers-split > *', '.careers-gallery', '.job-card'
].join(',')
const GRIDS = '.flow-grid, .catalogue-grid, .brands-grid, .categories-page__grid, .about-focus__grid, .branch-locations__grid'

export default defineNuxtPlugin((nuxtApp) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

  let observer: IntersectionObserver | undefined

  const reveal = (el: Element) => {
    el.classList.add('rv-in')
    observer?.unobserve(el)
    // Once it has finished animating, hand the element back to its own styles (hover effects etc.).
    setTimeout(() => el.classList.remove('rv', 'rv-in', 'rv-kids'), 1400)
  }

  function run() {
    observer?.disconnect()
    const path = location.pathname.replace(/\/+$/, '') || '/'
    if (path === '/' || path === '/ambiance') return
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) reveal(entry.target)
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' })

    document.querySelectorAll<HTMLElement>(`main :is(${BLOCKS}), main :is(${GRIDS})`).forEach((el) => {
      if (el.classList.contains('rv') || el.classList.contains('rv-kids')) return
      el.classList.add(el.matches(GRIDS) ? 'rv-kids' : 'rv')
      // Already on screen when the page opens: animate straight away instead of hiding first.
      if (el.getBoundingClientRect().top < window.innerHeight - 40) reveal(el)
      else observer!.observe(el)
    })
  }

  nuxtApp.hook('page:start', () => observer?.disconnect())
  nuxtApp.hook('page:finish', () => { requestAnimationFrame(() => setTimeout(run, 30)) })
})

// The Ambiance area lives under /ambiance (/ambiance/products, /ambiance/categories, /ambiance/brands, ...).
export const inAmbiancePath = () => {
  const path = useRoute().path
  return path === '/ambiance' || path.startsWith('/ambiance/')
}

// Prefixes a main-site path with /ambiance while the visitor is inside the Ambiance area. '/' is the Ambiance home.
export const sitePath = (path: string) => !inAmbiancePath() ? path : path === '/' ? '/ambiance' : `/ambiance${path}`

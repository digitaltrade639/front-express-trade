// Job descriptions come from the backend as HTML. Render them through an allowlist:
// only these tags survive, none keep attributes (except a safe href on links).
const ALLOWED = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'br', 'a', 'blockquote', 'mark'])
const PDF_TAGS = new Set(['section', 'img']) // only with { pdf: true }: converted PDF pages
const VOID = new Set(['br', 'img'])
const escapeAttr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function sanitizeHtml(input: string, opts: { pdf?: boolean; baseUrl?: string } = {}): string {
  const src = (input ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed)\b[\s\S]*?<\/\1\s*>/gi, '')
  let out = ''
  let last = 0
  for (const m of src.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g)) {
    out += src.slice(last, m.index).replace(/</g, '&lt;')
    last = m.index + m[0].length
    const [, closing, rawName, attrs] = m
    const name = rawName.toLowerCase()
    if (!ALLOWED.has(name) && !(opts.pdf && PDF_TAGS.has(name))) continue
    if (closing) { if (!VOID.has(name)) out += `</${name}>`; continue }
    if (name === 'section') { out += '<section class="pdf-page">'; continue }
    if (name === 'img') {
      const get = (n: string) => { const r = new RegExp(`${n}\s*=\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(attrs); return (r?.[1] ?? r?.[2] ?? '').trim() }
      const raw = get('src')
      const url = raw.startsWith('/') && !raw.startsWith('//') && opts.baseUrl ? opts.baseUrl.replace(/\/$/, '') + raw : raw
      if (/^https:\/\//i.test(url)) out += `<img src="${escapeAttr(url)}" alt="${escapeAttr(get('alt'))}" loading="lazy">`
      continue
    }
    if (name === 'a') {
      const href = /href\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs)
      const url = (href?.[1] ?? href?.[2] ?? '').trim()
      out += /^(https?:\/\/|mailto:|tel:|\/)/i.test(url)
        ? `<a href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">`
        : '<a>'
    }
    else out += `<${name}>`
  }
  return out + src.slice(last).replace(/</g, '&lt;')
}

// Plain text for cards and meta descriptions: no tags, entities decoded, whitespace collapsed.
export function htmlToText(input: string): string {
  return (input ?? '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/(p|li|h[1-6]|div|ul|ol)>|<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

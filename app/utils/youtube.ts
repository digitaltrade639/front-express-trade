/** Video id from any YouTube link (watch, youtu.be, shorts, embed, live); null if it isn't one. */
export function youtubeId(raw?: string | null): string | null {
  if (!raw) return null
  try {
    const u = new URL(raw)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let id = ''
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0] ?? ''
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = u.searchParams.get('v') || (/^\/(embed|shorts|live)\/([\w-]+)/.exec(u.pathname)?.[2] ?? '')
    }
    return /^[\w-]{11}$/.test(id) ? id : null
  }
  catch { return null }
}

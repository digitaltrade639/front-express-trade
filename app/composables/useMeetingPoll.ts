import { getMeetingStatus } from '~/services/api'

export interface LiveMeeting {
  token: string
  state: string
  poll_url: string
  poll_after_seconds: number
  wait_seconds: number
}

export type MeetingState = 'idle' | 'waiting' | 'ready' | 'delayed' | 'closed'

const STORAGE_KEY = 'express_live_meeting'
const MEET_PREFIX = 'https://meet.google.com/'
const READY_VISIBLE_MS = 30 * 60_000 // the "Meet is ready" panel hides itself 30 minutes after the link first appears
const DELAYED_MESSAGE = 'Our team will email you the link shortly.'

/**
 * Polls the live Meet status endpoint (see docs/09-live-meet-link.md).
 * The token is kept in sessionStorage only (never in URLs or analytics).
 */
export function useMeetingPoll() {
  const state = ref<MeetingState>('idle')
  const meetLink = ref('')
  const message = ref('')
  const waitSeconds = ref(300)

  let meeting: LiveMeeting | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  let interval = 3000
  let baseInterval = 3000
  let errors = 0
  let startedAt = 0
  let delayedAt = 0
  let readyAt = 0
  let stopped = true
  let hideTimer: ReturnType<typeof setTimeout> | null = null

  const clear = () => { if (timer) { clearTimeout(timer); timer = null } }

  function persist() {
    if (!meeting || typeof sessionStorage === 'undefined') return
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ meeting, startedAt, readyAt }))
  }

  function clearHideTimer() { if (hideTimer) { clearTimeout(hideTimer); hideTimer = null } }

  // Hide the ready panel for good once READY_VISIBLE_MS have passed since it first appeared.
  function armHideTimer() {
    clearHideTimer()
    hideTimer = setTimeout(() => {
      stop(true)
      state.value = 'idle'
      meetLink.value = ''
      message.value = ''
    }, Math.max(0, readyAt + READY_VISIBLE_MS - Date.now()))
  }

  function schedule(ms?: number) {
    clear()
    if (stopped) return
    const jitter = (Math.random() - 0.5) * 1000 // +/- 0.5 s
    timer = setTimeout(poll, Math.max(500, (ms ?? interval) + jitter))
  }

  function delayed() {
    state.value = 'delayed'
    message.value = DELAYED_MESSAGE
    meetLink.value = ''
  }

  function stop(forget = false) {
    stopped = true
    clear()
    if (forget) clearHideTimer()
    if (forget && typeof sessionStorage !== 'undefined') sessionStorage.removeItem(STORAGE_KEY)
  }

  async function poll() {
    if (stopped || !meeting) return
    if (document.hidden) return // resumed by visibilitychange
    try {
      const res = await getMeetingStatus(meeting.poll_url)
      errors = 0
      interval = baseInterval
      const body = res._data as { message?: string; data?: { state?: string; meet_link?: string } } | undefined
      // The swagger wraps the answer in `data`; accept the flat shape too.
      const data = (body?.data ?? body ?? {}) as { state?: string; status?: string; meet_link?: string }
      const s = data.state ?? data.status

      if (s === 'ready' && data.meet_link?.startsWith(MEET_PREFIX)) {
        if (!readyAt) { readyAt = Date.now(); persist() }
        if (!hideTimer) armHideTimer()
        state.value = 'ready'
        meetLink.value = data.meet_link
        message.value = body?.message ?? ''
        // Keep polling every 15 s for 2 minutes so a corrected link replaces the button.
        if (Date.now() - readyAt < 120_000) schedule(15_000)
        else stop()
      }
      else if (s === 'closed') {
        state.value = 'closed'
        meetLink.value = ''
        message.value = 'This meeting request has ended.'
        stop(true)
      }
      else if (s === 'delayed' || (s === 'ready')) { // ready with an unsafe link is treated as delayed
        if (state.value !== 'delayed') delayedAt = Date.now()
        delayed()
        if (Date.now() - delayedAt < 600_000) schedule(30_000)
        else stop()
      }
      else {
        // waiting (also covers a corrected link being withdrawn after ready)
        state.value = 'waiting'
        meetLink.value = ''
        message.value = 'Preparing your meeting...'
        schedule()
      }
    }
    catch (err: unknown) {
      const e = err as { status?: number; statusCode?: number; response?: { status?: number; headers?: Headers } }
      const code = e.response?.status ?? e.statusCode ?? e.status
      if (code === 404) { delayed(); stop(true); return }
      if (code === 429) {
        const retry = Number(e.response?.headers?.get?.('Retry-After'))
        interval = Math.min(15_000, retry > 0 ? retry * 1000 : interval * 2)
        schedule()
        return
      }
      errors += 1
      if (errors >= 10) { delayed(); stop(); return }
      schedule()
    }
  }

  function onVisibility() {
    if (!document.hidden && !stopped) { clear(); poll() }
  }

  function start(m: LiveMeeting, savedReadyAt = 0) {
    if (!m.poll_url?.startsWith('/api/v1/meetings/')) return
    stop()
    meeting = m
    baseInterval = interval = Math.max(1, m.poll_after_seconds || 3) * 1000
    errors = 0
    startedAt = Date.now()
    delayedAt = 0
    readyAt = savedReadyAt
    clearHideTimer()
    stopped = false
    waitSeconds.value = m.wait_seconds || 300
    state.value = 'waiting'
    message.value = 'Preparing your meeting...'
    meetLink.value = ''
    persist()
    if (readyAt) armHideTimer()
    poll()
  }

  function resume() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null')
      if (!saved?.meeting?.poll_url) return
      // Already shown for 30 minutes: don't bring it back after a reload.
      if (saved.readyAt && Date.now() - saved.readyAt >= READY_VISIBLE_MS) { sessionStorage.removeItem(STORAGE_KEY); return }
      start(saved.meeting, saved.readyAt || 0)
    }
    catch { sessionStorage.removeItem(STORAGE_KEY) }
  }

  onMounted(() => document.addEventListener('visibilitychange', onVisibility))
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    clearHideTimer()
    stop()
  })

  return { state, meetLink, message, waitSeconds, start, resume, stop }
}

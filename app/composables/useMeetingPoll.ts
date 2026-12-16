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

export type NotifyPermission = 'default' | 'granted' | 'denied' | 'unsupported'

// Shared (singleton) state: polling lives for the whole visit, not for one page, so a visitor who requests a meeting
// and then browses elsewhere still gets told when the link is ready.
const state = ref<MeetingState>('idle')
const meetLink = ref('')
const message = ref('')
const waitSeconds = ref(300)
const startedAtMs = ref(0) // when the request began; survives reloads so the waiting timer does not restart
const notifyPermission = ref<NotifyPermission>('default')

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
let listening = false
let titleTimer: ReturnType<typeof setInterval> | null = null
let originalTitle = ''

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
  // In a background tab keep polling (so the notification still fires) but gently.
  const base = document.hidden ? Math.max(ms ?? interval, 8000) : (ms ?? interval)
  timer = setTimeout(poll, Math.max(500, base + jitter))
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

// Flash the tab title while the visitor is on another tab, until they come back.
function flashTitle() {
  if (!document.hidden || titleTimer) return
  originalTitle = document.title
  let on = false
  titleTimer = setInterval(() => {
    on = !on
    document.title = on ? 'Your Meet link is ready!' : originalTitle
  }, 1000)
}
function stopFlash() {
  if (!titleTimer) return
  clearInterval(titleTimer)
  titleTimer = null
  document.title = originalTitle
}

// Browser notification (only if the visitor allowed it) + tab title flash.
function notifyReady(link: string) {
  flashTitle()
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  try {
    const n = new Notification('Your Google Meet is ready', {
      body: 'Click to join your meeting with Express Tradecom.',
      tag: 'express-meet-ready',
      requireInteraction: true
    })
    n.onclick = () => { window.focus(); window.open(link, '_blank', 'noopener'); n.close() }
  }
  catch { /* some mobile browsers only allow notifications from a service worker */ }
}

async function poll() {
  if (stopped || !meeting) return
  try {
    const res = await getMeetingStatus(meeting.poll_url)
    errors = 0
    interval = baseInterval
    const body = res._data as { message?: string; data?: { state?: string; meet_link?: string } } | undefined
    // The swagger wraps the answer in `data`; accept the flat shape too.
    const data = (body?.data ?? body ?? {}) as { state?: string; status?: string; meet_link?: string }
    const s = data.state ?? data.status

    if (s === 'ready' && data.meet_link?.startsWith(MEET_PREFIX)) {
      const first = !readyAt
      if (first) { readyAt = Date.now(); persist() }
      if (!hideTimer) armHideTimer()
      state.value = 'ready'
      meetLink.value = data.meet_link
      message.value = body?.message ?? ''
      if (first) notifyReady(data.meet_link)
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
  if (!document.hidden) {
    stopFlash()
    if (!stopped) { clear(); poll() }
  }
}

function start(m: LiveMeeting, savedReadyAt = 0, savedStartedAt = 0) {
  if (!m.poll_url?.startsWith('/api/v1/meetings/')) return
  stop()
  meeting = m
  baseInterval = interval = Math.max(1, m.poll_after_seconds || 3) * 1000
  errors = 0
  startedAt = savedStartedAt || Date.now()
  startedAtMs.value = startedAt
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
  if (!stopped) return // already polling
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null')
    if (!saved?.meeting?.poll_url) return
    // Already shown for 30 minutes: don't bring it back after a reload.
    if (saved.readyAt && Date.now() - saved.readyAt >= READY_VISIBLE_MS) { sessionStorage.removeItem(STORAGE_KEY); return }
    start(saved.meeting, saved.readyAt || 0, Number(saved.startedAt) || 0)
  }
  catch { sessionStorage.removeItem(STORAGE_KEY) }
}

// Must be called from a click: browsers only show the permission prompt after a user gesture.
async function enableNotifications() {
  if (typeof Notification === 'undefined') { notifyPermission.value = 'unsupported'; return }
  try { notifyPermission.value = await Notification.requestPermission() as NotifyPermission }
  catch { notifyPermission.value = Notification.permission as NotifyPermission }
}

/** Polls the live Meet status endpoint (see docs/09-live-meet-link.md). The token is kept in sessionStorage only. */
export function useMeetingPoll() {
  if (import.meta.client && !listening) {
    listening = true
    document.addEventListener('visibilitychange', onVisibility)
    notifyPermission.value = typeof Notification === 'undefined' ? 'unsupported' : Notification.permission as NotifyPermission
  }
  return { state, meetLink, message, waitSeconds, startedAtMs, notifyPermission, start, resume, stop, enableNotifications }
}

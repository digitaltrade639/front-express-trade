export type FeedbackType = 'success' | 'error'

const AUTO_HIDE_MS = 10_000

// One place for a form's success/error message; shown with <FormFeedback>.
// The message hides itself after 10 seconds.
export function useFormFeedback() {
  const message = ref('')
  const type = ref<FeedbackType>('success')
  let timer: ReturnType<typeof setTimeout> | undefined

  function clear() {
    if (timer) clearTimeout(timer)
    timer = undefined
    message.value = ''
  }
  function show(kind: FeedbackType, text: string) {
    if (timer) clearTimeout(timer)
    type.value = kind
    message.value = text
    timer = setTimeout(clear, AUTO_HIDE_MS)
  }
  if (getCurrentInstance()) onBeforeUnmount(() => { if (timer) clearTimeout(timer) })

  return {
    message,
    type,
    ok: (text: string) => show('success', text),
    fail: (text: string) => show('error', text),
    clear
  }
}

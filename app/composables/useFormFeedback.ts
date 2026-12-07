export type FeedbackType = 'success' | 'error'

// One place for a form's success/error message; shown with <FormFeedback>.
export function useFormFeedback() {
  const message = ref('')
  const type = ref<FeedbackType>('success')
  return {
    message,
    type,
    ok: (text: string) => { type.value = 'success'; message.value = text },
    fail: (text: string) => { type.value = 'error'; message.value = text },
    clear: () => { message.value = '' }
  }
}

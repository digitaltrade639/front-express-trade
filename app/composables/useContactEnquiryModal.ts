// Open/closed state of the floating "Enquiry" modal (shared between the button and the modal).
export function useContactEnquiryModal() {
  const isOpen = useState<boolean>('contact-enquiry-modal', () => false)
  return { isOpen, open: () => { isOpen.value = true }, close: () => { isOpen.value = false } }
}

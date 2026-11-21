'use client'

import { useEffect, useRef, useState } from 'react'
import { inquirySender } from '@/lib/inquiry'
import { trackFormStart } from '@/lib/track'
import { PRICING_EVENT, type PricingRequestDetail } from '@/lib/catalog'

// The form's name in the email to Kyle and in GA4: a plain message, or a pricing request
// started from a product card's "Request pricing" (components/products/PricingButton.tsx)
const FORM_NAME = 'Contact form'
const PRICING_FORM_NAME = 'Pricing request'

interface FormData {
  name: string
  email: string // the "EMAIL / PHONE" box
  message: string
}

const emptyForm: FormData = { name: "", email: "", message: "" }

const pricingMessage = (product: string) => `Please send me pricing for the ${product}.`

export function useContactForm() {
  const [formData, setFormData] = useState<FormData>(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // The product a card asked about, in the email's "Product:" line; '' for a plain message
  const [product, setProduct] = useState('')
  // The message this form last wrote itself, so a second card can replace it but never
  // anything the visitor typed
  const autoMessage = useRef('')
  // This form's own sender, so a double tap sends once
  const [sendInquiry] = useState(() => inquirySender())

  // A card's "Request pricing": remember the product and start the message
  useEffect(() => {
    const onPricingRequest = (event: Event) => {
      const requested = (event as CustomEvent<PricingRequestDetail>).detail?.product
      if (!requested) return
      setProduct(requested)
      setFormData(current => {
        if (current.message.trim() && current.message !== autoMessage.current) return current
        autoMessage.current = pricingMessage(requested)
        return { ...current, message: autoMessage.current }
      })
    }
    window.addEventListener(PRICING_EVENT, onPricingRequest)
    return () => window.removeEventListener(PRICING_EVENT, onPricingRequest)
  }, [])

  // Handle form changes
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  // Tell GA4 the first time someone clicks or tabs into the form
  const handleFormFocus = (e: React.FocusEvent<HTMLFormElement>) => {
    trackFormStart(product ? PRICING_FORM_NAME : FORM_NAME, e.target)
  }

  // Back to a plain message
  const clearProduct = () => {
    setProduct('')
    if (formData.message === autoMessage.current) setFormData({ ...formData, message: '' })
    autoMessage.current = ''
  }

  // Handle form submission
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // sendInquiry also tells GA4 (generate_lead or form_error)
    const result = await sendInquiry({
      form: product ? PRICING_FORM_NAME : FORM_NAME,
      ...(product ? { product } : {}),
      name: formData.name,
      contact: formData.email,
      message: formData.message,
    })
    if (result.status === 'busy') return // an earlier tap is still sending
    setIsSubmitting(false)

    if (result.status !== 'sent') {
      alert(result.message)
      return
    }
    alert("Thanks! Your quote request has been sent. We'll get back to you soon!")
    setFormData(emptyForm)
    setProduct('')
    autoMessage.current = ''
  }

  return {
    formData,
    isSubmitting,
    product,
    clearProduct,
    handleFormChange,
    handleFormFocus,
    handleFormSubmit
  }
}

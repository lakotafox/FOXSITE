// Sends an inquiry from any of the website's forms to FoxBuilt's inbox.
//
// The homepage quote form, the contact form on /products and /search, and the message form
// on a product's details all send each inquiry two ways at once:
// - Netlify Forms keeps it (Netlify's Forms tab) and emails it to the addresses set in its
//   form notifications. The hidden form in public/__forms.html tells Netlify the fields.
// - EmailJS sends the email the /products form always sent. From 20 Nov to 19 Dec 2026 every
//   EmailJS send failed and no inquiry reached Kyle, so it is no longer the only way.
// The visitor sees "sent" when either one worked. Neither address sits in this public repo:
// Netlify's notification settings and the EmailJS template decide where the emails go. To
// use another EmailJS template on some deploys (a test one on Deploy Previews, say), set
// NEXT_PUBLIC_EMAILJS_TEMPLATE_ID for that deploy context in Netlify. Next.js reads it when
// it builds the site. Each send also tells GA4 how it went (lib/track.ts), with the form's
// name and nothing the visitor typed.

import { trackFormError, trackLead } from './track'

// The page Netlify found the hidden form in; a POST there is a form submission.
const NETLIFY_FORM_URL = '/__forms.html'
const NETLIFY_FORM_NAME = 'inquiry'

const EMAILJS_SEND_URL = 'https://api.emailjs.com/api/v1.0/email/send'
const EMAILJS_SERVICE_ID = 'service_axmx4b8'
// EmailJS public keys are meant to ship in the page; this one isn't a secret.
const EMAILJS_PUBLIC_KEY = '_C1u7k95AKuGRXqea'
const DEFAULT_TEMPLATE_ID = 'template_r90th68'

// A send that hasn't finished by then counts as failed, so no button sticks on SENDING...
const SEND_TIMEOUT_MS = 30000

const FAILED_MESSAGE = "Sorry, your message didn't go through. Please try again or call us at (801) 899-9406."

export interface Inquiry {
  form: string // which form it came from, in words Kyle reads in the email
  name: string
  contact: string // what the visitor typed in the "EMAIL / PHONE" box
  message: string
  product?: string // the product the visitor asked about, if any
  page?: string // the page it was sent from; the current page if left out
}

export type InquiryResult =
  | { status: 'sent' }
  | { status: 'busy' } // from inquirySender(): this form is still sending, so the extra tap sent nothing
  | { status: 'invalid' | 'failed'; message: string } // not sent; message tells the visitor why

// An email address, a phone number (anything else with at least 7 digits), or neither.
export function contactKind(contact: string): 'email' | 'phone' | null {
  const text = contact.trim()
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return 'email'
  if ((text.match(/\d/g) || []).length >= 7) return 'phone'
  return null
}

// Why an inquiry can't be sent as it is, in words for the visitor, or null when it can.
export function checkInquiry(inquiry: Inquiry): string | null {
  const contact = inquiry.contact.trim()
  if (!contact) return 'Please enter your email or phone number so we can get back to you.'
  if (contactKind(contact)) return null
  if (contact.includes('@')) return 'Please check your email address, or enter a phone number instead.'
  return 'Please enter a full phone number or an email address so we can get back to you.'
}

// What the EmailJS template fills in. The names are the ones the /products form has always
// sent, so the template works unchanged. There's no recipient here: the template sets it.
export function templateParams(inquiry: Inquiry): Record<string, string> {
  const contact = inquiry.contact.trim()
  const isEmail = contactKind(contact) === 'email'
  // How to reach the visitor and where the message came from, at the top of the message
  // itself, so the email shows them whichever fields the template prints
  const details = [
    `${isEmail ? 'Email' : 'Phone'}: ${contact}`,
    `Form: ${inquiry.form}`,
    ...(inquiry.product ? [`Product: ${inquiry.product}`] : []),
    `Page: ${inquiry.page ?? currentPage()}`,
  ]
  const params: Record<string, string> = {
    from_name: inquiry.name.trim() || 'Website visitor',
    from_email: isEmail ? contact : '',
    phone: isEmail ? '' : contact,
    message: `${details.join('\n')}\n\n${inquiry.message.trim() || '(No message)'}`,
  }
  // Only an email address can take a reply; a phone number stays in the message.
  if (isEmail) params.reply_to = contact
  return params
}

export async function sendInquiry(inquiry: Inquiry): Promise<InquiryResult> {
  const problem = checkInquiry(inquiry)
  if (problem) {
    trackFormError(inquiry.form, 'invalid_contact')
    return { status: 'invalid', message: problem }
  }

  const [saved, emailed] = await Promise.allSettled([
    postToNetlify(netlifyFields(inquiry)),
    postToEmailJS(templateParams(inquiry)),
  ])
  if (saved.status === 'rejected') console.error('Inquiry not saved to Netlify:', saved.reason)
  if (emailed.status === 'rejected') console.error('Inquiry not sent through EmailJS:', emailed.reason)

  if (saved.status === 'rejected' && emailed.status === 'rejected') {
    trackFormError(inquiry.form, 'send_failed')
    return { status: 'failed', message: FAILED_MESSAGE }
  }
  // It reached Kyle one way; say which way broke, so a dead service shows up in GA4
  if (saved.status === 'rejected') trackFormError(inquiry.form, 'netlify_failed')
  if (emailed.status === 'rejected') trackFormError(inquiry.form, 'emailjs_failed')
  trackLead(inquiry.form)
  return { status: 'sent' }
}

// What Netlify Forms keeps: the hidden form in public/__forms.html must list the same names.
export function netlifyFields(inquiry: Inquiry): Record<string, string> {
  return {
    'form-name': NETLIFY_FORM_NAME,
    name: inquiry.name.trim() || 'Website visitor',
    contact: inquiry.contact.trim(),
    message: inquiry.message.trim() || '(No message)',
    form: inquiry.form,
    product: inquiry.product ?? '',
    page: inquiry.page ?? currentPage(),
  }
}

// A sendInquiry for one form on the page: another tap while that form's send is under way
// sends nothing ('busy'). Each form makes its own when it first shows, so a send still
// under way never blocks another form, or a new copy of the same form after the visitor
// moves to another page and back.
export function inquirySender() {
  let sending = false
  return async function send(inquiry: Inquiry): Promise<InquiryResult> {
    if (sending) return { status: 'busy' }
    sending = true
    try {
      return await sendInquiry(inquiry)
    } finally {
      sending = false
    }
  }
}

// A form submission the way a plain HTML form posts one, which is what Netlify Forms reads.
async function postToNetlify(fields: Record<string, string>) {
  const response = await postWithTimeout(NETLIFY_FORM_URL, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  })
  if (!response.ok) throw new Error(`Netlify Forms answered ${response.status}`)
}

// The same request the EmailJS browser library makes, sent directly, so the page doesn't
// load a third-party script to send it.
async function postToEmailJS(templateParams: Record<string, string>) {
  const response = await postWithTimeout(EMAILJS_SEND_URL, {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || DEFAULT_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      template_params: templateParams,
    }),
  })
  if (!response.ok) throw new Error(`EmailJS answered ${response.status}: ${await response.text()}`)
}

async function postWithTimeout(url: string, init: { headers: Record<string, string>; body: string }) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS)
  try {
    return await fetch(url, { method: 'POST', ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

// The page's address, without any #fragment.
function currentPage() {
  if (typeof window === 'undefined') return ''
  const { origin, pathname, search } = window.location
  return origin + pathname + search
}

'use client'

import { trackCall, type CallLocation } from '@/lib/track'

// FoxBuilt's phone number as a link that tells GA4 about the tap, for server-rendered pages
// (a server component can't handle a click itself)
export default function CallLink({
  location,
  className,
  children = 'Call (801) 899-9406',
}: {
  location: CallLocation
  className?: string
  children?: React.ReactNode
}) {
  return (
    <a href="tel:+18018999406" onClick={() => trackCall(location)} className={className}>
      {children}
    </a>
  )
}

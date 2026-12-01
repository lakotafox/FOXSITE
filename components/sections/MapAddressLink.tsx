'use client'

import { useState, type ReactNode } from 'react'
import MapConfirmModal from '@/components/ui/MapConfirmModal'

const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=420+W+Industrial+Dr+Building+LL+Pleasant+Grove+UT+84062'

// The address as a link: opens the same Apple / Google choice as the header pin.
// A real href, so it still goes to Google Maps before the page's script has loaded.
export default function MapAddressLink({ children, className }: { children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <a
        href={MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={(e) => {
          e.preventDefault()
          setOpen(true)
        }}
      >
        {children}
      </a>
      <MapConfirmModal isOpen={open} onClose={() => setOpen(false)} onConfirm={() => setOpen(false)} />
    </>
  )
}

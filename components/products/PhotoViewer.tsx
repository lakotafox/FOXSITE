'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

// The full-screen photo viewer a category page opens from a product's photo (ProductGrid
// loads it on the first tap). It shows one product at a time over the page, like the old
// cards' carousel: swipe on a phone, the arrow buttons or keys elsewhere; the close button,
// Escape or a tap beside the photo closes it. "Request pricing" closes it and uses the
// product's own card button, which fills in the contact form.

export interface ViewerPhoto {
  src: string
  alt: string
  width?: number
  height?: number
  title: string
  model: string
  id: string // the card's id (the product's slug)
}

const SWIPE = 50 // px a finger must travel to change photo

export default function PhotoViewer({
  photos,
  start,
  label,
  onClose,
}: {
  photos: ViewerPhoto[]
  start: number
  label: string
  onClose: () => void
}) {
  const [index, setIndex] = useState(start)
  const [drag, setDrag] = useState(0) // px the photos follow the finger
  const dragRef = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null)
  const swipedRef = useRef(false) // the click that ends a swipe doesn't close the viewer
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const count = photos.length
  const photo = photos[index]

  const go = useCallback((to: number) => setIndex(Math.min(count - 1, Math.max(0, to))), [count])

  // Keys, the page behind held still, and focus on the close button while open
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      else if (event.key === 'ArrowRight') setIndex(i => Math.min(count - 1, i + 1))
      else if (event.key === 'ArrowLeft') setIndex(i => Math.max(0, i - 1))
      else if (event.key === 'Tab') {
        // keep the keyboard inside the viewer
        const items = [...(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])') || [])]
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [count, onClose])

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') return
    dragRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false }
  }
  const onPointerMove = (event: React.PointerEvent) => {
    const start = dragRef.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    if (!start.moved && Math.abs(dx) < 8) return
    start.moved = true
    // resist at the first and last photo
    const edge = (index === 0 && dx > 0) || (index === count - 1 && dx < 0)
    setDrag(edge ? dx / 3 : dx)
  }
  const onPointerEnd = (event: React.PointerEvent) => {
    const start = dragRef.current
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    dragRef.current = null
    swipedRef.current = start.moved
    setDrag(0)
    if (start.moved && Math.abs(dx) > SWIPE) go(index + (dx < 0 ? 1 : -1))
  }

  const requestPricing = () => {
    onClose()
    // the card's own "Request pricing": it fills in the form and scrolls to it
    const card = document.getElementById(photo.id)
    card?.querySelector<HTMLAnchorElement>('a[href="#contact"]')?.click()
  }

  if (!photo) return null

  const arrow =
    'absolute top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-black/50 p-3 text-white transition-colors hover:bg-black/70 disabled:opacity-0 sm:block'

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[100] flex flex-col bg-slate-900 text-white"
    >
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <p className="text-sm tabular-nums text-zinc-300" aria-live="polite">
          {index + 1} / {count}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="rounded-full bg-black/50 p-2.5 text-white transition-colors hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          aria-label="Close photos"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* The photos side by side; the strip slides to the one shown and follows a finger */}
      <div
        className="relative min-h-0 flex-1 touch-pan-y select-none overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <div
          className="flex h-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
          style={{
            transform: `translateX(calc(${-index * 100}% + ${drag}px))`,
            transitionDuration: drag ? '0ms' : undefined,
          }}
        >
          {photos.map((item, i) => (
            <div
              key={item.id || i}
              className="flex h-full w-full shrink-0 items-center justify-center px-4 sm:px-20"
              // a tap beside the photo closes the viewer
              onClick={event => {
                const swiped = swipedRef.current
                swipedRef.current = false
                if (event.target === event.currentTarget && !swiped) onClose()
              }}
              aria-hidden={i !== index}
            >
              {Math.abs(i - index) <= 1 && (
                // eslint-disable-next-line @next/next/no-img-element -- static export: no image optimizer
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  draggable={false}
                  decoding="async"
                  className="max-h-full max-w-full rounded-xl bg-white object-contain p-3 shadow-2xl"
                  // up to half again its own size: many catalog photos are small, and much larger they blur
                  style={{ width: item.width ? `min(100%, ${Math.round(item.width * 1.5)}px)` : undefined, height: 'auto' }}
                />
              )}
            </div>
          ))}
        </div>
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={`${arrow} left-4`} aria-label="Previous product">
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => go(index + 1)} disabled={index === count - 1} className={`${arrow} right-4`} aria-label="Next product">
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-3 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 text-center">
        <div className="min-h-[3.5rem]">
          <p className="text-lg font-bold leading-snug">{photo.title}</p>
          {photo.model && (
            <p className="mt-1 text-sm text-zinc-400">
              Model # <span className="font-mono text-zinc-100">{photo.model}</span>
            </p>
          )}
        </div>
        <div className="flex w-full items-center justify-center gap-3">
          {/* on a phone the arrows sit here, under the thumb */}
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="rounded-full bg-white/10 p-3 disabled:opacity-30 sm:hidden" aria-label="Previous product">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={requestPricing}
            className="rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Request pricing
          </button>
          <button type="button" onClick={() => go(index + 1)} disabled={index === count - 1} className="rounded-full bg-white/10 p-3 disabled:opacity-30 sm:hidden" aria-label="Next product">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

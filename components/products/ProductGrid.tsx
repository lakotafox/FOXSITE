'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import type { ViewerPhoto } from './PhotoViewer'

// A category page's grid of product cards. The cards themselves are server HTML (children);
// this adds two things in the browser, each loaded only when it is used:
//
// - The old /products?category= cards' look (MagicBento): a spotlight that follows the mouse,
//   a glowing border, a particle and a slight tilt on the card under it, and a ripple on
//   click. Only on a wide screen with a mouse, and not for visitors who ask for reduced
//   motion, as ProductsSection turns them off on phones. ./bento-effects (with gsap) loads
//   after the page has, so a phone never downloads it.
// - A tap or click on a product's photo opens it in PhotoViewer, which swipes (or arrows)
//   through the category's other products. Without JavaScript the photo is a plain link to
//   the image file.

const PhotoViewer = dynamic(() => import('./PhotoViewer'), { ssr: false })
const loadViewer = () => import('./PhotoViewer')

const WIDE_WITH_MOUSE = '(min-width: 768px) and (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

// The colour of the glow, as the old cards had it for the category (an "r, g, b" triple)
export function glowColorFor(category: string): string {
  const has = (...words: string[]) => words.some(word => category.includes(word))
  if (has('desk', 'executive', 'reception')) return '220, 38, 38' // red-600
  if (has('chair', 'seat', 'stool', 'sofa', 'lounge')) return '34, 197, 94' // green-500
  if (has('cubicle', 'panel', 'workstation', 'privacy')) return '249, 115, 22' // orange-500
  if (has('storage', 'filing', 'cabinet', 'shelf', 'shelving', 'bookcase', 'locker', 'credenza')) return '59, 130, 246' // blue-500
  if (has('conference', 'meeting', 'collaborative', 'table')) return '251, 146, 60' // amber-400
  return '220, 38, 38'
}

// The products the viewer shows, read from the cards on the page, so the page doesn't carry
// them twice
function readPhotos(grid: HTMLElement): { links: HTMLAnchorElement[]; photos: ViewerPhoto[] } {
  const links = [...grid.querySelectorAll<HTMLAnchorElement>('a[data-photo]')]
  const photos = links.map(link => {
    const card = link.closest('article')
    const img = link.querySelector('img')
    const model = [...(card?.querySelectorAll('dt') || [])].find(term => term.textContent === 'Model #')
    return {
      src: link.getAttribute('href') || '',
      alt: img?.getAttribute('alt') || '',
      width: Number(img?.getAttribute('width')) || undefined,
      height: Number(img?.getAttribute('height')) || undefined,
      title: card?.querySelector('h2')?.textContent || '',
      model: model?.nextElementSibling?.textContent || '',
      id: card?.id || '',
    }
  })
  return { links, photos }
}

export default function ProductGrid({
  category,
  name,
  className,
  children,
}: {
  category: string
  name: string // the category's name, for the viewer's label
  className?: string
  children: React.ReactNode
}) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [viewer, setViewer] = useState<{ photos: ViewerPhoto[]; index: number } | null>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const glowColor = glowColorFor(category)

  // The glow, on a wide screen with a mouse and without reduced motion; on and off as the
  // window changes
  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    const wide = window.matchMedia(WIDE_WITH_MOUSE)
    const reduced = window.matchMedia(REDUCED_MOTION)
    let detach: (() => void) | null = null
    let alive = true
    const update = () => {
      const want = wide.matches && !reduced.matches
      if (want && !detach) {
        detach = () => {} // claimed while the module loads
        import('./bento-effects').then(({ attachBentoEffects }) => {
          if (alive && detach) detach = attachBentoEffects(grid, glowColor)
        })
      } else if (!want && detach) {
        detach()
        detach = null
      }
    }
    update()
    wide.addEventListener('change', update)
    reduced.addEventListener('change', update)
    return () => {
      alive = false
      wide.removeEventListener('change', update)
      reduced.removeEventListener('change', update)
      detach?.()
    }
  }, [glowColor])

  const onClick = useCallback((event: React.MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-photo]')
    const grid = gridRef.current
    // a new tab or window (ctrl, cmd, shift or middle click) still gets the plain image
    if (!link || !grid || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const { links, photos } = readPhotos(grid)
    openerRef.current = link
    setViewer({ photos, index: Math.max(0, links.indexOf(link)) })
  }, [])

  const close = useCallback(() => {
    setViewer(null)
    openerRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <div
        ref={gridRef}
        className={className}
        style={{ '--glow-color': glowColor } as React.CSSProperties}
        data-paused={viewer ? '' : undefined}
        onClick={onClick}
        // start loading the viewer as a finger or the mouse goes down on a photo
        onPointerDown={event => {
          if ((event.target as Element).closest('a[data-photo]')) loadViewer()
        }}
      >
        {children}
      </div>
      {viewer && <PhotoViewer photos={viewer.photos} start={viewer.index} label={`${name} photos`} onClose={close} />}
    </>
  )
}

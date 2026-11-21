// The old product cards' MagicBento look (components/ui/MagicBento.tsx, as ProductsSection
// sets it up), for a category page's server-rendered cards: ProductGrid loads this on a wide
// screen with a mouse. MagicBento wraps each card in its own React component; these cards
// are plain HTML from the server, so the same effects are attached to them here instead.
//
// - a soft spotlight in the category's colour follows the mouse over the grid, and lights
//   the border of the cards near it (.bento-card in app/globals.css reads --glow-x/-y and
//   --glow-intensity)
// - the card under the mouse tilts a little and lets out a particle
// - a click sends a ripple across the card
//
// Nothing happens while the grid has data-paused (the photo viewer is open).

import { gsap } from 'gsap'

const SPOTLIGHT_RADIUS = 250 // as ProductsSection on a wide screen
const PROXIMITY = SPOTLIGHT_RADIUS * 0.5
const FADE_DISTANCE = SPOTLIGHT_RADIUS * 0.75
const TILT = 6 // degrees at the card's edge; gentler than MagicBento's, for cards full of text

export function attachBentoEffects(grid: HTMLElement, color: string): () => void {
  const cards = () => [...grid.querySelectorAll<HTMLElement>('.bento-card')]
  const paused = () => grid.hasAttribute('data-paused')
  const cleanups: (() => void)[] = []

  // The spotlight, as MagicBento's GlobalSpotlight draws it
  const spotlight = document.createElement('div')
  spotlight.setAttribute('aria-hidden', 'true')
  spotlight.style.cssText = `
    position: fixed; left: 0; top: 0; width: 1200px; height: 1200px; border-radius: 50%;
    pointer-events: none; z-index: 30; opacity: 0; transform: translate(-50%, -50%);
    mix-blend-mode: screen;
    background: radial-gradient(circle, rgba(${color}, 0.23) 0%, rgba(${color}, 0.12) 15%,
      rgba(${color}, 0.06) 25%, rgba(${color}, 0.03) 40%, rgba(${color}, 0.015) 65%, transparent 70%);
  `
  document.body.appendChild(spotlight)
  cleanups.push(() => spotlight.remove())

  const dim = () => {
    gsap.to(spotlight, { opacity: 0, duration: 0.3, ease: 'power2.out' })
    for (const card of cards()) card.style.setProperty('--glow-intensity', '0')
  }

  const onMove = (event: MouseEvent) => {
    const rect = grid.getBoundingClientRect()
    const inside =
      event.clientX >= rect.left - 40 && event.clientX <= rect.right + 40 &&
      event.clientY >= rect.top - 40 && event.clientY <= rect.bottom + 40
    if (!inside || paused()) return dim()
    let nearest = Infinity
    for (const card of cards()) {
      const box = card.getBoundingClientRect()
      if (box.bottom < -SPOTLIGHT_RADIUS || box.top > window.innerHeight + SPOTLIGHT_RADIUS) continue
      const distance = Math.max(
        0,
        Math.hypot(event.clientX - (box.left + box.width / 2), event.clientY - (box.top + box.height / 2)) -
          Math.max(box.width, box.height) / 2,
      )
      nearest = Math.min(nearest, distance)
      const glow = distance <= PROXIMITY ? 1 : distance <= FADE_DISTANCE ? (FADE_DISTANCE - distance) / (FADE_DISTANCE - PROXIMITY) : 0
      card.style.setProperty('--glow-x', `${((event.clientX - box.left) / box.width) * 100}%`)
      card.style.setProperty('--glow-y', `${((event.clientY - box.top) / box.height) * 100}%`)
      card.style.setProperty('--glow-intensity', glow.toFixed(3))
      card.style.setProperty('--glow-radius', `${SPOTLIGHT_RADIUS}px`)
    }
    const opacity = nearest <= PROXIMITY ? 0.8 : nearest <= FADE_DISTANCE ? ((FADE_DISTANCE - nearest) / (FADE_DISTANCE - PROXIMITY)) * 0.8 : 0
    gsap.to(spotlight, { left: event.clientX, top: event.clientY, duration: 0.3, ease: 'power3.out', overwrite: 'auto' })
    gsap.to(spotlight, { opacity, duration: opacity > 0 ? 0.6 : 0.8, ease: 'power2.inOut' })
  }
  document.addEventListener('mousemove', onMove, { passive: true })
  document.documentElement.addEventListener('mouseleave', dim)
  cleanups.push(() => {
    document.removeEventListener('mousemove', onMove)
    document.documentElement.removeEventListener('mouseleave', dim)
    for (const card of cards()) card.style.setProperty('--glow-intensity', '0')
  })

  // Tilt, a particle and the click ripple, per card
  for (const card of cards()) {
    let particles: HTMLElement[] = []

    const clearParticles = () => {
      for (const particle of particles) {
        gsap.killTweensOf(particle)
        gsap.to(particle, { scale: 0, opacity: 0, duration: 0.3, ease: 'back.in(1.7)', onComplete: () => particle.remove() })
      }
      particles = []
    }

    const onEnter = () => {
      if (paused()) return
      const { width, height } = card.getBoundingClientRect()
      const particle = document.createElement('div')
      particle.style.cssText = `
        position: absolute; width: 4px; height: 4px; border-radius: 50%; pointer-events: none; z-index: 20;
        left: ${Math.random() * width}px; top: ${Math.random() * height}px;
        background: rgba(${color}, 1); box-shadow: 0 0 6px rgba(${color}, 0.6);
      `
      card.appendChild(particle)
      particles.push(particle)
      gsap.fromTo(particle, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.7)' })
      gsap.to(particle, {
        x: (Math.random() - 0.5) * 100,
        y: (Math.random() - 0.5) * 100,
        rotation: Math.random() * 360,
        duration: 2 + Math.random() * 2,
        ease: 'none',
        repeat: -1,
        yoyo: true,
      })
    }

    const onCardMove = (event: MouseEvent) => {
      if (paused()) return
      const box = card.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      gsap.to(card, { rotateX: -y * 2 * TILT, rotateY: x * 2 * TILT, duration: 0.15, ease: 'power2.out', transformPerspective: 1000 })
    }

    const onLeave = () => {
      clearParticles()
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.3, ease: 'power2.out' })
    }

    const onClick = (event: MouseEvent) => {
      if (paused()) return
      const box = card.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      const reach = Math.max(Math.hypot(x, y), Math.hypot(x - box.width, y), Math.hypot(x, y - box.height), Math.hypot(x - box.width, y - box.height))
      const ripple = document.createElement('div')
      ripple.style.cssText = `
        position: absolute; width: ${reach * 2}px; height: ${reach * 2}px; border-radius: 50%;
        left: ${x - reach}px; top: ${y - reach}px; pointer-events: none; z-index: 20;
        background: radial-gradient(circle, rgba(${color}, 0.4) 0%, rgba(${color}, 0.2) 30%, transparent 70%);
      `
      card.appendChild(ripple)
      gsap.fromTo(ripple, { scale: 0, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.8, ease: 'power2.out', onComplete: () => ripple.remove() })
    }

    card.addEventListener('mouseenter', onEnter)
    card.addEventListener('mousemove', onCardMove)
    card.addEventListener('mouseleave', onLeave)
    card.addEventListener('click', onClick)
    cleanups.push(() => {
      card.removeEventListener('mouseenter', onEnter)
      card.removeEventListener('mousemove', onCardMove)
      card.removeEventListener('mouseleave', onLeave)
      card.removeEventListener('click', onClick)
      for (const particle of particles) particle.remove()
      gsap.killTweensOf(card)
      gsap.set(card, { clearProps: 'transform' })
    })
  }

  return () => cleanups.forEach(cleanup => cleanup())
}

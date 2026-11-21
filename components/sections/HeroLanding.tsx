'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import ImageWithLoader from '@/components/ui/ImageWithLoader'
import { Star3DCSS } from '@/components/ui/Star3D'
import { trackCall } from '@/lib/track'

interface HeroLandingProps {
  galleryImages?: string[]
  getImageUrl?: (imagePath: string) => string
}

export default function HeroLanding({ galleryImages = [], getImageUrl }: HeroLandingProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [imagesLoaded, setImagesLoaded] = useState(false)

  // Cycle through gallery images as background
  useEffect(() => {
    if (galleryImages.length <= 1) return
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % galleryImages.length)
    }, 5000) // Change image every 5 seconds

    return () => clearInterval(interval)
  }, [galleryImages.length])


  // Use first image or a default hero image
  const heroImage = galleryImages.length > 0 && getImageUrl 
    ? getImageUrl(galleryImages[currentImageIndex]) 
    : '/hero-default.jpg'

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-zinc-900">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        {galleryImages.length > 0 && getImageUrl && (
          <div className="absolute inset-0">
            <ImageWithLoader
              src={heroImage}
              alt="FoxBuilt Products"
              fill
              className="object-cover"
              priority
              onLoadComplete={() => setImagesLoaded(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/70 to-slate-900/40" />
          </div>
        )}
        {/* Fallback gradient if no images */}
        {galleryImages.length === 0 && (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-zinc-900" />
        )}
      </div>

      {/* Hero Content: everything a first visit needs on one screen, phone (390x844) and
          desktop (1440x900): who, what and where, then Call and Request pricing. The words
          are owner-confirmed (onsite-fixes.md, fixes 1 and 2). */}
      <div className="relative z-10 container mx-auto px-4 min-h-[calc(100svh-80px)] md:min-h-[calc(100vh-90px)] flex flex-col items-center justify-center gap-4 md:gap-6 pt-6 pb-10 md:pt-24 md:pb-12 text-center">

        {/* The name card. Not the H1: the H1 below says what we sell and where. */}
        <div className="bg-black/50 backdrop-blur-sm border-2 border-white/20 rounded-lg px-4 md:px-8 py-3 md:py-4 inline-block">
          <p className="text-3xl md:text-6xl lg:text-7xl font-bold leading-tight uppercase">
            <span className="text-red-500">Fox</span>
            <span className="text-white">Built</span>{' '}
            <span className="text-blue-500">Office</span>{' '}
            <span className="text-white">Furniture</span>
          </p>
          {/* Plain text, so it reads 1999 from the first frame (fix 20) */}
          <p className="text-white text-sm md:text-xl font-bold mt-1">EST. 1999</p>
        </div>

        <h1 className="max-w-5xl text-3xl md:text-5xl font-black leading-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.6)]">
          New and used office furniture in Pleasant Grove, Utah
        </h1>

        {/* Each word links to its page once that page exists; space planning has none yet */}
        <p className="text-base md:text-2xl font-semibold text-zinc-100 [text-shadow:0_2px_8px_rgba(0,0,0,0.6)]">
          <a href="/products/cubicle-workstations" className="underline decoration-white/40 underline-offset-4 hover:decoration-white">Cubicles</a>
          {' · '}Space planning{' · '}
          <a href="/office-furniture-installation" className="underline decoration-white/40 underline-offset-4 hover:decoration-white">Delivery and installation</a>
        </p>

        {/* Plain links, so both work before any script loads */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <a
            href="tel:+18018999406"
            onClick={() => trackCall('hero')}
            className="inline-flex min-h-12 items-center justify-center bg-red-600 hover:bg-red-500 text-white font-bold text-base md:text-lg px-6 py-3 rounded-md shadow-lg shadow-red-900/20 transition-colors"
          >
            Call (801) 899-9406
          </a>
          <Link
            href="/products"
            prefetch={false}
            className="inline-flex min-h-12 items-center justify-center bg-white hover:bg-zinc-200 text-slate-900 font-bold text-base md:text-lg px-6 py-3 rounded-md shadow-lg transition-colors"
          >
            Browse products
          </Link>
          <a
            href="#contact"
            className="inline-flex min-h-12 items-center justify-center bg-slate-900/60 border border-white/40 hover:border-white/70 hover:bg-white/10 text-white font-bold text-base md:text-lg px-6 py-3 rounded-md transition-colors"
          >
            Request pricing
          </a>
        </div>

        {/* The Google listing: rating and review count as plain text, no rating markup */}
        <a
          href="https://maps.google.com/?cid=4003627985772109406"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 hover:scale-105 transition-transform"
        >
          <Star3DCSS filled={true} size={22} />
          <Star3DCSS filled={true} size={22} />
          <Star3DCSS filled={true} size={22} />
          <Star3DCSS filled={true} size={22} />
          <Star3DCSS filled={true} size={22} />
          <span className="text-white text-base md:text-lg font-bold ml-2">5.0 on Google · 115 reviews</span>
        </a>

      </div>

    </section>
  )
}
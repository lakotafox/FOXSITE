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

      {/* Hero Content: kept short on purpose (Khabe: "too much text"): who, what and where in one
          heading, then Call and Browse products, then the Google rating. */}
      <div className="relative z-10 container mx-auto px-4 min-h-[calc(100svh-80px)] md:min-h-[calc(100vh-90px)] flex flex-col items-center justify-center gap-4 md:gap-6 pt-6 pb-10 md:pt-24 md:pb-12 text-center">

        {/* One heading: the name big, then what we sell and where in one small line. Both are
            in the H1, so Google reads "office furniture in Pleasant Grove" as the page's topic. */}
        <h1 className="bg-black/50 backdrop-blur-sm border-2 border-white/20 rounded-lg px-4 md:px-8 py-3 md:py-4 inline-block">
          <span className="block text-3xl md:text-6xl lg:text-7xl font-bold leading-tight uppercase">
            <span className="text-red-500">Fox</span>
            <span className="text-white">Built</span>{' '}
            <span className="text-blue-500">Office</span>{' '}
            <span className="text-white">Furniture</span>
          </span>
          {/* Plain text, so it reads 1999 from the first frame */}
          <span className="block text-white text-sm md:text-xl font-bold mt-1">EST. 1999</span>
          <span className="block mt-2 text-sm md:text-lg font-medium text-zinc-200">
            New &amp; used office furniture · Pleasant Grove, UT
          </span>
        </h1>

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
        </div>

        {/* The Google listing: rating as plain text, no rating markup */}
        <a
          href="https://maps.google.com/?cid=4003627985772109406"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="5.0 stars on Google from 115 reviews"
          className="flex items-center gap-1 hover:scale-105 transition-transform"
        >
          <Star3DCSS filled={true} size={20} />
          <Star3DCSS filled={true} size={20} />
          <Star3DCSS filled={true} size={20} />
          <Star3DCSS filled={true} size={20} />
          <Star3DCSS filled={true} size={20} />
          <span className="text-white text-sm md:text-base font-semibold ml-2">5.0 on Google</span>
        </a>

      </div>

    </section>
  )
}
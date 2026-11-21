'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ChevronRight, Star, Shield, Truck } from 'lucide-react'
import ImageWithLoader from '@/components/ui/ImageWithLoader'
import { Star3DCSS } from '@/components/ui/Star3D'
import RollingYearCounter from '@/components/ui/RollingYearCounter'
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

      {/* Hero Content */}
      <div className="relative z-10 container mx-auto px-4 min-h-screen flex flex-col">
        
        {/* Rating Section - Near top */}
        <div className="flex justify-center pt-20 md:pt-24">
          <a 
            href="https://maps.google.com/?cid=4003627985772109406"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:scale-105 transition-transform cursor-pointer"
          >
            <Star3DCSS filled={true} size={35} />
            <Star3DCSS filled={true} size={35} />
            <Star3DCSS filled={true} size={35} />
            <Star3DCSS filled={true} size={35} />
            <Star3DCSS filled={true} size={35} />
            <span className="text-white text-3xl font-bold ml-4">5.0 Rated</span>
          </a>
        </div>

        {/* Main Title - Centered */}
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-black/50 backdrop-blur-sm border-2 border-white/20 rounded-lg px-4 md:px-8 py-3 md:py-6 inline-block">
            {/* Reads "FoxBuilt Office Furniture" to screen readers and search engines; the
                screen-reader-only space and word leave the look unchanged */}
            <h1 className="text-3xl md:text-8xl lg:text-9xl font-bold leading-tight mb-2 uppercase">
              <span className="text-red-500">Fox</span>
              <span className="text-white">Built</span>
              <span className="sr-only"> </span>
              <span className="text-blue-500">Office</span>
              <span className="sr-only"> Furniture</span>
            </h1>
            {/* EST. 1999 */}
            <div className="flex items-center justify-center mb-1">
              <span className="text-white text-sm md:text-xl font-bold">EST.</span>
              <RollingYearCounter year={1999} delay={3} duration={5} className="text-white text-sm md:text-xl font-bold ml-1" />
            </div>
            {/* Sub-headline */}
            <p className="text-sm md:text-2xl lg:text-3xl italic text-right">
              <span className="text-yellow-400">Your</span>
              <span className="text-white"> vision, realized</span>
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pb-16">
          <a
            href="tel:+18018999406"
            onClick={() => trackCall('hero')}
            className="bg-red-600 hover:bg-red-500 text-white font-bold text-base md:text-lg px-6 py-3 rounded-md shadow-lg shadow-red-900/20 transition-colors"
          >
            Call (801) 899-9406
          </a>
          <Link
            href="/products"
            prefetch={false}
            className="bg-white hover:bg-zinc-200 text-slate-900 font-bold text-base md:text-lg px-6 py-3 rounded-md shadow-lg transition-colors"
          >
            Browse products
          </Link>
          <button
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            className="border border-white/20 hover:border-white/40 hover:bg-white/5 text-white font-bold text-base md:text-lg px-6 py-3 rounded-md transition-colors"
          >
            Get a Free Quote
          </button>
        </div>

      </div>

    </section>
  )
}
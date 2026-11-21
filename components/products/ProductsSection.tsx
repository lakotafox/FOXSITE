'use client'

import CroppedImageWithLoader from '@/components/ui/CroppedImageWithLoader'
import MagicBento, { ParticleCard } from '@/components/ui/MagicBento'
import CatalogImage from './CatalogImage'
import PricingButton from './PricingButton'
import type { CatalogProduct } from '@/lib/catalog'

type Product = CatalogProduct & { category?: string }

interface ProductsSectionProps {
  products: Product[]
  category: string
  cropSettings: {[key: string]: {scale: number, x: number, y: number}}
  onImageClick: (imageSrc: string, imageAlt: string, category: string, index: number) => void
  isCarouselOpen?: boolean
}

export default function ProductsSection({ 
  products, 
  category, 
  cropSettings, 
  onImageClick,
  isCarouselOpen = false
}: ProductsSectionProps) {
  // Image URL helper function
  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return "/placeholder.svg"
    return imagePath
  }

  // Get glow color based on category
  const getGlowColor = () => {
    // Map categories to colors
    if (category.includes('desk') || category.includes('executive') || category.includes('reception')) {
      return '220, 38, 38' // red-600 for desk-related
    }
    if (category.includes('chair') || category.includes('seat') || category.includes('stool') || category.includes('sofa') || category.includes('lounge')) {
      return '34, 197, 94' // green-500 for seating
    }
    if (category.includes('cubicle') || category.includes('panel') || category.includes('workstation') || category.includes('privacy')) {
      return '249, 115, 22' // orange-500 for cubicles
    }
    if (category.includes('storage') || category.includes('filing') || category.includes('cabinet') || category.includes('shelf') || category.includes('bookcase') || category.includes('locker') || category.includes('credenza')) {
      return '59, 130, 246' // blue-500 for storage
    }
    if (category.includes('conference') || category.includes('meeting') || category.includes('collaborative') || category.includes('table')) {
      return '251, 146, 60' // amber-400 for conference
    }
    // Default to red
    return '220, 38, 38'
  }

  return (
    <section className="py-20 bg-slate-800">
      <div className="container mx-auto px-4">
        {/* Products Grid with MagicBento */}
        <MagicBento
          textAutoHide={false}
          enableStars={true}
          enableSpotlight={typeof window !== 'undefined' && window.innerWidth >= 768 && !isCarouselOpen}
          enableBorderGlow={typeof window !== 'undefined' && window.innerWidth >= 768 && !isCarouselOpen}
          enableTilt={true}
          enableMagnetism={false}
          clickEffect={true}
          spotlightRadius={typeof window !== 'undefined' && window.innerWidth < 768 ? 450 : 250}
          particleCount={1}
          glowColor={getGlowColor()}
          disableAnimations={isCarouselOpen}
        >
          {products.map((product, index) => (
            <ParticleCard
              key={product.id}
              className={`card featured-card card--border-glow ring-2 ${
                category.includes('desk') || category.includes('executive') || category.includes('reception') ? "ring-red-500" :
                category.includes('chair') || category.includes('seat') || category.includes('stool') || category.includes('sofa') || category.includes('lounge') ? "ring-green-500" :
                category.includes('cubicle') || category.includes('panel') || category.includes('workstation') || category.includes('privacy') ? "ring-orange-500" :
                category.includes('storage') || category.includes('filing') || category.includes('cabinet') || category.includes('shelf') || category.includes('bookcase') || category.includes('locker') || category.includes('credenza') ? "ring-blue-500" :
                category.includes('conference') || category.includes('meeting') || category.includes('collaborative') || category.includes('table') ? "ring-amber-400" :
                "ring-red-500"
              }`}
              style={{
                backgroundColor: '#060010',
                '--glow-color': getGlowColor(),
              } as React.CSSProperties}
              particleCount={1}
              glowColor={getGlowColor()}
              enableTilt={!isCarouselOpen}
              clickEffect={!isCarouselOpen}
              enableMagnetism={false}
              disableAnimations={isCarouselOpen}
            >
              <div 
                className="card__image relative"
                onPointerDown={(e) => {
                  const isMobile = window.innerWidth < 768
                  
                  if (isMobile) {
                    // Mobile: detect press and hold in center 85%
                    const target = e.currentTarget
                    const rect = target.getBoundingClientRect()
                    const x = (e.clientX - rect.left) / rect.width
                    const y = (e.clientY - rect.top) / rect.height
                    
                    const centerThreshold = 0.85
                    const margin = (1 - centerThreshold) / 2
                    
                    if (x > margin && x < (1 - margin) && y > margin && y < (1 - margin)) {
                      // Start timer for press and hold
                      const timer = window.setTimeout(() => {
                        onImageClick(getImageUrl(product.image), product.title, category, index)
                      }, 400) // 400ms hold time
                      
                      // Store timer ID to clear on release
                      target.dataset.pressTimer = timer.toString()
                    }
                  }
                }}
                onPointerUp={(e) => {
                  // Clear timer on release
                  const timer = e.currentTarget.dataset.pressTimer
                  if (timer) {
                    clearTimeout(parseInt(timer))
                    delete e.currentTarget.dataset.pressTimer
                  }
                }}
                onPointerCancel={(e) => {
                  // Clear timer if cancelled
                  const timer = e.currentTarget.dataset.pressTimer
                  if (timer) {
                    clearTimeout(parseInt(timer))
                    delete e.currentTarget.dataset.pressTimer
                  }
                }}
                onClick={(e) => {
                  const isMobile = window.innerWidth < 768
                  
                  if (isMobile) {
                    // Mobile: only center 85% is tappable (avoid corners/edges)
                    const rect = e.currentTarget.getBoundingClientRect()
                    const x = (e.clientX - rect.left) / rect.width
                    const y = (e.clientY - rect.top) / rect.height
                    
                    const centerThreshold = 0.85
                    const margin = (1 - centerThreshold) / 2
                    
                    if (x > margin && x < (1 - margin) && y > margin && y < (1 - margin)) {
                      onImageClick(getImageUrl(product.image), product.title, category, index)
                    }
                  } else {
                    // Desktop: entire image is clickable
                    onImageClick(getImageUrl(product.image), product.title, category, index)
                  }
                }}
              >
                {product.imageSmall ? (
                  // a catalog product: its cropped photo on white, as on its category page
                  <div className="absolute inset-0 bg-white">
                    <CatalogImage
                      product={product}
                      sizes="(min-width: 768px) 400px, 92vw"
                      className="h-full w-full object-contain p-3"
                    />
                  </div>
                ) : (
                  <CroppedImageWithLoader
                    src={getImageUrl(product.image)}
                    alt={product.title}
                    crop={cropSettings[product.image] || { scale: 1, x: 50, y: 50 }}
                    width={500}
                    height={500}
                    className="w-full h-full object-contain"
                    unoptimized
                  />
                )}
              </div>
              
              <div className="card__content">
                {/* catalog names are long and differ at the end ("...with Credenza", "...with
                    Return"), so they get three smaller lines instead of two */}
                <h2
                  className="card__title"
                  style={product.imageSmall ? { fontSize: '1.125rem', WebkitLineClamp: 3, minHeight: '3.6em', maxHeight: '3.6em' } : undefined}
                >
                  {product.title}
                </h2>
                {product.imageSmall ? (
                  // a catalog product: what buyers search for, as the catalog prints it
                  <dl className="mt-2 grid grid-cols-[auto,minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
                    {product.model && (<><dt className="text-zinc-400">Model #</dt><dd className="min-w-0 font-mono text-[13px] text-zinc-100 [overflow-wrap:anywhere]">{product.model}</dd></>)}
                    {product.parts && (<><dt className="text-zinc-400">Parts</dt><dd className="line-clamp-2 min-w-0 font-mono text-xs text-zinc-100 [overflow-wrap:anywhere]">{product.parts}</dd></>)}
                    {product.dimensions && (<><dt className="text-zinc-400">Dimensions</dt><dd className="min-w-0 text-zinc-200 [overflow-wrap:anywhere]">{product.dimensions}</dd></>)}
                    {product.finish && (<><dt className="text-zinc-400">Finish</dt><dd className="line-clamp-2 min-w-0 text-zinc-200 [overflow-wrap:anywhere]">{product.finish}</dd></>)}
                  </dl>
                ) : (
                  <>
                    {product.description && (
                      <p className="card__description">{product.description}</p>
                    )}
                    {product.features && (
                      <ul className="card__features">
                        {product.features.map((feature, idx) => (
                          <li key={idx}>
                            <span style={{
                              backgroundColor: category === "new"
                                ? "rgb(220, 38, 38)"
                                : category === "battleTested"
                                  ? "rgb(37, 99, 235)"
                                  : "rgb(34, 197, 94)"
                            }}></span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
                {/* Never a price: Kyle quotes each order, so the card asks for one */}
                <PricingButton
                  product={product}
                  category={product.category || category}
                  className="mt-auto inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-red-500"
                />
              </div>
            </ParticleCard>
          ))}
        </MagicBento>
      </div>
    </section>
  )
}
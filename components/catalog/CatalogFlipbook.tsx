'use client'

import { useState } from 'react'

// The 2026 catalog as a flipbook (hosted by FlipHTML5). The loading label covers only the
// flipbook's own box, so the rest of /catalog shows as soon as the page arrives.
export default function CatalogFlipbook() {
  const [isLoading, setIsLoading] = useState(true)

  return (
    <div className="relative bg-slate-900" style={{ minHeight: 'calc(100vh - 80px)' }}>
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900">
          <p className="text-xl font-black text-white">LOADING CATALOG...</p>
        </div>
      )}

      {/* FoxBuilt logo in the top right corner of the flipbook */}
      <div className="pointer-events-none absolute right-4 top-4 z-20">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export: no image optimizer */}
        <img src="/images/foxbuilt-logo.png" alt="FoxBuilt" className="h-10 w-auto" />
      </div>

      <iframe
        src="https://online.fliphtml5.com/klihw/N9NE_West_Catalog_Web-2026/"
        title="FoxBuilt 2026 office furniture catalog, as a flipbook"
        className="block w-full"
        style={{ minHeight: 'calc(100vh - 80px)', border: 0 }}
        allowFullScreen
        onLoad={() => setIsLoading(false)}
      />
    </div>
  )
}

'use client'

import { useState } from 'react'

const FLIPBOOK_URL = 'https://online.fliphtml5.com/klihw/N9NE_West_Catalog_Web-2026/'

// The 2026 catalog as a flipbook (hosted by FlipHTML5). It loads only when a visitor asks
// for it: the flipbook pulls about 2 MB and FlipHTML5's own scripts, which a phone on a slow
// connection shouldn't pay for just by opening /catalog. Until then the catalog's cover (a
// 17 KB picture) and a button hold its place. The loading label covers only the flipbook's
// own box, so the rest of /catalog stays readable while it loads.
export default function CatalogFlipbook() {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  if (!open) {
    return (
      <div className="bg-slate-900 px-4 py-8 md:py-12">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center md:flex-row md:gap-10 md:text-left">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export: no image optimizer */}
          <img
            src="/images/catalog-cover-400.webp"
            width={400}
            height={566}
            alt="Cover of FoxBuilt's 2026 office furniture catalog"
            className="h-auto w-44 shrink-0 rounded-lg shadow-2xl ring-1 ring-white/10 md:w-60"
          />
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">Flip through the catalog</h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-300">
              All 164 pages, as a flipbook you can page through. It opens right here and takes a moment to load on
              a slow connection.
            </p>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-5 inline-flex items-center rounded-lg bg-red-600 px-5 py-3 font-bold text-white transition-colors hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Open the flipbook
            </button>
          </div>
        </div>
      </div>
    )
  }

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
        src={FLIPBOOK_URL}
        title="FoxBuilt 2026 office furniture catalog, as a flipbook"
        className="block w-full"
        style={{ minHeight: 'calc(100vh - 80px)', border: 0 }}
        allowFullScreen
        onLoad={() => setIsLoading(false)}
      />
    </div>
  )
}

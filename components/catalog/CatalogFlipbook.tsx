'use client'

import dynamic from 'next/dynamic'

// /catalog's flipbook: the site's own page-turning catalog (the one that used to sit on the
// homepage), shown straight away, with no extra button and no outside viewer or ad.
const TurnJSSimple = dynamic(() => import('@/components/ui/TurnJSSimple'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-slate-800">
      <div className="text-xl font-black text-white">LOADING CATALOG...</div>
    </div>
  ),
})

export default function CatalogFlipbook() {
  return (
    <section aria-label="Catalog flipbook" className="relative bg-slate-800" style={{ height: '85vh', zIndex: 30 }}>
      <TurnJSSimple />
    </section>
  )
}

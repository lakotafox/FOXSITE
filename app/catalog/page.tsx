import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import CatalogFlipbook from '@/components/catalog/CatalogFlipbook'
import CallLink from '@/components/products/CallLink'
import ContactForm from '@/components/products/ContactForm'
import Footer from '@/components/sections/Footer'

// /catalog: the 2026 catalog as the site's own flipbook, then one line and a button to the
// products. No link to public/Catalog.pdf: the dealer catalog prints list prices, and Kyle
// doesn't publish prices (scripts/check-build.mjs fails a page that links to it).

const PAGES = 164 // pages in the catalog

export default function CatalogPage() {
  return (
    <div className="min-h-screen bg-slate-900">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 border-b-4 border-yellow-500 bg-black px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-white transition-colors hover:text-yellow-500">
          <ArrowLeft className="h-5 w-5" />
          <span className="font-black">BACK TO HOME</span>
        </Link>
        <h1 className="text-right text-base font-black text-white md:text-2xl">2026 OFFICE FURNITURE CATALOG</h1>
      </div>

      <CatalogFlipbook />

      {/* One line and a button under the flipbook: the product pages carry the details. */}
      <main className="border-t border-white/10 bg-slate-900 text-zinc-300">
        <section className="container mx-auto max-w-3xl px-4 py-10 text-center">
          <p className="text-base leading-relaxed md:text-lg">
            Our {PAGES}-page 2026 catalog: desks, cubicles, tables and seating. Questions?{' '}
            <CallLink location="catalog_page" className="font-semibold text-red-400 underline-offset-4 hover:underline">
              Call (801) 899-9406
            </CallLink>
          </p>
          <Link
            href="/products"
            prefetch={false}
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-md bg-white px-6 py-3 font-bold text-slate-900 transition-colors hover:bg-zinc-200"
          >
            Browse all products →
          </Link>
        </section>
      </main>

      <ContactForm />
      <Footer />
    </div>
  )
}

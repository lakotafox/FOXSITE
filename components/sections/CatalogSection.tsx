import Link from 'next/link'

// The catalog on /: its cover and one button to /catalog, where the flipbook lives. The
// flipbook used to load here, which made the homepage heavy on a slow phone.
export default function CatalogSection() {
  return (
    <section id="catalog" aria-labelledby="catalog-heading" className="bg-slate-800 border-b border-slate-700">
      <div className="container mx-auto px-4 py-12 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
        <Link href="/catalog" prefetch={false} className="block shrink-0" tabIndex={-1} aria-hidden="true">
          <img
            src="/images/catalog-cover-480.webp"
            width={480}
            height={679}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-48 md:w-64 h-auto rounded-md shadow-2xl shadow-black/40 rotate-[-2deg] hover:rotate-0 transition-transform"
          />
        </Link>
        <div className="text-center md:text-left">
          <h2 id="catalog-heading" className="text-2xl md:text-4xl font-bold text-white">2026 Office Furniture Catalog</h2>
          <p className="mt-2 text-zinc-300">Flip through every page.</p>
          <Link
            href="/catalog"
            prefetch={false}
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-md bg-orange-500 hover:bg-orange-400 px-6 py-3 font-bold text-slate-900 transition-colors"
          >
            Open the catalog →
          </Link>
        </div>
      </div>
    </section>
  )
}

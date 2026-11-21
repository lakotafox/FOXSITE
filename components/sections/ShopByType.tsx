import Link from 'next/link'

// On /: one big button to the products, instead of a block of text and pills (Khabe: "a
// button to go to them would be best"). Search engines still reach every product page
// from the footer's links and from /products.
export default function ShopByType() {
  return (
    <section aria-label="Products" className="bg-slate-800 border-b border-slate-700">
      <div className="container mx-auto px-4 py-10 text-center">
        <Link
          href="/products"
          prefetch={false}
          className="inline-flex min-h-14 items-center justify-center rounded-lg bg-white px-10 py-4 text-lg md:text-xl font-bold text-slate-900 shadow-lg hover:bg-zinc-200 transition-colors"
        >
          Browse all products →
        </Link>
      </div>
    </section>
  )
}

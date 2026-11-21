import Link from 'next/link'
import ProductCard from '@/components/products/ProductCard'
import { categoryHref } from '@/lib/catalog'
import type { CategoryData } from '@/lib/catalog-server'

// One product type on a hub page (/products/office-chairs, /products/office-desks): a line
// on what the type is for, a few of its products as real cards with Request pricing, and a
// plain link to the type's own page with all of them. Google counts a page that only
// funnels visitors elsewhere as a doorway, so a hub shows products, not only links.
export default function HubSection({
  category,
  heading,
  blurb,
  show = 4,
}: {
  category: CategoryData
  heading: string
  blurb: React.ReactNode
  show?: number
}) {
  const { id, name, products } = category
  if (!products.length) return null
  const href = categoryHref(id)
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 border-b border-white/10 bg-slate-800">
      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-3xl">
            <h2 id={`${id}-heading`} className="text-2xl font-bold text-white md:text-3xl">{heading}</h2>
            <p className="mt-2 text-base leading-relaxed text-zinc-300">{blurb}</p>
          </div>
          <Link
            href={href}
            prefetch={false}
            className="inline-flex min-h-11 items-center font-semibold text-red-400 underline-offset-4 hover:text-red-300 hover:underline"
          >
            See all {products.length} {name.toLowerCase()} →
          </Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.slice(0, show).map(product => (
            <ProductCard key={product.slug || product.id} product={product} category={id} />
          ))}
        </div>
      </div>
    </section>
  )
}

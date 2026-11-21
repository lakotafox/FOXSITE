import CatalogImage from './CatalogImage'
import PricingButton from './PricingButton'
import type { CatalogProduct } from '@/lib/catalog'

// The width a card's photo takes in ProductGrid's columns, for the browser's choice of file
export const CARD_IMAGE_SIZES = '(min-width: 1280px) 290px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw'

// One product on a category page, all in the first HTML: photo, name, model number (or the
// parts list of a workstation built from parts), dimensions and finish as the catalog
// prints them, the catalog's description, and a "Request pricing" link to the contact form.
// There is never a price.
export default function ProductCard({ product, category }: { product: CatalogProduct; category: string }) {
  const details = [
    product.model ? { term: 'Model #', value: product.model, mono: true } : null,
    product.parts ? { term: 'Parts', value: product.parts, mono: true } : null,
    product.dimensions ? { term: 'Dimensions', value: product.dimensions, mono: false } : null,
    product.finish ? { term: 'Finish', value: product.finish, mono: false } : null,
  ].filter(Boolean) as { term: string; value: string; mono: boolean }[]
  // the series above the name, unless the name already starts with it ("Classic Laminate ...")
  const seriesName = (product.series || '').replace(/\s+(Series|Collection)$/i, '')
  const showSeries = seriesName && !product.title.toLowerCase().startsWith(seriesName.toLowerCase())

  return (
    <article
      id={product.slug}
      className="group flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900 transition-colors hover:border-white/25"
    >
      <div className="relative aspect-[4/3] bg-white">
        <CatalogImage
          product={product}
          sizes={CARD_IMAGE_SIZES}
          className="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        {showSeries && (
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{product.series}</p>
        )}
        <h2 className="text-lg font-bold leading-snug text-white">{product.title}</h2>
        {details.length > 0 && (
          <dl className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-sm">
            {details.map(detail => (
              <div key={detail.term} className="contents">
                <dt className="text-zinc-500">{detail.term}</dt>
                <dd className={detail.mono ? 'break-words font-mono text-[13px] text-zinc-100' : 'text-zinc-200'}>
                  {detail.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {product.description && <p className="line-clamp-3 text-sm leading-relaxed text-zinc-400">{product.description}</p>}
        {(product.features?.length > 0 || product.catalogPage) && (
          <details className="text-sm text-zinc-400">
            <summary className="cursor-pointer select-none text-zinc-300 hover:text-white">More details</summary>
            {product.features?.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {product.features.map(feature => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            )}
            {product.catalogPage && <p className="mt-2 text-zinc-500">2026 catalog, page {product.catalogPage}</p>}
          </details>
        )}
        <PricingButton
          // only what the button uses: the page carries a client component's props twice
          product={{ id: product.id, slug: product.slug, title: product.title, model: product.model, parts: product.parts }}
          category={category}
          className="mt-auto inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        />
      </div>
    </article>
  )
}

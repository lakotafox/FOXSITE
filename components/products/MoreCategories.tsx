import Link from 'next/link'
import CatalogImage from './CatalogImage'
import { CATEGORIES, CATEGORY_PAGES, type CatalogProduct } from '@/lib/catalog'
import { readCategory } from '@/lib/catalog-server'

// The end of a category page: a photo card for each other category in the same group, so a
// visitor who reaches the bottom of Side Tables keeps browsing (Sofas, Lounge Chairs...)
// instead of hitting a list of buttons. Plain server HTML: the links and photos are in the
// first HTML. Each card shows the category's first product with the sharpest photo.

const CARD_IMAGE_SIZES = '(min-width: 1280px) 300px, (min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw'

function bestPhoto(products: CatalogProduct[]): CatalogProduct | undefined {
  const withPhoto = products.filter(product => product.imageSmall)
  return [...withPhoto].sort((a, b) => (b.imageWidth || 0) - (a.imageWidth || 0))[0]
}

export default function MoreCategories({ current }: { current: string }) {
  const group = CATEGORIES.find(category => category.id === current)?.group
  const siblings = CATEGORIES.filter(
    category =>
      category.group === group &&
      category.id !== current &&
      (CATEGORY_PAGES as readonly string[]).includes(category.id),
  )
    .map(category => ({ category, photo: bestPhoto(readCategory(category.id).products) }))
    .filter(card => card.photo)

  if (siblings.length === 0) return null

  return (
    <nav aria-label={`More in ${group}`}>
      <p className="mb-4 text-lg font-bold text-white">More in {group}</p>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {siblings.map(({ category, photo }) => (
          <li key={category.id}>
            <Link
              href={`/products/${category.id}`}
              prefetch={false}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 transition-colors hover:border-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <span className="relative block aspect-[4/3] overflow-hidden bg-white">
                <CatalogImage
                  product={photo as CatalogProduct}
                  sizes={CARD_IMAGE_SIZES}
                  className="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </span>
              <span className="flex items-center justify-between gap-3 p-4">
                <span className="text-lg font-black tracking-tight text-white">{category.name}</span>
                <span aria-hidden="true" className="text-red-400">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

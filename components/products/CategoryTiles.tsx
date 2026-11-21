import Link from 'next/link'
import CatalogImage from './CatalogImage'
import CallLink from './CallLink'
import { CATEGORIES, CATEGORY_PAGES, type CatalogProduct } from '@/lib/catalog'
import { readCategory } from '@/lib/catalog-server'
import { getCategoryNames } from '@/lib/category-names'

// /products' first screen: one big photo tile per group of categories (the header's
// menus), each with the group's product count and a link to each of its categories. All of
// it is in the first HTML: every category page is linked from here, as plain links.
//
// Each tile's photo is a product from one of the group's categories, picked by hand for a
// clear, wide photo; the photo links to that category. If the product is gone from its file,
// the category's first product with a photo stands in.
//
// The links don't prefetch (as in CategoryTabs): Next would otherwise download every
// category page's data as soon as the tiles come into view.

const GROUPS = [
  { key: 'desks-workstations', name: 'Desks & Workstations', accent: 'bg-red-600', photo: ['executive-desks', 'classic-laminate-executive-bowfront-desk-with-credenza-claud1000r'] },
  { key: 'cubicles', name: 'Cubicles', accent: 'bg-orange-500', photo: ['cubicle-workstations', 'webb-panel-height-adjustable-workstations-with-overhead-cabinets'] },
  { key: 'seating', name: 'Seating', accent: 'bg-green-500', photo: ['task-chairs', 'konfurb-nuv-flex-back-chair-58811'] },
  { key: 'storage', name: 'Storage', accent: 'bg-blue-500', photo: ['bookcases', 'classic-laminate-71in-high-bookcase-with-laminate-door-kit-pl156'] },
  { key: 'conference-meeting', name: 'Conference & Meeting', accent: 'bg-amber-400', photo: ['conference-tables', 'boat-shape-conference-table-with-metal-va-legs-sigbs4236n-metal'] },
  { key: 'reception-lounge', name: 'Reception & Lounge', accent: 'bg-red-600', photo: ['sofas', 'konfurb-konnect-reception-seating-with-konnect-panels'] },
] as const

// The photos a phone shows before scrolling (the first tile; two on a wide screen's first
// row of three): they load first, as on the category pages. The rest are lazy.
const PRIORITY_PHOTOS = 2

// The width a tile's photo takes in the grid below, for the browser's choice of file
const TILE_IMAGE_SIZES = '(min-width: 1280px) 400px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw'

export default async function CategoryTiles() {
  const names = await getCategoryNames()
  const withPages = CATEGORIES.filter(category => (CATEGORY_PAGES as readonly string[]).includes(category.id))
  const data = Object.fromEntries(withPages.map(category => [category.id, readCategory(category.id)]))

  const tiles = GROUPS.map(group => {
    const categories = withPages
      .filter(category => category.group === group.name)
      .map(category => ({
        id: category.id,
        name: names.subcategories[category.id] || category.name,
        count: data[category.id].products.length,
      }))
    const [photoCategory, photoSlug] = group.photo
    const products: CatalogProduct[] = data[photoCategory]?.products || []
    const photo = products.find(product => product.slug === photoSlug) || products.find(product => product.imageSmall)
    return {
      ...group,
      name: names.groups[group.key] || group.name,
      categories,
      count: categories.reduce((sum, category) => sum + category.count, 0),
      photo: photo ? { product: photo, category: photoCategory } : null,
    }
  }).filter(tile => tile.categories.length > 0)

  return (
    <nav aria-label="Product categories">
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {tiles.map((tile, index) => (
          <li
            key={tile.key}
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 shadow-lg shadow-black/20 transition-colors hover:border-white/25"
          >
            {tile.photo && (
              <Link
                href={`/products/${tile.photo.category}`}
                prefetch={false}
                tabIndex={-1}
                className="relative block aspect-[16/9] overflow-hidden bg-white sm:aspect-[4/3] lg:aspect-[16/10]"
              >
                <CatalogImage
                  product={tile.photo.product}
                  sizes={TILE_IMAGE_SIZES}
                  priority={index < PRIORITY_PHOTOS}
                  className="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${tile.accent}`} />
              </Link>
            )}
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">{tile.name}</h2>
                <p className="shrink-0 text-sm text-zinc-400">
                  <span className="font-semibold text-zinc-200">{tile.count}</span> products
                </p>
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {tile.categories.map(category => (
                  <li key={category.id} className="min-w-0">
                    <Link
                      href={`/products/${category.id}`}
                      prefetch={false}
                      className="flex h-full min-h-[44px] items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium leading-tight text-zinc-100 transition-colors hover:border-white/30 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <span className="min-w-0">{category.name}</span>
                      <span className="shrink-0 text-xs text-zinc-400">{category.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-zinc-400">
        Every product is from our 2026 catalog. We quote every order:{' '}
        <CallLink location="category" className="font-semibold text-red-400 underline-offset-4 hover:underline">
          call (801) 899-9406
        </CallLink>
        .
      </p>
    </nav>
  )
}

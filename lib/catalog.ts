// Products from FoxBuilt's 2026 dealer catalog, as the site shows them: one file per
// category in public/products-<category>.json, each product with the model number,
// dimensions and finish copied from its catalog page, and two photos cropped from that page
// (public/images/catalog/<slug>-640.webp and -320.webp).
//
// Nothing here shows a price: Kyle quotes every order himself, so each product's card asks
// for pricing through the contact form (lib/inquiry.ts) instead.

export interface CatalogProduct {
  id: number
  slug?: string
  title: string
  image: string
  imageSmall?: string // the 320 px photo; catalog products have one
  imageWidth?: number
  imageHeight?: number
  imageSmallWidth?: number
  imageSmallHeight?: number
  description: string
  features: string[]
  price: string // always "Request pricing" for catalog products, and never shown as a price
  model?: string // model or kit number, exactly as printed
  parts?: string // for a workstation built from parts: the parts list as printed
  series?: string
  finish?: string
  dimensions?: string
  catalogPage?: number // the page number printed in the catalog
}

export interface CategoryFile {
  products: Record<string, CatalogProduct[]>
  productsCrops?: Record<string, unknown>
  pageName?: string
  lastUpdated?: string
  updatedBy?: string
}

export interface Category {
  id: string
  name: string
  group: string
}

// Every category the header and the editors know, with its default name and menu group
export const CATEGORIES: Category[] = [
  { id: 'executive-desks', name: 'Executive Desks', group: 'Desks & Workstations' },
  { id: 'computer-desks', name: 'Computer Desks', group: 'Desks & Workstations' },
  { id: 'standing-desks', name: 'Standing Desks', group: 'Desks & Workstations' },
  { id: 'modular-benching', name: 'Modular Benching Systems', group: 'Desks & Workstations' },
  { id: 'cubicle-workstations', name: 'Cubicle Workstations', group: 'Cubicles' },
  { id: 'panel-systems', name: 'Panel Systems', group: 'Cubicles' },
  { id: 'modular-cubicles', name: 'Modular Cubicles', group: 'Cubicles' },
  { id: 'privacy-screens', name: 'Privacy Screens', group: 'Cubicles' },
  { id: 'task-chairs', name: 'Task Chairs', group: 'Seating' },
  { id: 'executive-chairs', name: 'Executive Chairs', group: 'Seating' },
  { id: 'conference-chairs', name: 'Conference Chairs', group: 'Seating' },
  { id: 'drafting-stools', name: 'Drafting Stools', group: 'Seating' },
  { id: 'ergonomic-seating', name: 'Ergonomic Seating', group: 'Seating' },
  { id: 'filing-cabinets', name: 'Filing Cabinets', group: 'Storage' },
  { id: 'shelving-units', name: 'Shelving Units', group: 'Storage' },
  { id: 'bookcases', name: 'Bookcases', group: 'Storage' },
  { id: 'lockers', name: 'Lockers', group: 'Storage' },
  { id: 'credenzas', name: 'Credenzas', group: 'Storage' },
  { id: 'conference-tables', name: 'Conference Tables', group: 'Conference & Meeting' },
  { id: 'meeting-chairs', name: 'Meeting Room Chairs', group: 'Conference & Meeting' },
  { id: 'collaborative-tables', name: 'Collaborative Tables', group: 'Conference & Meeting' },
  { id: 'av-carts', name: 'AV Carts', group: 'Conference & Meeting' },
  { id: 'reception-desks', name: 'Reception Desks', group: 'Reception & Lounge' },
  { id: 'sofas', name: 'Sofas', group: 'Reception & Lounge' },
  { id: 'lounge-chairs', name: 'Lounge Chairs', group: 'Reception & Lounge' },
  { id: 'coffee-tables', name: 'Coffee Tables', group: 'Reception & Lounge' },
  { id: 'side-tables', name: 'Side Tables', group: 'Reception & Lounge' },
]

// The categories with products, each with its own page at /products/<id> that shows them
// in its first HTML (app/products/[category]/page.tsx builds one per id). Add an id once its
// public/products-<id>.json has products; scripts/check-build.mjs checks the two agree.
export const CATEGORY_PAGES = [
  'executive-desks',
  'computer-desks',
  'standing-desks',
  'modular-benching',
  'cubicle-workstations',
  'panel-systems',
  'privacy-screens',
  'task-chairs',
  'executive-chairs',
  'conference-chairs',
  'drafting-stools',
  'ergonomic-seating',
  'filing-cabinets',
  'shelving-units',
  'bookcases',
  'lockers',
  'credenzas',
  'conference-tables',
  'meeting-chairs',
  'collaborative-tables',
  'reception-desks',
  'sofas',
  'lounge-chairs',
  'coffee-tables',
  'side-tables',
] as const

// Categories whose page is a landing page with text of its own around the cards, in its own
// folder (app/products/cubicle-workstations): app/products/[category] skips them. They stay
// in CATEGORY_PAGES, since their page shows every product just the same.
export const LANDING_CATEGORIES: readonly string[] = ['cubicle-workstations']

// The hubs under /products that hold several categories, each showing a few products of
// each (app/products/office-chairs, app/products/office-desks). Not categories: no
// products file of their own.
export const HUB_PAGES = ['office-chairs', 'office-desks'] as const

export function categoryById(id: string): Category | undefined {
  return CATEGORIES.find(category => category.id === id)
}

// Where a category's link goes: its own page when it has one, else the /products tiles
export function categoryHref(id: string): string {
  return (CATEGORY_PAGES as readonly string[]).includes(id) ? `/products/${id}` : '/products'
}

// A category file keeps its products under the camelCase key the editor writes
// (executiveDesks); older code wrote the id itself (executive-desks).
export function productsOf(file: CategoryFile | null | undefined, id: string): CatalogProduct[] {
  const products = file?.products
  if (!products) return []
  const camel = id.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
  return products[camel] || products[id] || []
}

// The product as Kyle reads it in a pricing request: its name and model or parts
export function productLabel(product: Pick<CatalogProduct, 'title' | 'model' | 'parts'>): string {
  if (product.model) return `${product.title} (Model ${product.model})`
  if (product.parts) return `${product.title} (Parts: ${product.parts})`
  return product.title
}

// A photo's alt text: what it shows, in the catalog's words
export function imageAlt(product: Pick<CatalogProduct, 'title' | 'finish'>): string {
  return product.finish ? `${product.title}, ${product.finish}` : product.title
}

// "a", "a and b", "a, b and c"
export function listWords(words: string[]): string {
  if (words.length < 2) return words.join('')
  return `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`
}

// A category page's title and description for search results. Google cuts a title at about
// 60 characters and a description at about 155-160, so the place and the call to action come
// first and the series names go only as far as they fit.
export const MAX_TITLE = 60
export const MAX_DESCRIPTION = 155

// A category people search for in other words than its name gets lines of its own.
// "Standing desk near Salt Lake City" is what people type (Search Console, Dec 2026).
export const SEARCH_LINES: Record<string, { title: string; description: string }> = {
  'Standing Desks': {
    title: 'Electric Standing Desks near Salt Lake City | FoxBuilt Utah',
    description:
      'Electric height-adjustable standing desks from FoxBuilt in Pleasant Grove, Utah, south of Salt Lake City. Delivery and installation. Call (801) 899-9406.',
  },
}

export function categoryTitle(name: string): string {
  if (SEARCH_LINES[name]) return SEARCH_LINES[name].title
  return `${name} | FoxBuilt Utah`
}

// No product counts in either: Kyle wants people to browse, not read numbers
export function categoryDescription(name: string, series: string[] = []): string {
  if (SEARCH_LINES[name]) return SEARCH_LINES[name].description
  const write = (some: string[]) =>
    `${name} in Pleasant Grove, Utah, from FoxBuilt's 2026 catalog` +
    (some.length ? `, including ${listWords(some)}` : '') +
    ', with model numbers and sizes. Request pricing.'
  for (let n = series.length; n > 0; n--) {
    const text = write(series.slice(0, n))
    if (text.length <= MAX_DESCRIPTION) return text
  }
  return write([])
}

// What the GA4 pricing_request event names the product by
export function productId(product: Pick<CatalogProduct, 'model' | 'slug' | 'id'>): string {
  return product.model || product.slug || String(product.id)
}

// The event a card's "Request pricing" sends, for the contact form on the same page
export const PRICING_EVENT = 'foxbuilt:request-pricing'
export interface PricingRequestDetail {
  product: string // productLabel()
}

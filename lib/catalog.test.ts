// Tests for lib/catalog.ts and the product files it describes. Run with `bun test`.

import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CATEGORIES,
  CATEGORY_PAGES,
  MAX_DESCRIPTION,
  MAX_TITLE,
  SEARCH_LINES,
  categoryDescription,
  categoryHref,
  categoryTitle,
  imageAlt,
  listWords,
  productLabel,
  productsOf,
  type CatalogProduct,
  type CategoryFile,
} from './catalog'
import { readCategory, seriesOf } from './catalog-server'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PUBLIC = join(ROOT, 'public')

function categoryFile(id: string): CategoryFile | null {
  const file = join(PUBLIC, `products-${id}.json`)
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
}

describe('helpers', () => {
  test('a category with products links to its own page, the others to /products', () => {
    expect(categoryHref('executive-desks')).toBe('/products/executive-desks')
    expect(categoryHref('av-carts')).toBe('/products')
  })

  test('config/netlify.toml sends /products?category=<id> to the page of every category with one', () => {
    const toml = readFileSync(join(ROOT, 'config', 'netlify.toml'), 'utf8')
    const redirected = [...toml.matchAll(/to = "\/products\/([a-z-]+)"\s+query = \{category = "([a-z-]+)"\}/g)]
    expect(redirected.every(([, to, query]) => to === query)).toBe(true)
    expect(redirected.map(([, to]) => to).sort()).toEqual([...CATEGORY_PAGES].sort())
  })

  test('productsOf reads the camelCase key the editor writes, and the old kebab-case one', () => {
    const product = { id: 1, title: 'Desk' } as CatalogProduct
    expect(productsOf({ products: { executiveDesks: [product] } }, 'executive-desks')).toEqual([product])
    expect(productsOf({ products: { 'executive-desks': [product] } }, 'executive-desks')).toEqual([product])
    expect(productsOf(null, 'executive-desks')).toEqual([])
  })

  test('a pricing request names the product with its model number, or its parts', () => {
    expect(productLabel({ title: 'Classic Laminate U-Shape Desk', model: 'CLAUD2004N' })).toBe(
      'Classic Laminate U-Shape Desk (Model CLAUD2004N)')
    expect(productLabel({ title: 'Standard 24" x 72" Workstation', model: '', parts: 'PLT2472, PLTLEGU24(2)' })).toBe(
      'Standard 24" x 72" Workstation (Parts: PLT2472, PLTLEGU24(2))')
    expect(productLabel({ title: 'Webb Panel System' })).toBe('Webb Panel System')
  })

  test("a photo's alt text is the product's name and its finish", () => {
    expect(imageAlt({ title: 'Apex Mid Back Executive Chair', finish: 'Black' })).toBe('Apex Mid Back Executive Chair, Black')
    expect(imageAlt({ title: 'Webb Panel System', finish: '' })).toBe('Webb Panel System')
  })

  test('listWords joins names the way a sentence does', () => {
    expect(listWords([])).toBe('')
    expect(listWords(['Elements'])).toBe('Elements')
    expect(listWords(['Classic Laminate', 'Elements'])).toBe('Classic Laminate and Elements')
    expect(listWords(['Classic Laminate', 'Elements', 'Encore'])).toBe('Classic Laminate, Elements and Encore')
  })

  test('a category description drops series names until it fits, never the place or the call to action', () => {
    const long = ['A very long series name one', 'A very long series name two', 'A very long series name three']
    const text = categoryDescription('Modular Benching Systems', long)
    expect(text.length).toBeLessThanOrEqual(MAX_DESCRIPTION)
    expect(text.startsWith("Modular Benching Systems in Pleasant Grove, Utah, from FoxBuilt's 2026 catalog")).toBe(true)
    expect(text).not.toMatch(/\d+ models?\b/)
    expect(text.endsWith('Request pricing.')).toBe(true)
    expect(categoryDescription('Side Tables')).toBe(
      "Side Tables in Pleasant Grove, Utah, from FoxBuilt's 2026 catalog, with model numbers and sizes. Request pricing.",
    )
    expect(categoryTitle('Side Tables')).toBe('Side Tables | FoxBuilt Utah')
  })

  test('a category with search lines of its own uses them, and still says where the store is', () => {
    const names = CATEGORIES.map(category => category.name)
    for (const [name, lines] of Object.entries(SEARCH_LINES)) {
      expect(names).toContain(name)
      expect(categoryTitle(name)).toBe(lines.title)
      expect(categoryDescription(name, ['Any series'])).toBe(lines.description)
      expect(lines.description).toContain('Pleasant Grove, Utah')
    }
  })

  test("every category page's title and description fit in search results", () => {
    const tooLong = CATEGORY_PAGES.flatMap(id => {
      const { name, products } = readCategory(id)
      const title = categoryTitle(name)
      const description = categoryDescription(name, seriesOf(products))
      return [
        ...(title.length > MAX_TITLE ? [`${id} title: ${title.length}`] : []),
        ...(description.length > MAX_DESCRIPTION ? [`${id} description: ${description.length}`] : []),
      ]
    })
    expect(tooLong).toEqual([])
  })
})

describe('product files', () => {
  const files = readdirSync(PUBLIC).filter(name => /^products-[a-z-]+\.json$/.test(name))
  const all = files.flatMap(name => {
    const id = name.slice('products-'.length, -'.json'.length)
    return productsOf(categoryFile(id), id).map(product => ({ id, product }))
  })

  test('every file belongs to a known category', () => {
    const known = new Set(CATEGORIES.map(category => category.id))
    expect(files.map(name => name.slice('products-'.length, -'.json'.length)).filter(id => !known.has(id))).toEqual([])
  })

  test('the categories with a page are exactly the ones whose file has products', () => {
    const withProducts = CATEGORIES.map(category => category.id).filter(id => productsOf(categoryFile(id), id).length > 0)
    expect([...CATEGORY_PAGES].sort()).toEqual(withProducts.sort())
  })

  test('no product carries a price: "Request pricing" only, and no $, List or MSRP anywhere', () => {
    expect(all.filter(({ product }) => product.price !== 'Request pricing').map(({ product }) => product.title)).toEqual([])
    const priced = all.filter(({ product }) => /\$|\bList\b|MSRP/i.test(JSON.stringify(product)))
    expect(priced.map(({ product }) => product.title)).toEqual([])
  })

  test("every catalog product's photos are in public/images/catalog, with their sizes", () => {
    const missing = all
      .filter(({ product }) => product.imageSmall)
      .flatMap(({ product }) => [product.image, product.imageSmall!])
      .filter(src => !existsSync(join(PUBLIC, src)))
    expect(missing).toEqual([])
    const unsized = all.filter(({ product }) => product.imageSmall && !(product.imageWidth && product.imageHeight))
    expect(unsized.map(({ product }) => product.title)).toEqual([])
  })

  test('every photo in public/images/catalog belongs to a product (none left behind by a removed one)', () => {
    const used = new Set(all.flatMap(({ product }) => [product.image, product.imageSmall].filter(Boolean)))
    const dir = join(PUBLIC, 'images', 'catalog')
    const orphans = readdirSync(dir).map(name => `/images/catalog/${name}`).filter(src => !used.has(src))
    expect(orphans).toEqual([])
  })

  test('slugs and ids are unique', () => {
    const slugs = all.map(({ product }) => product.slug).filter(Boolean)
    expect(new Set(slugs).size).toBe(slugs.length)
    const ids = all.map(({ product }) => product.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

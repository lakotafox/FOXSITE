// Tests for lib/catalog.ts and the product files it describes. Run with `bun test`.

import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CATEGORIES,
  CATEGORY_PAGES,
  categoryHref,
  imageAlt,
  productLabel,
  productsOf,
  type CatalogProduct,
  type CategoryFile,
} from './catalog'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PUBLIC = join(ROOT, 'public')

function categoryFile(id: string): CategoryFile | null {
  const file = join(PUBLIC, `products-${id}.json`)
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
}

describe('helpers', () => {
  test('a category with products links to its own page, the others to /products?category=', () => {
    expect(categoryHref('executive-desks')).toBe('/products/executive-desks')
    expect(categoryHref('av-carts')).toBe('/products?category=av-carts')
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

  test('slugs and ids are unique', () => {
    const slugs = all.map(({ product }) => product.slug).filter(Boolean)
    expect(new Set(slugs).size).toBe(slugs.length)
    const ids = all.map(({ product }) => product.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

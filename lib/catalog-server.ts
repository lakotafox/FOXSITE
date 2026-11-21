// Reads the category files while the site is built, for pages that show their products in
// the first HTML (app/products/[category]/page.tsx, app/catalog/page.tsx). Server
// components only: it uses the file system, which the browser doesn't have.

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { categoryById, productsOf, type CatalogProduct, type CategoryFile } from './catalog'

export interface CategoryData {
  id: string
  name: string // the name Kyle set in the editor (pageName), else the default
  group: string
  products: CatalogProduct[]
}

export function readCategory(id: string): CategoryData {
  const category = categoryById(id)
  if (!category) throw new Error(`Unknown product category: ${id}`)
  const path = join(process.cwd(), 'public', `products-${id}.json`)
  const file: CategoryFile | null = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null
  return { id, name: file?.pageName || category.name, group: category.group, products: productsOf(file, id) }
}

// The series a category's products come from, most products first, without the word
// "Series" or "Collection": "Classic Laminate", "Elements", ...
export function seriesOf(products: CatalogProduct[], limit = 3): string[] {
  const counts = new Map<string, number>()
  for (const product of products) {
    const name = (product.series || '').replace(/\s+(Series|Collection)$/i, '').trim()
    if (name) counts.set(name, (counts.get(name) || 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([name]) => name)
}

// "a", "a and b", "a, b and c"
export function listWords(words: string[]): string {
  if (words.length < 2) return words.join('')
  return `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`
}

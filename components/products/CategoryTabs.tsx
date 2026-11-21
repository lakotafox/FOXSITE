import Link from 'next/link'
import { CATEGORIES, CATEGORY_PAGES } from '@/lib/catalog'

// The categories with products, as plain links to their pages (/products/<id>), grouped as
// in the header's menus. They are in the first HTML, so search engines find every category
// page from /products, /catalog and each category page.
//
// The links don't prefetch: Next would otherwise download all 25 pages' data as soon as the
// pills come into view (about 220 KB on a phone). The pages are static, so a tap is quick.
//
// layout "row" (for /products): one line of pills that scrolls sideways on a phone instead
// of filling its first screen, and wraps without group names on a wider screen.
export default function CategoryTabs({
  current,
  counts,
  layout = 'grouped',
  className = '',
}: {
  current?: string // the category of the page it is on
  counts?: Record<string, number> // products per category, when the page knows them
  layout?: 'grouped' | 'row'
  className?: string
}) {
  const withPages = CATEGORIES.filter(category => (CATEGORY_PAGES as readonly string[]).includes(category.id))
  const groups = [...new Set(withPages.map(category => category.group))]

  const pill = (category: (typeof withPages)[number]) => {
    const active = category.id === current
    return (
      <li key={category.id} className="shrink-0">
        <Link
          href={`/products/${category.id}`}
          prefetch={false}
          aria-current={active ? 'page' : undefined}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition-colors ${
            active
              ? 'border-red-500 bg-red-600 font-semibold text-white'
              : 'border-white/15 text-zinc-300 hover:border-white/40 hover:text-white'
          }`}
        >
          {category.name}
          {counts?.[category.id] ? (
            <span className={active ? 'text-red-100' : 'text-zinc-400'}>{counts[category.id]}</span>
          ) : null}
        </Link>
      </li>
    )
  }

  if (layout === 'row') {
    return (
      <nav aria-label="Product categories" className={className}>
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
          {withPages.map(pill)}
        </ul>
      </nav>
    )
  }

  return (
    <nav aria-label="Product categories" className={className}>
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(group => (
          <div key={group}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">{group}</p>
            <ul className="flex flex-wrap gap-2">{withPages.filter(category => category.group === group).map(pill)}</ul>
          </div>
        ))}
      </div>
    </nav>
  )
}

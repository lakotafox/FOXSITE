import Link from 'next/link'
import { CATEGORIES, CATEGORY_PAGES } from '@/lib/catalog'

// The categories with products, as plain links to their pages (/products/<id>), grouped as
// in the header's menus. They are in the first HTML, so search engines find every category
// page from /products, /catalog and each category page.
export default function CategoryTabs({
  current,
  counts,
  className = '',
}: {
  current?: string // the category of the page it is on
  counts?: Record<string, number> // products per category, when the page knows them
  className?: string
}) {
  const withPages = CATEGORIES.filter(category => (CATEGORY_PAGES as readonly string[]).includes(category.id))
  const groups = [...new Set(withPages.map(category => category.group))]
  return (
    <nav aria-label="Product categories" className={className}>
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(group => (
          <div key={group}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">{group}</p>
            <ul className="flex flex-wrap gap-2">
              {withPages
                .filter(category => category.group === group)
                .map(category => {
                  const active = category.id === current
                  return (
                    <li key={category.id}>
                      <Link
                        href={`/products/${category.id}`}
                        aria-current={active ? 'page' : undefined}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                          active
                            ? 'border-red-500 bg-red-600 font-semibold text-white'
                            : 'border-white/15 text-zinc-300 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        {category.name}
                        {counts?.[category.id] ? (
                          <span className={active ? 'text-red-100' : 'text-zinc-500'}>{counts[category.id]}</span>
                        ) : null}
                      </Link>
                    </li>
                  )
                })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}

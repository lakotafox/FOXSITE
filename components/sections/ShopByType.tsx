import Link from 'next/link'

// "Shop by type" on /: plain links to the product pages, above the catalog, so visitors and
// search engines can reach them from the page that gets nearly every visit
// (onsite-fixes.md, fix 7). Link only to pages that exist.
const links = [
  { href: '/products/office-desks', label: 'Office desks' },
  { href: '/products/office-chairs', label: 'Office chairs' },
  { href: '/products/cubicle-workstations', label: 'Cubicles and workstations' },
  { href: '/used-office-furniture', label: 'Used office furniture' },
  { href: '/products/conference-tables', label: 'Conference tables' },
  { href: '/products/reception-desks', label: 'Reception desks' },
  { href: '/products/filing-cabinets', label: 'Filing cabinets' },
  { href: '/products', label: 'All products' },
]

export default function ShopByType() {
  return (
    <section aria-labelledby="shop-by-type" className="bg-slate-800 border-b border-slate-700">
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 id="shop-by-type" className="text-2xl md:text-3xl font-bold text-white">Shop by type</h2>
        <p className="mx-auto mt-3 max-w-3xl text-zinc-300">
          Desks, chairs, cubicles, storage and conference furniture from our 2026 catalog, each with its model number and
          size. We sell new and used office furniture, plan the space, and deliver and install. We quote every order: call
          (801) 899-9406 or request pricing.
        </p>
        <ul className="mt-5 flex flex-wrap justify-center gap-2 md:gap-3">
          {links.map(link => (
            <li key={link.href}>
              <Link
                href={link.href}
                prefetch={false}
                className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 py-2 text-sm md:text-base font-semibold text-zinc-100 hover:border-white/50 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

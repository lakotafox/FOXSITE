'use client'

import Link from 'next/link'
import { trackCall } from '@/lib/track'

// The main pages, as plain links that visitors and search engines can follow. They don't
// prefetch: the footer is on screen at the end of every page, and the visitor rarely follows more than one.
const pageLinks = [
  { href: '/products', label: 'Products' },
  { href: '/products/office-desks', label: 'Office desks' },
  { href: '/products/office-chairs', label: 'Office chairs' },
  { href: '/products/cubicle-workstations', label: 'Cubicles' },
  { href: '/used-office-furniture', label: 'Used office furniture' },
  { href: '/home-office-furniture', label: 'Home office furniture' },
  { href: '/office-furniture-installation', label: 'Where we deliver' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/#contact', label: 'Contact' },
]

// A page can add something of its own at the end of the bottom row, like the GLOBAL VIEW
// button on /products and /search.
export default function Footer({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="bg-slate-800 border-t border-slate-700 text-zinc-400 py-10">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Contact Info */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-3">Contact</h4>
            <a href="tel:+18018999406" onClick={() => trackCall('footer')} className="block text-red-400 hover:text-red-300 font-bold text-lg mb-2 transition-colors">
              (801) 899-9406
            </a>
            <a href="mailto:kyle@foxbuiltofficefurniture.com" className="block text-zinc-400 hover:text-white transition-colors">
              kyle@foxbuiltofficefurniture.com
            </a>
          </div>

          {/* Location & Hours. The address opens the Google listing (the old place link
              opened an empty map). */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-3">Showroom</h4>
            <a
              href="https://maps.google.com/?cid=4003627985772109406"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-zinc-400 hover:text-white transition-colors mb-2"
            >
              420 W Industrial Dr, Bldg LL<br />
              Pleasant Grove, UT 84062
            </a>
            <p className="text-zinc-500 text-sm mt-2">Mon–Fri: 10am – 5pm</p>
            <Link href="/office-furniture-installation" prefetch={false} className="block text-zinc-400 hover:text-white text-sm mt-2 transition-colors">
              We deliver and install from Ogden to Salem
            </Link>
          </div>

          {/* Pages */}
          <nav aria-label="Footer">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-3">Explore</h4>
            <ul className="space-y-2">
              {pageLinks.map(link => (
                <li key={link.href}>
                  <Link href={link.href} prefetch={false} className="text-zinc-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="border-t border-slate-700 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-sm font-bold">&copy; 2026, FOXBUILT.</p>
          <p className="text-xs text-yellow-500">Want a free website? Email lakota.code@gmail.com</p>
          {children}
        </div>
      </div>
    </footer>
  )
}

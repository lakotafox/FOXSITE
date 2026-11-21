import type { Metadata } from 'next'
import { openGraphBase } from '@/lib/site-metadata'

export const metadata: Metadata = {
  title: 'Office Furniture for Sale | Desks & Chairs | FoxBuilt Utah',
  description:
    'Desks, chairs, cubicles and conference tables at FoxBuilt in Pleasant Grove, UT. New and pre-owned, with delivery across Utah County and Salt Lake County.',
  // The categories (?category=) share this page's HTML, so they share its canonical URL too.
  alternates: { canonical: '/products' },
  openGraph: { ...openGraphBase, url: '/products' },
}

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

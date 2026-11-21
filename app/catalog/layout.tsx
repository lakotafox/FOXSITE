import type { Metadata } from 'next'
import { openGraphBase } from '@/lib/site-metadata'

export const metadata: Metadata = {
  title: '2026 Office Furniture Catalog | FoxBuilt Store',
  description:
    "FoxBuilt's 2026 office furniture catalog, 164 pages of desking, panels, tables and seating. Flip through it online or download the PDF, then ask FoxBuilt in Pleasant Grove, Utah about anything in it.",
  alternates: { canonical: '/catalog' },
  openGraph: { ...openGraphBase, url: '/catalog' },
}

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

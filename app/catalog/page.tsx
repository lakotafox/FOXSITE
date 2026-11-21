import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import CatalogFlipbook from '@/components/catalog/CatalogFlipbook'
import CategoryTabs from '@/components/products/CategoryTabs'
import CallLink from '@/components/products/CallLink'
import ContactForm from '@/components/products/ContactForm'
import Footer from '@/components/sections/Footer'
import { CATEGORY_PAGES } from '@/lib/catalog'
import { readCategory } from '@/lib/catalog-server'

// /catalog: the 2026 catalog as a flipbook and a PDF. The flipbook builds itself in the
// browser, so everything else on the page (what the catalog covers, its table of contents
// and the category pages made from it) is in the first HTML.

const PAGES = 164 // pages in public/Catalog.pdf
const PDF_MB = 34 // its size, for visitors on a slow connection

// The catalog's table of contents (its page 3), with the page numbers printed on its pages.
// Chair mats, page 158, are only in the side tabs.
const SECTIONS: { name: string; starts: string; parts: [string, string][] }[] = [
  {
    name: 'Desking',
    starts: '02',
    parts: [
      ['Classic Laminate', '02–32'],
      ['Riser Series', '34–35'],
      ['Elements Collection', '38–43'],
      ['Encore Collection', '44–45'],
      ['Signature Collection', '46–50'],
      ['Struxture Series', '52–53'],
      ['Height Adjustable', '56–58'],
      ['Pedestals', '156–157'],
    ],
  },
  {
    name: 'Panels',
    starts: '60',
    parts: [
      ['Drawing Services', '61'],
      ['Webb Panels', '62–67'],
      ['SpaceMax Panels', '68'],
      ['Borders', '70–71'],
    ],
  },
  {
    name: 'Tables & Presentations',
    starts: '72',
    parts: [
      ['Training Room Tables', '72–75'],
      ['Gathering Tables', '76–77'],
      ['Conference Tables', '78–85'],
      ['Occasional Tables', '86–89'],
    ],
  },
  {
    name: 'Seating',
    starts: '90',
    parts: [
      ['Chair Guide', '92–95'],
      ['Reception & Lounge', '96–103'],
      ['Guest & Multi-Purpose', '104–117'],
      ['Drafting & Bar Height', '118–122'],
      ['Management & Conference', '123–141'],
      ['Task', '142–152'],
      ['Healthcare', '153'],
      ['Big & Tall', '154–155'],
    ],
  },
  {
    name: 'Chair Mats',
    starts: '158',
    parts: [],
  },
]

export default function CatalogPage() {
  const counts = Object.fromEntries(CATEGORY_PAGES.map(id => [id, readCategory(id).products.length]))
  const products = Object.values(counts).reduce((sum, n) => sum + n, 0)

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 border-b-4 border-yellow-500 bg-black px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-white transition-colors hover:text-yellow-500">
          <ArrowLeft className="h-5 w-5" />
          <span className="font-black">BACK TO HOME</span>
        </Link>
        <h1 className="text-right text-base font-black text-white md:text-2xl">2026 OFFICE FURNITURE CATALOG</h1>
      </div>

      <CatalogFlipbook />

      <main className="border-t border-white/10 bg-slate-900 text-zinc-300">
        <section className="container mx-auto max-w-5xl px-4 py-12">
          <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">What&apos;s in the catalog</h2>
          <p className="mt-4 text-base leading-relaxed md:text-lg">
            FoxBuilt&apos;s 2026 office furniture catalog has {PAGES} pages: desking, panels, tables and seating,
            plus pedestals, accessories and chair mats. Flip through it above, or download it as a PDF to read
            offline. {products} of its products are also on our product pages, one page per category,
            with their model numbers and dimensions. To ask about anything in it,{' '}
            <CallLink location="catalog_page" className="font-semibold text-red-400 underline-offset-4 hover:underline">
              call (801) 899-9406
            </CallLink>{' '}
            or send us a message below.
          </p>
          <p className="mt-6">
            <a
              href="/Catalog.pdf"
              download
              className="inline-flex items-center rounded-lg bg-red-600 px-5 py-3 font-bold text-white transition-colors hover:bg-red-500"
            >
              Download the catalog (PDF, {PDF_MB} MB)
            </a>
          </p>
        </section>

        <section className="container mx-auto max-w-5xl px-4 pb-12">
          <h2 className="text-xl font-bold text-white">Sections and pages</h2>
          <p className="mt-2 text-sm text-zinc-400">The page numbers printed in the catalog.</p>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map(section => (
              <div key={section.name}>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                  {section.name} <span className="font-normal text-zinc-500">· page {section.starts}</span>
                </h3>
                {section.parts.length > 0 && <ul className="mt-3 space-y-1.5">
                  {section.parts.map(([part, pages]) => (
                    <li key={part} className="flex justify-between gap-4 border-b border-white/5 pb-1.5">
                      <span className="text-zinc-200">{part}</span>
                      <span className="tabular-nums text-zinc-400">
                        {pages.includes('–') ? 'pages' : 'page'} {pages}
                      </span>
                    </li>
                  ))}
                </ul>}
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-white/10">
          <div className="container mx-auto max-w-5xl px-4 py-12">
            <h2 className="mb-6 text-xl font-bold text-white">Products from the catalog, by category</h2>
            <CategoryTabs counts={counts} />
          </div>
        </section>
      </main>

      <ContactForm />
      <Footer />
    </div>
  )
}

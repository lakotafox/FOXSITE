import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader from '@/components/sections/SiteHeader'
import Footer from '@/components/sections/Footer'
import ContactForm from '@/components/products/ContactForm'
import ProductCard from '@/components/products/ProductCard'
import {
  CtaButtons,
  FaqSection,
  JsonLd,
  LandingHero,
  LinkRow,
  SITE,
  TextSection,
  VisitBlock,
  breadcrumbData,
  collectionPageData,
  type Crumb,
  type Faq,
} from '@/components/landing/LandingParts'
import { readCategory } from '@/lib/catalog-server'
import { openGraphBase } from '@/lib/site-metadata'

// The cubicle page: the category page for cubicle-workstations with the landing text around
// its cards, since it is the page for "cubicles utah", "office cubicles" and "cubicle
// workstations". This folder takes the address from app/products/[category], which skips
// this id (LANDING_CATEGORIES in lib/catalog.ts). Like a category page it shows every
// product of the category in its first HTML and lists them for search engines as plain
// ListItems (scripts/check-build.mjs checks both). Text:
// ~/foxbuilt-work/acquisition/pages/cubicle-workstations.md, with every [ASK KYLE] line left
// out (used cubicle numbers, powered-panel hookup, product-line names, "before you order").

const CATEGORY = 'cubicle-workstations'
const PATH = `/products/${CATEGORY}`
const TITLE = 'Office Cubicles & Workstations in Utah County | FoxBuilt'
const DESCRIPTION =
  'New and used office cubicles and workstations, planned around your headcount, delivered and installed. Showroom in Pleasant Grove, UT. Request pricing.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { ...openGraphBase, url: PATH, title: TITLE, description: DESCRIPTION },
}

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Products', path: '/products' },
  { name: 'Cubicles and workstations', path: PATH },
]

// The photos a visitor sees before scrolling on a wide screen: they load first
const PRIORITY_PHOTOS = 2

const faqs: Faq[] = [
  { question: 'Do you sell office cubicles?', answer: 'Yes, new and used.' },
  { question: 'Do you install the cubicles you sell?', answer: 'Yes. We deliver and install.' },
  {
    question: 'What panel heights can I get?',
    answer: 'The panel system in our 2026 catalog comes in 39, 53 and 67 inches.',
  },
  {
    question: 'Can the panels carry power?',
    answer: 'That panel system comes in powered and non-powered versions.',
  },
  {
    question: 'Can you plan the layout?',
    answer: 'Yes. We do space planning. Bring room measurements or a floor plan.',
  },
  {
    question: 'How do I get a price?',
    answer: (
      <p>
        Tell us how many seats and the size of the room. Tap <a href="#contact">Request pricing</a> or call (801)
        899-9406.
      </p>
    ),
  },
]

export default function CubicleWorkstationsPage() {
  const { products } = readCategory(CATEGORY)
  const url = `${SITE}${PATH}`

  // What the page lists, as on every category page: plain list entries, not Products,
  // because there is no price, review or rating (by design: every order is quoted)
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Cubicles and workstations',
    url,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.title,
      url: `${url}#${product.slug || product.id}`,
      image: `${SITE}${product.image}`,
    })),
  }

  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <JsonLd data={collectionPageData('Office cubicles and workstations', PATH, DESCRIPTION)} />
      <JsonLd data={itemList} />
      <JsonLd data={breadcrumbData(crumbs)} />

      <main className="pt-16 md:pt-[152px]">
        <LandingHero crumbs={crumbs} title="Office cubicles and workstations">
          <p>
            New and used cubicles, planned around your headcount, then delivered and installed. Start with one number: how
            many people need a seat.
          </p>
        </LandingHero>

        <section aria-label="Cubicle workstations: products" className="container mx-auto px-4 pb-10 pt-6">
          <p className="mb-5 text-zinc-300">
            {products.length} workstations from our 2026 catalog. We quote every order: tap Request pricing on any of them.
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.slug || product.id}
                product={product}
                category={CATEGORY}
                priority={index < PRIORITY_PHOTOS}
              />
            ))}
          </div>
        </section>

        <TextSection title="Three panel heights: 39, 53 and 67 inches" tone="darker">
          <p>
            Lower panels keep the room open. Taller panels give each person more privacy. The panel system in our 2026
            catalog comes in three heights, with 2-inch-thick panels on a slim base.
          </p>
          <ul className="ml-5 list-disc space-y-1">
            <li>Glass or acrylic panels can be added on top for more privacy.</li>
            <li>Work surfaces and overhead cabinets hang on the panels. The cabinets lock.</li>
            <li>Panels come with or without power.</li>
            <li>The same panels build team stations, a manager&apos;s station or a reception desk with a raised counter.</li>
          </ul>
        </TextSection>

        <TextSection title="Other ways to divide a room">
          <ul className="ml-5 list-disc space-y-1">
            <li>Divider panels, 42 or 66 inches high, that work as room dividers or wrap around desks.</li>
            <li>Desk-mounted screens in acrylic or fabric that fit most of the laminate desks in the same catalog.</li>
          </ul>
          <LinkRow
            links={[
              { href: '/products/panel-systems', label: 'Panel systems' },
              { href: '/products/privacy-screens', label: 'Privacy screens' },
              { href: '/products/modular-benching', label: 'Benching workstations' },
            ]}
          />
        </TextSection>

        <TextSection title="Used cubicles" tone="darker">
          <p>
            We sell used cubicles as well as new. What we have changes, so call (801) 899-9406 or see{' '}
            <Link href="/used-office-furniture" prefetch={false}>used office furniture</Link>.
          </p>
        </TextSection>

        <TextSection title="We plan it and install it">
          <p>
            Cubicles have to fit the room, the doors and the power. Bring your room sizes or a floor plan and we will plan
            the layout. We deliver and install.
          </p>
          <div className="pt-2">
            <CtaButtons location="mid" />
          </div>
          <p>
            More for the office: <Link href="/products/office-desks" prefetch={false}>office desks</Link> and{' '}
            <Link href="/products/office-chairs" prefetch={false}>office chairs</Link>.
          </p>
        </TextSection>

        <FaqSection faqs={faqs} />
        <VisitBlock />
      </main>

      <ContactForm />
      <Footer />
    </div>
  )
}

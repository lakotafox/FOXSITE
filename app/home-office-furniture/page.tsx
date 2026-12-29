import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader from '@/components/sections/SiteHeader'
import Footer from '@/components/sections/Footer'
import ContactForm from '@/components/products/ContactForm'
import HubSection from '@/components/landing/HubSection'
import {
  CtaButtons,
  FaqSection,
  JsonLd,
  LandingHero,
  LinkRow,
  LISTING_URL,
  TextSection,
  VisitBlock,
  breadcrumbData,
  collectionPageData,
  type Crumb,
  type Faq,
} from '@/components/landing/LandingParts'
import { readCategory, type CategoryData } from '@/lib/catalog-server'
import { openGraphBase } from '@/lib/site-metadata'

// Home office furniture: Search Console (2 Dec 2026) shows the site near the top for long
// home-office questions people typed into Google, so each H2 is one of those questions in
// its exact words, with a short true answer. Plan:
// ~/foxbuilt-work/acquisition/pages/LONG-SEARCH-PLAN.md (page 1) and
// ~/foxbuilt-work/acquisition/search-console-2026-12-02/FINDINGS.md.
//
// "Affordable" is answered with new and used and a quote, never as a claim: no price, no
// "cheap", "lowest" or "free", no warranty, no delivery fee, no claim about other stores,
// and no line saying used costs less until Kyle has said yes to that exact line.
// The cards are real products from the 2026 catalog, picked for a home office.

const PATH = '/home-office-furniture'
const TITLE = 'Home Office Furniture in Utah County | FoxBuilt, Pleasant Grove'
const DESCRIPTION =
  'Computer desks, sit-to-stand desks, task chairs, filing cabinets and bookcases for your home office. New and used. Pleasant Grove showroom, Mon–Fri 10am–5pm.'
const H1 = 'Home office furniture in Utah County'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { ...openGraphBase, url: PATH, title: TITLE, description: DESCRIPTION },
}

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Home office furniture', path: PATH },
]

// Each product type with its line and the cards picked for a home office, by slug, in the
// order shown. If the catalog editor removes a picked product, the section fills up from
// the rest of its category instead of breaking the build.
const types: { id: string; heading: string; blurb: string; picks: string[] }[] = [
  {
    id: 'computer-desks',
    heading: 'Computer desks',
    blurb:
      'Straight and L-shape desks on metal legs, many with a locking mobile pedestal: box and file drawers that roll under the desk. For a narrow room, a desk top 24 inches deep.',
    picks: [
      'signature-metal-leg-desk-with-pedestal',
      'elements-l-shape-desk-with-pedestal',
      'struxture-desk-with-mobile-pedestal',
      'standard-24in-x-72in-workstation',
    ],
  },
  {
    id: 'standing-desks',
    heading: 'Sit-to-stand desks',
    blurb:
      'Electric height adjustable desks with a programmable memory handset, including an L-shape corner base. Sit-to-stand desks are in stock.',
    picks: [
      'deluxe-electric-height-adjustable-desk-hadsd5001n',
      'standard-electric-height-adjustable-table-plteab4872ulwf24',
      'deluxe-electric-height-adjustable-table-with-metal-pedestal',
      'deluxe-electric-height-adjustable-corner-table-pltecab6078e3s3mlwf',
    ],
  },
  {
    id: 'executive-desks',
    heading: 'Small desks with drawers',
    blurb:
      'Classic Laminate desks with hanging pedestals for files. The single-pedestal desk comes in six sizes, starting at 48 inches wide and 24 deep for a small space.',
    picks: [
      'classic-laminate-desk-with-single-hanging-pedestal-clasd1013',
      'classic-laminate-l-desk-with-single-hanging-pedestal-clald2033',
      'classic-laminate-desk-with-two-hanging-pedestals-clasd1025',
    ],
  },
  {
    id: 'task-chairs',
    heading: 'Task chairs',
    blurb: 'Mesh-back task chairs, including one the catalog describes as made for home offices. Try chairs at the showroom before you buy.',
    picks: [
      'konfurb-ax-mid-back-basic-chair-97044',
      'mimic-mesh-back-task-chair-6560',
      'flint-mid-back-mesh-task-chair-69011',
      'coolmesh-multi-function-task-chair-7754s',
    ],
  },
  {
    id: 'filing-cabinets',
    heading: 'Filing cabinets and pedestals',
    blurb: 'Locking mobile box and file pedestals that roll under a desk, and 2-drawer lateral files.',
    picks: [
      'designer-locking-mobile-box-file-pedestal-with-casters-rcpsbf',
      'premium-locking-mobile-box-file-pedestal-with-casters-cpsbf',
      '8000-series-2-drawer-lateral-file-with-lock-8362',
      'classic-laminate-2-drawer-lateral-file-pl112',
    ],
  },
  {
    id: 'bookcases',
    heading: 'Bookcases',
    blurb: 'Classic Laminate bookcases 32 inches wide and 14 deep, 30, 48 or 71 inches high, and a 71-inch bookcase with doors on the bottom.',
    picks: [],
  },
]

// The picked products first, in order, then the rest of the category up to `show`
function picked(category: CategoryData, slugs: string[], show = 4): CategoryData {
  const chosen = slugs
    .map(slug => category.products.find(product => product.slug === slug))
    .filter((product): product is CategoryData['products'][number] => Boolean(product))
  const rest = category.products.filter(product => !chosen.includes(product))
  return { ...category, products: [...chosen, ...rest].slice(0, show) }
}

const faqs: Faq[] = [
  {
    question: 'Where should I shop for a complete home office setup?',
    answer:
      'At our Pleasant Grove showroom, or by phone. We have the desk, the chair, the drawers and the shelves, and we quote the whole setup together.',
  },
  {
    question: 'Where can I compare home office collections before buying?',
    answer:
      'At 420 W Industrial Dr, Bldg LL, Pleasant Grove. Walk in Monday to Friday, 10am to 5pm, and try the chairs, desks and drawers.',
  },
  {
    question: 'Who sells affordable furniture for working from home?',
    answer:
      'We sell new and used office furniture, and we quote every order for exactly what you need. Call (801) 899-9406 to ask.',
  },
  {
    question: 'Do you deliver and install home office furniture?',
    answer: (
      <p>
        Yes. We deliver and install from Ogden to Salem, including Salt Lake City. See{' '}
        <Link href="/office-furniture-installation" prefetch={false}>where we deliver</Link>.
      </p>
    ),
  },
  {
    question: 'How do I get a price?',
    answer: (
      <p>
        Tap <a href="#contact">Request pricing</a> or call (801) 899-9406.
      </p>
    ),
  },
]

export default function HomeOfficeFurniturePage() {
  const categories = types.map(type => ({ ...type, category: picked(readCategory(type.id), type.picks) }))
  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <JsonLd data={collectionPageData(H1, PATH, DESCRIPTION)} />
      <JsonLd data={breadcrumbData(crumbs)} />

      <main className="pt-16 md:pt-[152px]">
        <LandingHero crumbs={crumbs} title={H1} directions>
          <p>From Foxbuilt Office Furniture in Pleasant Grove. Showroom open Monday to Friday, 10am to 5pm.</p>
          <p>Desks, sit-to-stand desks, chairs, filing cabinets and bookcases for working from home, new and used.</p>
        </LandingHero>

        <TextSection title="Where should I shop for a complete home office setup?" tone="darker">
          <p>
            At a store that has every piece. Our 2026 catalog has computer desks, sit-to-stand desks, task chairs,
            filing cabinets and bookcases, so the desk, the chair and the storage can all come from FoxBuilt. Tell us
            the size of the room and how you work, and we will quote the whole setup. We deliver and install from
            Ogden to Salem, including Salt Lake City.
          </p>
        </TextSection>

        {categories.map(type => (
          <HubSection key={type.id} category={type.category} heading={type.heading} blurb={type.blurb} />
        ))}

        <TextSection title="Who sells affordable furniture for working from home?" tone="darker">
          <p>
            We sell new and used office furniture, so you can look at both. We don&apos;t print prices: tell us exactly
            what you need, one desk or a whole room, and we quote exactly that. What we have used changes as pieces
            sell, so ask when you call.
          </p>
          <div className="pt-2">
            <CtaButtons location="mid" />
          </div>
        </TextSection>

        <TextSection title="How can I find a reliable home office furniture store?">
          <p>
            Look at how long it has been open and what its customers say. FoxBuilt has sold office furniture since
            1999 and has <a href={LISTING_URL} target="_blank" rel="noopener noreferrer">5.0 stars from 114 Google reviews</a>.
            You can also walk in and talk to us in person, Monday to Friday, 10am to 5pm.
          </p>
        </TextSection>

        <TextSection title="Where can I compare home office collections before buying?" tone="darker">
          <p>
            In our 7,000 sq ft warehouse and showroom at 420 W Industrial Dr, Bldg LL, Pleasant Grove. Try the chairs,
            desks and drawers side by side before you buy. To compare series and sizes from home first, browse
            the <Link href="/catalog" prefetch={false}>2026 catalog</Link>.
          </p>
        </TextSection>

        <TextSection title="Where can I buy quality home office furniture?">
          <p>
            At FoxBuilt in Pleasant Grove. Every card on this page is a product from our 2026 catalog, with its size,
            model number or parts list, so you know what you are getting. Try chairs, desks and drawers at the showroom
            before you buy, and we deliver and install.
          </p>
        </TextSection>

        <TextSection title="What retailers have a strong selection of home workspace furniture?" tone="darker">
          <p>
            We can only speak for FoxBuilt. Our 2026 catalog has straight and L-shape computer desks, electric sit-to-stand
            desks, task chairs, mobile pedestals and lateral files, and bookcases from 30 to 71 inches high. We sell{' '}
            <Link href="/used-office-furniture" prefetch={false}>used office furniture</Link> too. See every product of a
            type:
          </p>
          <LinkRow
            links={[
              { href: '/products/computer-desks', label: 'Computer desks' },
              { href: '/products/standing-desks', label: 'Standing desks' },
              { href: '/products/task-chairs', label: 'Task chairs' },
              { href: '/products/filing-cabinets', label: 'Filing cabinets' },
              { href: '/products/bookcases', label: 'Bookcases' },
              { href: '/products/office-desks', label: 'All office desks' },
              { href: '/products/office-chairs', label: 'All office chairs' },
            ]}
          />
        </TextSection>

        <FaqSection faqs={faqs} />
        <VisitBlock />
      </main>

      <ContactForm />
      <Footer />
    </div>
  )
}

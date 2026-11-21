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
  TextSection,
  VisitBlock,
  breadcrumbData,
  collectionPageData,
  type Crumb,
  type Faq,
} from '@/components/landing/LandingParts'
import { readCategory } from '@/lib/catalog-server'
import { openGraphBase } from '@/lib/site-metadata'

// The office desks hub: buyers search "office desks utah" and "desks for sale near me", so
// this page holds the desk types together and shows a few desks of each type. Its own
// folder, so it is built instead of a category page (app/products/[category] builds only
// CATEGORY_PAGES). Text: ~/foxbuilt-work/acquisition/pages/office-desks.md, with every
// [ASK KYLE] line left out (used desks, trying desks at the showroom, makers' names) and
// the finish list left out (the catalog marks two finishes "please call for availability").

const PATH = '/products/office-desks'
const TITLE = 'Office Desks in Utah County | FoxBuilt, Pleasant Grove'
const DESCRIPTION =
  'Executive, computer, standing and team desks in the sizes and finishes of our 2026 catalog, for one office or a whole floor. Pleasant Grove, UT.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { ...openGraphBase, url: PATH, title: TITLE, description: DESCRIPTION },
}

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Products', path: '/products' },
  { name: 'Office desks', path: PATH },
]

// Each desk type with its line, read in the 2026 catalog (pages 6 to 60)
const types = [
  {
    id: 'executive-desks',
    heading: 'Executive desks',
    blurb: 'L-shape, U-shape and bowfront desk sets with matching storage.',
  },
  {
    id: 'computer-desks',
    heading: 'Computer desks',
    blurb: 'Straight and L-shape desks on metal legs. Pick the top, the leg style and the storage.',
  },
  {
    id: 'standing-desks',
    heading: 'Standing desks',
    blurb: 'Electric sit-stand desks with a memory handset. The deluxe bases rise from 25.5 to 51 inches with the top on.',
  },
  {
    id: 'modular-benching',
    heading: 'Team desks',
    blurb: 'Shared workstations for two or four people.',
  },
]

const faqs: Faq[] = [
  {
    question: 'What kinds of desks do you sell?',
    answer: 'Executive desks, computer desks, electric standing desks and shared team desks.',
  },
  {
    question: 'Do you sell standing desks?',
    answer: 'Yes. Our 2026 catalog has electric sit-stand desks. The deluxe bases rise from 25.5 to 51 inches with the top on.',
  },
  {
    question: 'How big is an L-shape desk?',
    answer: 'About 6 feet wide and 60 to 88 inches deep in our 2026 catalog.',
  },
  {
    question: 'Can I order desks for a whole office?',
    answer: 'Yes. We take bulk orders. Tell us how many seats.',
  },
  {
    question: 'Do you deliver and install desks?',
    answer: 'Yes. We deliver and install the furniture we sell.',
  },
  {
    question: 'How do I get a price?',
    answer: (
      <p>
        Tap <a href="#contact">Request pricing</a> or call (801) 899-9406. We quote every order, so there are no prices on
        the site.
      </p>
    ),
  },
]

export default function OfficeDesksPage() {
  const categories = types.map(type => ({ ...type, category: readCategory(type.id) }))
  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <JsonLd data={collectionPageData('Office desks', PATH, DESCRIPTION)} />
      <JsonLd data={breadcrumbData(crumbs)} />

      <main className="pt-16 md:pt-[152px]">
        <LandingHero crumbs={crumbs} title="Office desks">
          <p>Desks for private offices, open floors and standing work. One desk, or one for every seat.</p>
        </LandingHero>

        {categories.map(type => (
          <HubSection key={type.id} category={type.category} heading={type.heading} blurb={type.blurb} />
        ))}

        <TextSection title="Sizes" tone="darker">
          <ul className="ml-5 list-disc space-y-1">
            <li>An L-shape desk is about 6 feet wide (71 to 72 inches) and 60 to 88 inches deep.</li>
            <li>A U-shape or bowfront set runs from 66 by 96 inches up to 71 by 120 inches.</li>
            <li>Each card above lists the desk&apos;s size and finish as the catalog prints them.</li>
          </ul>
          <p>
            Every desk here is in our <Link href="/catalog" prefetch={false}>2026 catalog</Link>. More for the office:
          </p>
          <LinkRow
            links={[
              { href: '/products/cubicle-workstations', label: 'Cubicles and workstations' },
              { href: '/products/office-chairs', label: 'Office chairs' },
              { href: '/products/reception-desks', label: 'Reception desks' },
              { href: '/products/conference-tables', label: 'Conference tables' },
              { href: '/products/filing-cabinets', label: 'Filing cabinets' },
            ]}
          />
        </TextSection>

        <TextSection title="Desks for the whole office">
          <p>Tell us how many seats. We take bulk orders, and we deliver and install.</p>
          <p>
            We sell used office furniture too: see <Link href="/used-office-furniture" prefetch={false}>used office furniture</Link>.
          </p>
          <div className="pt-2">
            <CtaButtons location="mid" />
          </div>
        </TextSection>

        <FaqSection faqs={faqs} />
        <VisitBlock />
      </main>

      <ContactForm />
      <Footer />
    </div>
  )
}

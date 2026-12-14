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
import { readCategory } from '@/lib/catalog-server'
import { openGraphBase } from '@/lib/site-metadata'

// The office chairs hub: buyers search "office chairs utah", not "task chairs", so this page
// holds the chair types together and shows a few chairs of each type. Its own folder, so it
// is built instead of a category page (app/products/[category] builds only CATEGORY_PAGES).
// Text: ~/foxbuilt-work/acquisition/pages/office-chairs.md, with every [ASK KYLE] line left
// out (used chairs, makers' names). Trying chairs at the showroom is confirmed: the Google
// listing says "Try it before you buy it. Test out the desk chair, drawer and more" (seen
// 7 Dec 2026), so "Where to try office chairs in person" uses the search's exact words
// (LONG-SEARCH-PLAN.md).

const PATH = '/products/office-chairs'
const TITLE = 'Office Chairs in Utah County | FoxBuilt, Pleasant Grove'
const DESCRIPTION =
  'Task, ergonomic, executive and conference chairs for one desk or a whole team. Browse the catalog or visit our Pleasant Grove showroom. Request pricing.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { ...openGraphBase, url: PATH, title: TITLE, description: DESCRIPTION },
}

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Products', path: '/products' },
  { name: 'Office chairs', path: PATH },
]

// Each chair type with its line, read in the 2026 catalog (pages 96 to 157)
const types = [
  { id: 'task-chairs', heading: 'Task chairs', blurb: 'Mesh-back chairs with height adjustment for everyday desk work.' },
  { id: 'ergonomic-seating', heading: 'Ergonomic chairs', blurb: 'Chairs with adjustable arms and lumbar support.' },
  { id: 'executive-chairs', heading: 'Executive chairs', blurb: 'Chairs for managers and private offices.' },
  { id: 'conference-chairs', heading: 'Conference chairs', blurb: 'Chairs for meeting rooms and boardrooms.' },
  { id: 'drafting-stools', heading: 'Drafting stools', blurb: 'Taller chairs with a foot ring.' },
]

const faqs: Faq[] = [
  {
    question: 'What kinds of office chairs do you sell?',
    answer: 'Task, ergonomic, executive, conference, guest and drafting chairs, from our 2026 catalog.',
  },
  {
    question: 'Can I buy chairs for a whole office?',
    answer: 'Yes. We take bulk orders. Tell us how many seats.',
  },
  {
    question: 'Do you have big and tall chairs?',
    answer: 'Yes. Our 2026 catalog has big and tall chairs rated to 400 pounds.',
  },
  {
    question: 'Where can I try office chairs in person?',
    answer:
      'At our showroom, 420 W Industrial Dr, Bldg LL, Pleasant Grove. Walk in Monday to Friday, 10am to 5pm, and sit in the chairs before you buy.',
  },
  {
    question: 'Where are you?',
    answer: 'Our showroom is at 420 W Industrial Dr, Bldg LL, Pleasant Grove, open Monday to Friday, 10am to 5pm.',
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

export default function OfficeChairsPage() {
  const categories = types.map(type => ({ ...type, category: readCategory(type.id) }))
  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <JsonLd data={collectionPageData('Office chairs', PATH, DESCRIPTION)} />
      <JsonLd data={breadcrumbData(crumbs)} />

      <main className="pt-16 md:pt-[152px]">
        <LandingHero crumbs={crumbs} title="Office chairs">
          <p>Chairs for desks, private offices and meeting rooms. Order one, or one for every seat.</p>
        </LandingHero>

        {categories.map(type => (
          <HubSection key={type.id} category={type.category} heading={type.heading} blurb={type.blurb} />
        ))}

        <TextSection title="Also in the catalog" tone="darker">
          <p>
            Guest, stacking and nesting chairs, and big and tall chairs rated to 400 pounds. See them in our{' '}
            <Link href="/catalog" prefetch={false}>2026 catalog</Link>, or browse more seating:
          </p>
          <LinkRow
            links={[
              { href: '/products/meeting-chairs', label: 'Meeting room chairs' },
              { href: '/products/lounge-chairs', label: 'Lounge chairs' },
              { href: '/products/office-desks', label: 'Office desks' },
              { href: '/products/cubicle-workstations', label: 'Cubicles' },
            ]}
          />
        </TextSection>

        <TextSection title="Chairs for the whole team">
          <p>Buying for five people or fifty? Tell us how many seats. We take bulk orders.</p>
          <p>
            We sell used office furniture too: see <Link href="/used-office-furniture" prefetch={false}>used office furniture</Link>.
          </p>
          <div className="pt-2">
            <CtaButtons location="mid" />
          </div>
        </TextSection>

        <TextSection id="try-in-person" title="Where to try office chairs in person" tone="darker">
          <p>
            At our showroom in Pleasant Grove. Sit in the desk chairs and test them before you buy, along with desks,
            drawers and more.
          </p>
          <p>
            Foxbuilt Office Furniture, 420 W Industrial Dr, Bldg LL, Pleasant Grove, UT 84062. Walk in Monday to Friday,
            10am to 5pm, or call (801) 899-9406.
          </p>
          <p>
            <a href={LISTING_URL} target="_blank" rel="noopener noreferrer">Get directions on Google Maps</a>.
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

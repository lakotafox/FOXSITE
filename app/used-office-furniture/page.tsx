import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader from '@/components/sections/SiteHeader'
import Footer from '@/components/sections/Footer'
import ContactForm from '@/components/products/ContactForm'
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
import { openGraphBase } from '@/lib/site-metadata'

// Used office furniture, version 1: FoxBuilt sells used furniture and cubicles, and this page
// asks visitors to call, visit or say what they need. Text:
// ~/foxbuilt-work/acquisition/pages/used-office-furniture.md. Until Kyle answers, it names
// no used item, type, quantity, condition, brand or price, and doesn't say the used pieces
// are on the showroom floor (K5). His used items go in a list here later, one card each, in
// his words and photos. No catalog products here: they are new.
//
// "Discount and second-hand office furniture in Utah" uses the searches' words
// (LONG-SEARCH-PLAN.md) and names only what Kyle confirmed: used desks, chairs and cubicles
// alongside new. No price, and no line saying used costs less, until he says yes to one.

const PATH = '/used-office-furniture'
const TITLE = 'Used Office Furniture in Utah County | FoxBuilt'
const DESCRIPTION =
  'FoxBuilt sells used office furniture and cubicles. Showroom in Pleasant Grove, open Mon–Fri 10am–5pm. Call (801) 899-9406 or request pricing.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { ...openGraphBase, url: PATH, title: TITLE, description: DESCRIPTION },
}

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Used office furniture', path: PATH },
]

const faqs: Faq[] = [
  {
    question: 'Do you sell used office furniture?',
    answer: 'Yes. We sell new and used office furniture, and used cubicles too.',
  },
  {
    question: 'What do you have right now?',
    answer: 'What we have used changes as pieces sell. Call (801) 899-9406 or stop by the showroom to ask.',
  },
  {
    question: 'Do you sell used cubicles?',
    answer: 'Yes. Tell us how many people you need to seat.',
  },
  {
    question: 'Can I come in before I buy?',
    answer: 'Yes. The showroom is at 420 W Industrial Dr, Bldg LL, Pleasant Grove, open Monday to Friday, 10am to 5pm.',
  },
  {
    question: 'Do you deliver and install?',
    answer: 'Yes. We deliver and install the furniture we sell.',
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

export default function UsedOfficeFurniturePage() {
  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <JsonLd data={collectionPageData('Used office furniture in Utah County', PATH, DESCRIPTION)} />
      <JsonLd data={breadcrumbData(crumbs)} />

      <main className="pt-16 md:pt-[152px]">
        <LandingHero crumbs={crumbs} title="Used office furniture in Utah County" directions>
          <p>From Foxbuilt Office Furniture in Pleasant Grove. Showroom open Monday to Friday, 10am to 5pm.</p>
          <p>
            We sell used office furniture and cubicles as well as new. What we have used changes as pieces sell, so the
            quickest way to find out is to call or stop by.
          </p>
        </LandingHero>

        <TextSection id="discount-second-hand" title="Discount and second-hand office furniture in Utah">
          <p>
            Looking for discount or second-hand office furniture? Foxbuilt Office Furniture in Pleasant Grove sells used
            desks, chairs and cubicles alongside new furniture.
          </p>
          <p>
            What we have used changes as pieces sell, so call (801) 899-9406 or stop by the showroom Monday to Friday, 10am
            to 5pm, to ask what we have right now.
          </p>
        </TextSection>

        <TextSection title="Tell us what you need" tone="darker">
          <p>
            Say what you are looking for, how many you need and when. We will tell you what we have. Call (801) 899-9406,
            stop by the showroom, or tap Request pricing and send us a note.
          </p>
        </TextSection>

        <TextSection title="Buying for several people?">
          <p>
            We take bulk orders. Tell us how many people you are furnishing, and whether you want used, new or both.
          </p>
          <div className="pt-2">
            <CtaButtons location="mid" />
          </div>
        </TextSection>

        <TextSection title="See it before you buy" tone="darker">
          <p>Come look at the furniture in person at 420 W Industrial Dr, Bldg LL, Pleasant Grove.</p>
          <p>We deliver and install the furniture we sell. Ask about delivery to your address when you call.</p>
        </TextSection>

        <TextSection title="New furniture too">
          <p>
            Our 2026 catalog has new desks, chairs, cubicles and storage, with model numbers and sizes. Browse by type or
            see the <Link href="/catalog" prefetch={false}>whole catalog</Link>:
          </p>
          <LinkRow
            links={[
              { href: '/products/office-chairs', label: 'Office chairs' },
              { href: '/products/office-desks', label: 'Office desks' },
              { href: '/products/cubicle-workstations', label: 'Cubicles and workstations' },
              { href: '/products/conference-tables', label: 'Conference tables' },
              { href: '/products/filing-cabinets', label: 'Filing cabinets' },
              { href: '/products/reception-desks', label: 'Reception desks' },
              { href: '/products', label: 'All products' },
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

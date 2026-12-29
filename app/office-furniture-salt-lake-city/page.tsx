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

// LIVE since 13 Dec 2026 (Kyle OKed the text: regular jobs there, since 1999, hours 10am to 5pm; no
// distance, say "the greater Salt Lake area"). Office furniture in Salt Lake City: the plan's "Salt Lake City is now TOP
// priority" page (~/foxbuilt-work/acquisition/pages/LONG-SEARCH-PLAN.md, update of 2 Dec
// 2026). Kyle has jobs in Salt Lake City all the time, so this is a real page about real
// work there, not a doorway page with a town name swapped in. Its only location is the
// Pleasant Grove showroom: never say or imply a store, office or warehouse in Salt Lake City.
// Not on this page without Kyle's OK: a price, "free", a warranty, a delivery fee, "custom
// orders", "cheaper", a brand name, "same day", or a named customer or job.
//
// Until Kyle OKs it, this page says noindex, is not in public/sitemap.xml, and no menu, footer
// or other page links to it. scripts/check-build.mjs and scripts/check-live.mjs hold it in
// DRAFT_PAGES and fail if any of that changes. To put it live, after Kyle has said yes to the
// text (above all "we have jobs there regularly" and the FAQ answers) and, ideally, sent at
// least one real Salt Lake City job for recentJobs below: set DRAFT to false, add the page
// to public/sitemap.xml with a lastmod, move it from DRAFT_PAGES to LANDING_PAGES in both
// check scripts (H1 below), and link it from the homepage and /office-furniture-installation.
const DRAFT = false

const PATH = '/office-furniture-salt-lake-city'
const TITLE = 'Office Furniture in Salt Lake City | Delivered and Installed | FoxBuilt'
const DESCRIPTION =
  'New and used office furniture and cubicles, delivered and installed in Salt Lake City from our Pleasant Grove showroom. Since 1999. Call (801) 899-9406.'
const H1 = 'Office furniture in Salt Lake City'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { ...openGraphBase, url: PATH, title: TITLE, description: DESCRIPTION },
  // A page's robots replaces the layout's as a whole, googleBot included
  ...(DRAFT ? { robots: { index: false, follow: true, googleBot: { index: false, follow: true } } } : {}),
}

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Office furniture in Salt Lake City', path: PATH },
]

// A real job Kyle did in Salt Lake City or Salt Lake County, in his words. Never invent one.
interface SaltLakeJob {
  business: string // the kind of business, e.g. 'Dental office'
  area: string // e.g. 'Downtown Salt Lake City' or 'Sugar House'
  installed: string // what we delivered and installed, e.g. '24 cubicles and task chairs'
  month: string // e.g. 'November 2026'
  photo?: { src: string; alt: string } // a real photo of the job, under public/images
  customer?: string // the customer's name, ONLY with their OK; leave it out otherwise
}

// Empty until Kyle sends real jobs. Shape of one:
//   { business: 'Law office', area: 'Downtown Salt Lake City', installed: 'Eight desks,
//     chairs and a conference table', month: 'October 2026',
//     photo: { src: '/images/jobs/slc-law-office.webp', alt: 'Desks installed in a law office' } }
const recentJobs: SaltLakeJob[] = []

const faqs: Faq[] = [
  {
    question: 'Where can I buy office furniture in Salt Lake City?',
    answer: (
      <p>
        From Foxbuilt Office Furniture. Our showroom is in Pleasant Grove, open
        Monday to Friday, 10am to 5pm, and we deliver and install in Salt Lake City and the greater Salt Lake area. Call (801) 899-9406 or tap{' '}
        <a href="#contact">Request pricing</a>.
      </p>
    ),
  },
  {
    question: 'Do you deliver office furniture to Salt Lake City?',
    answer:
      'Yes. We deliver and install in Salt Lake City and across the greater Salt Lake area, and we have jobs there regularly. Call (801) 899-9406 with your address.',
  },
  {
    question: 'Where can I buy cubicles in Salt Lake City?',
    answer: (
      <p>
        From us. We sell new and used <Link href="/products/cubicle-workstations" prefetch={false}>cubicles and
        workstations</Link>, plan the layout around how many people you need to seat, and deliver and install them in
        Salt Lake City.
      </p>
    ),
  },
  {
    question: 'Where can I find commercial office furniture in Salt Lake City?',
    answer:
      'Foxbuilt Office Furniture has sold office furniture since 1999: desks, chairs, cubicles, conference tables, reception desks and storage, new and used. Our showroom is in Pleasant Grove, and we deliver and install in Salt Lake City.',
  },
]

function RecentJobs({ jobs }: { jobs: SaltLakeJob[] }) {
  if (!jobs.length) return null
  return (
    <TextSection title="Recent Salt Lake City jobs">
      <ul className="grid gap-6 pt-2 sm:grid-cols-2">
        {jobs.map(job => (
          <li key={`${job.business}-${job.month}`} className="rounded-lg border border-white/10 bg-slate-800/60 p-4">
            {job.photo && (
              // eslint-disable-next-line @next/next/no-img-element -- static export, images unoptimized
              <img src={job.photo.src} alt={job.photo.alt} loading="lazy" decoding="async" className="mb-3 h-auto w-full rounded" />
            )}
            <h3 className="text-lg font-bold text-white">
              {job.customer ? `${job.customer}, ${job.business}` : job.business}
            </h3>
            <p className="text-zinc-300">{job.area} · {job.month}</p>
            <p className="text-zinc-300">{job.installed}</p>
          </li>
        ))}
      </ul>
    </TextSection>
  )
}

export default function SaltLakeCityPage() {
  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <JsonLd data={collectionPageData(H1, PATH, DESCRIPTION)} />
      <JsonLd data={breadcrumbData(crumbs)} />

      <main className="pt-16 md:pt-[152px]">
        <LandingHero crumbs={crumbs} title={H1} directions>
          <p>
            Foxbuilt Office Furniture delivers and installs new and used office furniture in Salt Lake City and across the greater Salt Lake area. Our showroom is in Pleasant Grove, open Monday to Friday, 10am to
            5pm.
          </p>
        </LandingHero>

        <TextSection title="Office desks in Salt Lake City" tone="darker">
          <p>
            Our 2026 catalog has executive desks, computer desks, standing desks and reception desks, with model numbers
            and sizes. Try them at the showroom before you buy, and we will deliver and install them at your office in
            Salt Lake City.
          </p>
          <LinkRow
            links={[
              { href: '/products/office-desks', label: 'Office desks' },
              { href: '/products/executive-desks', label: 'Executive desks' },
              { href: '/products/computer-desks', label: 'Computer desks' },
              { href: '/products/standing-desks', label: 'Standing desks' },
              { href: '/products/reception-desks', label: 'Reception desks' },
            ]}
          />
        </TextSection>

        <TextSection title="Office chairs in Salt Lake City">
          <p>
            Task chairs, executive chairs, ergonomic seating and conference chairs. Sit in them at the showroom first,
            then we deliver them to your office in Salt Lake City.
          </p>
          <LinkRow
            links={[
              { href: '/products/office-chairs', label: 'Office chairs' },
              { href: '/products/task-chairs', label: 'Task chairs' },
              { href: '/products/executive-chairs', label: 'Executive chairs' },
              { href: '/products/ergonomic-seating', label: 'Ergonomic seating' },
              { href: '/products/conference-chairs', label: 'Conference chairs' },
            ]}
          />
        </TextSection>

        <TextSection title="Cubicles and workstations in Salt Lake City" tone="darker">
          <p>
            We sell new and used cubicles and workstations, and plan the layout around how many people you need to seat:
            we have done space planning for customers for years. Then we deliver the cubicles to your Salt Lake City
            office and install them.
          </p>
          <LinkRow
            links={[
              { href: '/products/cubicle-workstations', label: 'Cubicles and workstations' },
              { href: '/products/panel-systems', label: 'Panel systems' },
              { href: '/products/modular-benching', label: 'Modular benching' },
              { href: '/products/privacy-screens', label: 'Privacy screens' },
            ]}
          />
        </TextSection>

        <TextSection title="Commercial and business office furniture in Salt Lake City">
          <p>
            Furnishing a whole office, a front desk or a meeting room? We take bulk orders of new and used furniture:
            desks, chairs, cubicles, conference tables, reception desks, filing cabinets and lounge seating. Send the room
            sizes or a floor plan, and we will plan the space with you.
          </p>
          <LinkRow
            links={[
              { href: '/products/conference-tables', label: 'Conference tables' },
              { href: '/products/reception-desks', label: 'Reception desks' },
              { href: '/products/filing-cabinets', label: 'Filing cabinets' },
              { href: '/products/lounge-chairs', label: 'Lounge chairs' },
              { href: '/used-office-furniture', label: 'Used office furniture' },
            ]}
          />
        </TextSection>

        <TextSection title="Home office furniture in Salt Lake City" tone="darker">
          <p>
            Setting up an office at home? Our catalog has computer desks, standing desks, task chairs, filing cabinets and
            bookcases that fit a spare room. Try them at the showroom, or call and tell us about the space.
          </p>
          <LinkRow
            links={[
              { href: '/home-office-furniture', label: 'Home office furniture' },
              { href: '/products/standing-desks', label: 'Standing desks' },
              { href: '/products/computer-desks', label: 'Computer desks' },
              { href: '/products/task-chairs', label: 'Task chairs' },
              { href: '/products/bookcases', label: 'Bookcases' },
            ]}
          />
        </TextSection>

        <RecentJobs jobs={recentJobs} />

        <TextSection title="Delivery and installation from Pleasant Grove">
          <p>
            Our only location is our 7,000-square-foot warehouse and showroom at 420 W Industrial Dr, Bldg LL, Pleasant Grove. We deliver and install in Salt Lake City and across the greater Salt Lake area, and we have jobs there regularly. We have sold office furniture since 1999, and customers give us
            5.0 stars from 114 Google reviews.
          </p>
          <p>
            When you call, tell us the address and floor, whether there are stairs or an elevator, and where a truck can
            unload. We deliver from Ogden to Salem: see{' '}
            <Link href="/office-furniture-installation" prefetch={false}>where we deliver</Link>.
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

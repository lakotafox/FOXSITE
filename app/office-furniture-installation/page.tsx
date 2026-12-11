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
  LISTING_URL,
  SITE,
  STORE_ID,
  TextSection,
  VisitBlock,
  breadcrumbData,
  type Crumb,
  type Faq,
} from '@/components/landing/LandingParts'
import { AREA_SERVED, openGraphBase } from '@/lib/site-metadata'

// Where we deliver: the one delivery and installation page (keyword-map.md names this
// address). Kyle confirmed on 21 Nov 2026: FoxBuilt delivers and installs in any city within
// about 2 to 2.5 hours of the showroom, and about 9 in 10 jobs are from Ogden to Salem
// (Weber, Davis, Salt Lake and Utah counties). Never on this page without his OK: a fee, a
// minimum order, a lead time, "free delivery", or a named past job.
//
// One page only. No page per city and no copies with the city name swapped: Google calls
// those doorway pages. The towns are plain text lists. The one exception is Salt Lake City:
// Kyle has jobs there all the time, so it has its own page (/office-furniture-salt-lake-city)
// with its own content, and the Salt Lake City section here links to it.
//
// "Office furniture assembled and delivered" and "Office furniture delivery in Salt Lake
// City" use the searches' exact words (LONG-SEARCH-PLAN.md).
//
// "Also within reach" lists towns outside the four counties that two public routers
// (OpenStreetMap's OSRM and Valhalla demo servers, 21 Nov 2026) put at 2 hours 20 minutes or
// less from the showroom without traffic, so about 2.5 hours on a normal day. Left out as too
// far or too close to the line: Richfield, Castle Dale, Roosevelt, Wendover, Vernal, Bear Lake.

const PATH = '/office-furniture-installation'
const TITLE = 'Office Furniture Delivery & Installation in Utah | FoxBuilt'
const DESCRIPTION =
  'We deliver and install office furniture and cubicles from Ogden to Salem, and in towns up to 2.5 hours from Pleasant Grove. Call (801) 899-9406.'
const H1 = 'Office furniture delivery and installation from Ogden to Salem'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { ...openGraphBase, url: PATH, title: TITLE, description: DESCRIPTION },
}

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Delivery and installation', path: PATH },
]

// Each town in the county it sits in (Draper and Bluffdale are mostly in Salt Lake County)
const counties: { name: string; towns: string[] }[] = [
  {
    name: 'Weber County',
    towns: [
      'Ogden', 'North Ogden', 'South Ogden', 'Roy', 'Riverdale', 'Washington Terrace', 'Pleasant View',
      'Harrisville', 'Farr West', 'Plain City', 'West Haven', 'Hooper', 'Marriott-Slaterville', 'Huntsville',
    ],
  },
  {
    name: 'Davis County',
    towns: [
      'Layton', 'Clearfield', 'Syracuse', 'Kaysville', 'Farmington', 'Centerville', 'Bountiful', 'West Bountiful',
      'Woods Cross', 'North Salt Lake', 'Clinton', 'West Point', 'Sunset', 'South Weber', 'Fruit Heights',
    ],
  },
  {
    name: 'Salt Lake County',
    towns: [
      'Salt Lake City', 'South Salt Lake', 'Millcreek', 'Holladay', 'Murray', 'Midvale', 'Cottonwood Heights',
      'Taylorsville', 'West Valley City', 'Magna', 'Kearns', 'West Jordan', 'South Jordan', 'Sandy', 'Draper',
      'Riverton', 'Herriman', 'Bluffdale',
    ],
  },
  {
    name: 'Utah County',
    towns: [
      'Lehi', 'Saratoga Springs', 'Eagle Mountain', 'Highland', 'Alpine', 'Cedar Hills', 'American Fork',
      'Pleasant Grove', 'Lindon', 'Vineyard', 'Orem', 'Provo', 'Springville', 'Mapleton', 'Spanish Fork', 'Salem',
      'Payson', 'Santaquin',
    ],
  },
]

const fartherTowns: { area: string; towns: string[] }[] = [
  { area: 'North', towns: ['Brigham City', 'Tremonton', 'Logan'] },
  { area: 'Mountain towns', towns: ['Park City', 'Heber City', 'Kamas', 'Coalville', 'Morgan'] },
  { area: 'West', towns: ['Tooele', 'Grantsville'] },
  { area: 'South', towns: ['Eureka', 'Nephi', 'Delta', 'Fillmore'] },
  { area: 'Sanpete and Sevier', towns: ['Mount Pleasant', 'Ephraim', 'Manti', 'Gunnison', 'Salina'] },
  { area: 'East', towns: ['Helper', 'Price', 'Huntington', 'Duchesne'] },
  { area: 'Wyoming', towns: ['Evanston'] },
]

const serviceData = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Office furniture delivery and installation',
  serviceType: 'Office furniture delivery and installation',
  url: `${SITE}${PATH}`,
  description: DESCRIPTION,
  provider: { '@id': STORE_ID },
  areaServed: AREA_SERVED,
}

const faqs: Faq[] = [
  {
    question: 'Do you deliver to Salt Lake City and Ogden?',
    answer: 'Yes. Salt Lake, Davis and Weber counties are part of our main area, along with Utah County.',
  },
  {
    question: 'Do you deliver outside those four counties?',
    answer:
      'Yes, to towns up to about 2 to 2.5 hours from our showroom in Pleasant Grove. Call (801) 899-9406 with your address to confirm.',
  },
  {
    question: 'Do you install the furniture too?',
    answer: 'Yes. We deliver and install the furniture we sell, including cubicles and workstations.',
  },
  {
    question: 'Can you help plan the layout?',
    answer: 'Yes. We do space planning. Send the room sizes or a floor plan.',
  },
  {
    question: 'Do you take bulk orders?',
    answer: 'Yes. Tell us how many people you are furnishing.',
  },
  {
    question: 'How do I set up a delivery?',
    answer: (
      <p>
        Call (801) 899-9406 or tap <a href="#contact">Request pricing</a> and tell us what you need and where it goes.
      </p>
    ),
  },
]

function TownList({ towns }: { towns: string[] }) {
  return <p className="text-zinc-300">{towns.join(', ')}</p>
}

export default function DeliveryAreaPage() {
  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <JsonLd data={serviceData} />
      <JsonLd data={breadcrumbData(crumbs)} />

      <main className="pt-16 md:pt-[152px]">
        <LandingHero crumbs={crumbs} title={H1} directions>
          <p>
            Foxbuilt Office Furniture delivers and installs office furniture and cubicles in Weber, Davis, Salt Lake and
            Utah counties, and in towns up to about 2 to 2.5 hours from our Pleasant Grove showroom.
          </p>
        </LandingHero>

        <TextSection id="assembled-and-delivered" title="Office furniture assembled and delivered">
          <p>
            We deliver your office furniture, assemble it and install it: desks, chairs, cubicles and workstations,
            conference tables and storage. Most of our jobs are between Ogden and Salem, and we go to towns up to about 2
            to 2.5 hours from our Pleasant Grove showroom.
          </p>
          <p>
            We have done furniture space planning for customers for years, so we can help plan the layout too. Send the
            room sizes or a floor plan.
          </p>
        </TextSection>

        <TextSection id="main-area" title="Our main area: Weber, Davis, Salt Lake and Utah counties" tone="darker">
          <p>
            About 9 in 10 of our jobs are between Ogden and Salem. We deliver and install in these cities and towns, and
            anywhere else in the four counties. Your town not listed? If it is in one of these counties, call us.
          </p>
          <div className="grid gap-6 pt-2 sm:grid-cols-2">
            {counties.map(county => (
              <div key={county.name} className="rounded-lg border border-white/10 bg-slate-800/60 p-4">
                <h3 className="text-lg font-bold text-white">{county.name}</h3>
                <div className="mt-2">
                  <TownList towns={county.towns} />
                </div>
              </div>
            ))}
          </div>
        </TextSection>

        <TextSection id="salt-lake-city" title="Office furniture delivery in Salt Lake City">
          <p>
            We deliver and install office furniture in Salt Lake City and across Salt Lake County, and we do jobs there
            regularly. Salt Lake City is about 35 miles north of our Pleasant Grove showroom.
          </p>
          <p>
            More on our <Link href="/office-furniture-salt-lake-city" prefetch={false}>office furniture in Salt Lake City</Link>.
          </p>
        </TextSection>

        <TextSection id="also-within-reach" title="Also within reach" tone="darker">
          <p>
            We also deliver to towns up to about 2 to 2.5 hours by road from the showroom. Drive times change with traffic
            and weather, so call (801) 899-9406 with your address to confirm before you order.
          </p>
          <dl className="grid gap-x-8 gap-y-3 pt-2 sm:grid-cols-2">
            {fartherTowns.map(group => (
              <div key={group.area}>
                <dt className="font-semibold text-white">{group.area}</dt>
                <dd className="text-zinc-300">{group.towns.join(', ')}</dd>
              </div>
            ))}
          </dl>
          <p>Somewhere else? Call and ask.</p>
          <div className="pt-2">
            <CtaButtons location="mid" />
          </div>
        </TextSection>

        <TextSection title="What we deliver and install">
          <p>
            New and used office furniture: desks, chairs, cubicles and workstations, conference tables, reception desks
            and storage. We take bulk orders, and we plan the space with you so everything fits.
          </p>
          <LinkRow
            links={[
              { href: '/used-office-furniture', label: 'Used office furniture' },
              { href: '/products/cubicle-workstations', label: 'Cubicles and workstations' },
              { href: '/products/office-desks', label: 'Office desks' },
              { href: '/products/office-chairs', label: 'Office chairs' },
              { href: '/products', label: 'All products' },
            ]}
          />
          <p>
            Browse the <Link href="/catalog" prefetch={false}>2026 catalog</Link> for model numbers and sizes.
          </p>
        </TextSection>

        <TextSection title="When you call, tell us" tone="darker">
          <ul className="list-disc space-y-1 pl-5">
            <li>The address, and which floor</li>
            <li>Stairs, an elevator or ground level</li>
            <li>Where a truck can unload</li>
            <li>How many people you are furnishing</li>
            <li>A floor plan, or which room each piece goes in</li>
          </ul>
          <p>
            Our showroom is at 420 W Industrial Dr, Bldg LL, Pleasant Grove.{' '}
            <a href={LISTING_URL} target="_blank" rel="noopener noreferrer">See it on Google Maps</a>.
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

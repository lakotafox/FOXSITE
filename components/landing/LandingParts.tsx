import Link from 'next/link'
import CallLink from '@/components/products/CallLink'
import type { CallLocation } from '@/lib/track'

// The parts the landing pages share (/used-office-furniture and the hubs under /products):
// breadcrumb, first screen, buttons, proof line, FAQ and visit block. Server components, so
// every word is in the page's first HTML; the only client part is CallLink, which tells GA4
// about a tap. Text rules: ~/foxbuilt-work/acquisition/pages/README.md. Nothing here may say
// a price, a delivery area or fee, a stock count, "free", "same day" or a warranty until Kyle
// has said yes to that exact line.

export const SITE = 'https://foxbuiltstore.com'
// FoxBuilt's Google listing: "Get directions" and the proof line open it
export const LISTING_URL = 'https://maps.google.com/?cid=4003627985772109406'
// The store's details in app/layout.tsx carry this id, so a page's own details can point at it
export const STORE_ID = `${SITE}/#store`

// JSON for a <script> tag: "<" escaped so no text can end the tag early
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export interface Crumb {
  name: string
  path: string // '/' or '/products/office-chairs'
}

export function breadcrumbData(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${SITE}${crumb.path}`,
    })),
  }
}

export function collectionPageData(name: string, path: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: `${SITE}${path}`,
    description,
    about: { '@id': STORE_ID },
  }
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-zinc-400">
      <ol className="flex flex-wrap items-center gap-1.5">
        {crumbs.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === crumbs.length - 1 ? (
              <span aria-current="page" className="text-zinc-200">{crumb.name}</span>
            ) : (
              <Link href={crumb.path} prefetch={false} className="hover:text-white">{crumb.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

const callClass =
  'inline-flex min-h-12 items-center justify-center rounded-lg bg-red-600 px-6 py-3 text-base font-bold text-white shadow-lg shadow-red-900/20 transition-colors hover:bg-red-500 md:text-lg'
const pricingClass =
  'inline-flex min-h-12 items-center justify-center rounded-lg border border-white/30 px-6 py-3 text-base font-bold text-white transition-colors hover:border-white/60 hover:bg-white/5 md:text-lg'

// Call and Request pricing side by side, both plain links that work before any script
// loads. Request pricing goes to the contact form on the same page (ContactForm,
// id="contact"); it moves to /quote once that page exists.
export function CtaButtons({ location, directions = false }: { location: CallLocation; directions?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CallLink location={location} className={callClass} />
      <a href="#contact" className={pricingClass}>Request pricing</a>
      {directions && (
        <a href={LISTING_URL} target="_blank" rel="noopener noreferrer" className="px-2 py-3 font-semibold text-zinc-200 underline underline-offset-4 hover:text-white">
          Get directions
        </a>
      )}
    </div>
  )
}

// "5.0 on Google · 115 reviews · Since 1999", linking to the listing. Plain text, no rating
// markup: Google shows no review stars for a business's own page about itself. The count
// was 115 on 19 Nov 2026; check it on the listing each month.
export function ProofLine() {
  return (
    <p className="text-sm text-zinc-300">
      <a href={LISTING_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white">
        <span className="text-yellow-400" aria-hidden="true">★★★★★</span>{' '}
        5.0 on Google · 115 reviews
      </a>{' '}
      · Since 1999
    </p>
  )
}

// The first screen: breadcrumb, H1, a line or two, the two buttons and the proof line.
// Kept short so both buttons show without scrolling at 390x844 and 1440x900.
export function LandingHero({
  crumbs,
  title,
  children,
  directions = false,
}: {
  crumbs: Crumb[]
  title: string
  children: React.ReactNode
  directions?: boolean
}) {
  return (
    <section className="border-b border-white/10 bg-slate-900">
      <div className="container mx-auto px-4 py-5 md:py-8">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="mt-3 text-3xl font-black tracking-tight text-white md:text-5xl">{title}</h1>
        <div className="mt-3 max-w-3xl space-y-2 text-base leading-relaxed text-zinc-300 md:text-lg">{children}</div>
        <div className="mt-5">
          <CtaButtons location="hero" directions={directions} />
        </div>
        <div className="mt-4">
          <ProofLine />
        </div>
      </div>
    </section>
  )
}

// A block of text under an H2
export function TextSection({
  id,
  title,
  children,
  tone = 'dark',
}: {
  id?: string
  title: string
  children: React.ReactNode
  tone?: 'dark' | 'darker'
}) {
  return (
    <section id={id} className={`scroll-mt-24 border-b border-white/10 ${tone === 'darker' ? 'bg-slate-900' : 'bg-slate-800'}`}>
      <div className="container mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold text-white md:text-3xl">{title}</h2>
        <div className="mt-4 max-w-4xl space-y-3 text-base leading-relaxed text-zinc-300 [&_p_a]:text-white [&_p_a]:underline [&_p_a]:underline-offset-4">
          {children}
        </div>
      </div>
    </section>
  )
}

export interface Faq {
  question: string
  answer: React.ReactNode
}

// Questions with answers Kyle has confirmed. Plain <details>, open without JavaScript, and
// no FAQ markup: Google stopped showing FAQ results in 2026. The FAQ is for people.
export function FaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <section className="border-b border-white/10 bg-slate-800">
      <div className="container mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold text-white md:text-3xl">Questions</h2>
        <div className="mt-4 max-w-3xl divide-y divide-slate-700">
          {faqs.map(faq => (
            <details key={faq.question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between px-1 py-4 font-semibold text-white [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span aria-hidden="true" className="ml-4 text-zinc-400 transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <div className="px-1 pb-4 text-zinc-300 [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4">{faq.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

// The bottom of every landing page: where the showroom is, its hours, and the two buttons again
export function VisitBlock() {
  return (
    <section className="bg-slate-900">
      <div className="container mx-auto grid gap-6 px-4 py-10 md:grid-cols-2 md:items-center">
        <div className="text-zinc-300">
          <h2 className="text-2xl font-bold text-white">Visit the showroom</h2>
          <p className="mt-3 font-semibold text-white">Foxbuilt Office Furniture</p>
          <p>420 W Industrial Dr, Bldg LL, Pleasant Grove, UT 84062</p>
          <p>Monday to Friday, 10am to 5pm</p>
          <p className="mt-2">
            <CallLink location="bottom" className="font-semibold text-red-400 hover:text-red-300">(801) 899-9406</CallLink>
            {' · '}
            <a href={LISTING_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">
              Get directions
            </a>
          </p>
        </div>
        <div className="md:justify-self-end">
          <CtaButtons location="bottom" />
        </div>
      </div>
    </section>
  )
}

export interface PageLink {
  href: string
  label: string
}

// Plain links to other pages, as a row of chips
export function LinkRow({ links }: { links: PageLink[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map(link => (
        <li key={link.href}>
          <Link
            href={link.href}
            prefetch={false}
            className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-zinc-100 no-underline hover:border-white/50 hover:text-white"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

'use client'

import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { LISTING_URL } from '@/components/landing/LandingParts'

// Only answers Kyle has confirmed (onsite-fixes.md, fix 3): the delivery area as he gave it on 21 Nov 2026, no "bulk
// discounts" or "volume pricing", no brands line, no "free" or "same day". The last five ask the long searches' exact
// questions (LONG-SEARCH-PLAN.md); trying chairs in the showroom is from the Google listing. The review count is the
// same as ProofLine's: check both on the listing each month.
const faqs: { question: string; answer: React.ReactNode }[] = [
  {
    question: 'Where can I buy office furniture in Utah?',
    answer: (
      <>
        Foxbuilt Office Furniture has a showroom at 420 W Industrial Dr, Bldg LL in Pleasant Grove, UT. Stop by Monday
        through Friday, 10am–5pm, or call (801) 899-9406.
      </>
    ),
  },
  {
    question: 'How much does office furniture cost?',
    answer: (
      <>
        We sell new and used office furniture and quote every order, so there are no prices on the site. Call us at
        (801) 899-9406 or send a request with what you need.
      </>
    ),
  },
  {
    question: 'Do you deliver and set up office furniture?',
    answer: (
      <>
        Yes. We deliver and install from Ogden to Salem, and in towns up to about 2 to 2.5 hours from Pleasant Grove.
        See{' '}
        <Link href="/office-furniture-installation" prefetch={false} className="text-white underline underline-offset-4">where we deliver</Link>.
      </>
    ),
  },
  {
    question: 'Can I buy used office furniture near me?',
    answer: (
      <>
        Yes. We sell <Link href="/used-office-furniture" prefetch={false} className="text-white underline underline-offset-4">used office furniture</Link>{' '}
        and cubicles as well as new. What we have changes, so call (801) 899-9406 to ask.
      </>
    ),
  },
  {
    question: 'Do you take bulk orders?',
    answer: <>Yes, we take bulk orders. Tell us how many seats you need.</>,
  },
  {
    question: 'Do you have a catalog?',
    answer: (
      <>
        Yes. Our <Link href="/catalog" prefetch={false} className="text-white underline underline-offset-4">2026 catalog</Link>{' '}
        has over 160 pages of desks, seating, storage and conference room furniture. Browse it online or at the showroom.
      </>
    ),
  },
  {
    question: 'Which office furniture store has the best customer service in Utah County?',
    answer: (
      <>
        We can't speak for other stores, but Foxbuilt Office Furniture is rated 5.0 stars from 115 Google reviews.{' '}
        <a href={LISTING_URL} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4">Read our reviews</a>.
      </>
    ),
  },
  {
    question: 'Can I get office furniture assembled and delivered?',
    answer: (
      <>
        Yes. We deliver, assemble and install office furniture from Ogden to Salem, and in towns up to about 2 to 2.5
        hours from Pleasant Grove. See{' '}
        <Link href="/office-furniture-installation" prefetch={false} className="text-white underline underline-offset-4">where we deliver</Link>.
      </>
    ),
  },
  {
    question: 'Where can I try office chairs in person?',
    answer: (
      <>
        At our showroom, 420 W Industrial Dr, Bldg LL in Pleasant Grove. Walk in Monday through Friday, 10am–5pm, and
        try chairs, drawers and desks before you buy.
      </>
    ),
  },
  {
    question: 'Where can I buy quality home office furniture?',
    answer: (
      <>
        At our showroom in Pleasant Grove. We sell new desks, chairs and storage from our 2026 catalog, and used office
        furniture too. See{' '}
        <Link href="/home-office-furniture" prefetch={false} className="text-white underline underline-offset-4">home office furniture</Link>.
      </>
    ),
  },
  {
    question: 'Do you deliver office furniture to Salt Lake City?',
    answer: (
      <>
        Yes. We deliver and install office furniture in Salt Lake City and across Salt Lake County. See{' '}
        <Link href="/office-furniture-salt-lake-city" prefetch={false} className="text-white underline underline-offset-4">office furniture in Salt Lake City</Link>.
      </>
    ),
  },
]

export default function FAQSection() {
  return (
    <section className="py-16 bg-slate-800">
      <div className="container mx-auto px-4 max-w-3xl">
        <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-10">
          Common Questions
        </h2>

        {/* <details> keeps every answer in the page's HTML and opens without JavaScript.
            Sharing name="faq" keeps one answer open at a time, as before. */}
        <div className="divide-y divide-slate-700">
          {faqs.map(faq => (
            <details key={faq.question} name="faq" className="group">
              <summary className="w-full text-left px-4 py-4 flex items-center justify-between hover:bg-slate-700/30 transition-colors cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="text-white font-semibold pr-4">{faq.question}</span>
                <ChevronDown className="w-5 h-5 text-zinc-400 flex-shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="px-4 pb-4 text-sm text-zinc-400 leading-relaxed">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader from '@/components/sections/SiteHeader'
import Footer from '@/components/sections/Footer'
import CallLink from '@/components/products/CallLink'
import {
  Breadcrumbs,
  JsonLd,
  LinkRow,
  LISTING_URL,
  SITE,
  STORE_ID,
  TextSection,
  breadcrumbData,
  type Crumb,
} from '@/components/landing/LandingParts'
import { openGraphBase } from '@/lib/site-metadata'

// DRAFT, NOT LIVE. "Meet Kyle Fox": the owner of the store, who also founded Follow the Flag.
// Facts and caveats: ~/foxbuilt-work/acquisition/kyle-fox-story.md (checked 2 Dec 2026, news
// links rechecked 11 Dec 2026).
//
// Until Kyle OKs it, this page says noindex, is not in public/sitemap.xml, and no menu, footer
// or other page links to it. scripts/check-build.mjs and scripts/check-live.mjs hold it in
// DRAFT_PAGES and fail if any of that changes. To put it live, after Kyle has said yes to:
//   1. tying Follow the Flag to the business on this site at all;
//   2. his Follow the Flag title ("founder": KSL 2023 says "co-founder", the FTF site is signed
//      by Kyle Fox and Ron Nix) and the years (first flag 4 July 2014, nonprofit 2015);
//   3. "former president" of the Utah Giant Pumpkin Growers (2014);
//   4. the photo (public/images/kyle-fox-profile.webp: Kyle at a podium; who took it, and may
//      we use it?) and owning the store since 1999;
// then: set DRAFT to false below (robots back to the layout's index, follow), add the page to
// public/sitemap.xml with a lastmod, take it out of DRAFT_PAGES in both check scripts, and
// link it (the homepage About line "Owned by Kyle Fox, founder of Follow the Flag").
//
// Rules for this page: never call the flag the world's largest or biggest (that is Kyle's own
// claim), no flag weight (the sources disagree), and never suggest money given to Follow the
// Flag goes to the store. A person who does both, not an ad: no Request pricing buttons here.
const DRAFT = true

const PATH = '/kyle-fox'
const TITLE = 'Kyle Fox, Owner of Foxbuilt Office Furniture and Founder of Follow the Flag'
const DESCRIPTION =
  'Kyle Fox owns Foxbuilt Office Furniture in Pleasant Grove, Utah, founded Follow the Flag, and is a former president of the Utah Giant Pumpkin Growers.'
const FOLLOW_THE_FLAG = 'https://followtheflag.org'
const PHOTO = '/images/kyle-fox-profile.webp'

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
  { name: 'Meet Kyle Fox', path: PATH },
]

const PERSON_ID = `${SITE}${PATH}#kyle-fox`
const personData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Kyle Fox',
      url: `${SITE}${PATH}`,
      image: `${SITE}${PHOTO}`,
      jobTitle: 'Owner',
      worksFor: { '@id': STORE_ID },
      sameAs: [FOLLOW_THE_FLAG, 'https://www.youtube.com/@KyleCFox'],
    },
    {
      '@type': 'Organization',
      '@id': `${SITE}${PATH}#follow-the-flag`,
      name: 'Follow the Flag',
      url: FOLLOW_THE_FLAG,
      foundingDate: '2015',
      founder: { '@id': PERSON_ID },
    },
  ],
}

// The stories, newest first. Each was opened on 11 Dec 2026 and names Kyle.
const news: { outlet: string; date: string; headline: string; href: string; note?: string }[] = [
  {
    outlet: 'Lehi Free Press',
    date: 'July 15, 2026',
    headline: 'Follow The Flag surprises crowd, unfurling special flag on July 4',
    href: 'https://lehifreepress.com/2026/07/15/follow-the-flag-surprises-crowd-unfurling-special-flag-on-july-4/',
  },
  {
    outlet: 'KSL.com',
    date: 'July 19, 2025',
    headline: 'He likes to put smiles on people’s faces',
    href: 'https://www.ksl.com/article/51345334/he-likes-to-put-smiles-on-peoples-faces',
    note: 'the Deseret News story below, by Lee Benson',
  },
  {
    outlet: 'Deseret News',
    date: 'July 13, 2025',
    headline: 'He likes to put smiles on people’s faces',
    href: 'https://www.deseret.com/utah/2025/07/13/worlds-biggest-american-flag-utah/',
    note: 'by Lee Benson',
  },
  {
    outlet: 'KSL.com',
    date: 'July 8, 2023',
    headline: 'Big Betsy flag stirs emotions of patriotism, healing for Utah veterans',
    href: 'https://www.ksl.com/article/50682283/big-betsy-flag-stirs-emotions-of-patriotism-healing-for-utah-veterans',
  },
  {
    outlet: 'Fox 13',
    date: 'December 7, 2017',
    headline: 'The Follow the Flag Project',
    href: 'https://www.fox13now.com/2017/12/07/the-follow-the-flag-project',
  },
  {
    outlet: 'Utah Public Radio',
    date: 'September 10, 2014',
    headline: 'Veggie Enthusiasts Promote Playing With Pumpkins',
    href: 'https://www.upr.org/utah-news/2014-09-10/veggie-enthusiasts-promote-playing-with-pumpkins',
  },
]

export default function KyleFoxPage() {
  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <JsonLd data={personData} />
      <JsonLd data={breadcrumbData(crumbs)} />

      <main className="pt-16 md:pt-[152px]">
        <section className="border-b border-white/10 bg-slate-900">
          <div className="container mx-auto grid gap-6 px-4 py-5 md:grid-cols-[3fr_2fr] md:items-center md:py-8">
            <div>
              <Breadcrumbs crumbs={crumbs} />
              <h1 className="mt-3 text-3xl font-black tracking-tight text-white md:text-5xl">Meet Kyle Fox</h1>
              <div className="mt-3 max-w-3xl space-y-2 text-base leading-relaxed text-zinc-300 md:text-lg">
                <p>
                  Kyle Fox owns Foxbuilt Office Furniture in Pleasant Grove, Utah. He is also the founder of Follow the
                  Flag, the nonprofit that flies a 78-by-150-foot American flag in Pleasant Grove every Fourth of July,
                  and a former president of the Utah Giant Pumpkin Growers.
                </p>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, images unoptimized */}
            <img
              src={PHOTO}
              alt="Kyle Fox speaking at a podium in front of an American flag"
              width={1024}
              height={683}
              decoding="async"
              className="h-auto w-full rounded-lg border border-white/10"
            />
          </div>
        </section>

        <TextSection title="Foxbuilt Office Furniture, in Pleasant Grove since 1999">
          <p>
            Foxbuilt Office Furniture has sold office furniture since 1999. Kyle runs the store from a 7,000-square-foot
            warehouse and showroom at 420 W Industrial Dr, Bldg LL, Pleasant Grove, open Monday to Friday, 10am to 5pm.
            It sells new and used office furniture and cubicles, plans office spaces, and delivers and installs from
            Ogden to Salem.
          </p>
          <p>
            Customers give the store 5.0 stars from 114{' '}
            <a href={LISTING_URL} target="_blank" rel="noopener noreferrer">Google reviews</a>. To reach Kyle at the
            store, <CallLink location="about">call (801) 899-9406</CallLink> or stop by.
          </p>
          <LinkRow
            links={[
              { href: '/', label: 'Foxbuilt Office Furniture' },
              { href: '/products', label: 'Products' },
              { href: '/used-office-furniture', label: 'Used office furniture' },
              { href: '/office-furniture-installation', label: 'Where we deliver' },
            ]}
          />
        </TextSection>

        <TextSection title="Follow the Flag" tone="darker">
          <p>
            Kyle flew his first flag on July 4, 2014, and started Follow the Flag as a nonprofit in 2015. Every July 4
            it flies a 78-by-150-foot American flag at the mouth of Grove Creek Canyon in Pleasant Grove, carried by
            hundreds of volunteers.
          </p>
          <p>
            The flag has also flown in North Ogden, Murray, Provo and St. George, Utah, and in Tucson, Arizona, Boulder,
            Colorado, and Twin Falls, Idaho. Follow the Flag&apos;s healing, honor and inspire missions are for fallen
            service members, veterans and their families.
          </p>
          <p>
            Follow the Flag is its own nonprofit, separate from the store. To volunteer, give or see where the flag
            flies next, go to{' '}
            <a href={FOLLOW_THE_FLAG} target="_blank" rel="noopener noreferrer">followtheflag.org</a>.
          </p>
        </TextSection>

        <TextSection title="Utah Giant Pumpkin Growers">
          <p>
            Kyle is a former president of the Utah Giant Pumpkin Growers, and led the group in 2014. The growers raise
            giant pumpkins for fun rather than food, and show them off to the public. Utah Public Radio talked to him
            about it that year.
          </p>
        </TextSection>

        <section className="border-b border-white/10 bg-slate-900">
          <div className="container mx-auto px-4 py-10">
            <h2 className="text-2xl font-bold text-white md:text-3xl">In the news</h2>
            <ul className="mt-4 max-w-4xl space-y-3 text-base leading-relaxed text-zinc-300">
              {news.map(story => (
                <li key={story.href}>
                  <span className="font-semibold text-white">{story.outlet}</span>, {story.date}:{' '}
                  <a href={story.href} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4 hover:text-zinc-200">
                    {story.headline}
                  </a>
                  {story.note && <span> ({story.note})</span>}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-zinc-300">
              Looking for office furniture? See the{' '}
              <Link href="/catalog" prefetch={false} className="text-white underline underline-offset-4 hover:text-zinc-200">
                2026 catalog
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

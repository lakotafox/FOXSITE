import type { Metadata } from 'next'
import HomePage from '@/components/HomePage'
import { openGraphBase } from '@/lib/site-metadata'

// The home page's own title and description. The same words in app/layout.tsx are the
// defaults for pages that don't set their own.
const TITLE = 'New & Used Office Furniture in Pleasant Grove, UT | FoxBuilt'
const DESCRIPTION =
  'New and used office furniture and cubicles at our Pleasant Grove, Utah showroom. Space planning, delivery and installation. Open Mon–Fri 10am–5pm. Call (801) 899-9406.'

// The home page's own title and description (onsite-fixes.md, fix 6), and the same two lines
// in the link preview. The same words in app/layout.tsx are the defaults for pages that
// don't set their own.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // The home page's canonical URL is set here, not in app/layout.tsx, which every page inherits.
  alternates: { canonical: '/' },
  openGraph: { ...openGraphBase, url: '/', title: TITLE, description: DESCRIPTION },
}

// The site's name for Google, which reads it from the home page: the name on the Google
// listing, and the short name the pages use
const siteName = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Foxbuilt Office Furniture',
  alternateName: 'FoxBuilt',
  url: 'https://foxbuiltstore.com/',
}

// A server component, so the page can export metadata. The page itself is the client
// component HomePage, and the static export writes its content into the first HTML.
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteName) }} />
      <HomePage />
    </>
  )
}

import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import './globals.css'
import GoogleAnalytics from './google-analytics'
import { AREA_SERVED, openGraphBase } from '@/lib/site-metadata'

export const metadata: Metadata = {
  metadataBase: new URL('https://foxbuiltstore.com'),
  // No keywords line: Google doesn't read it
  title: 'New & Used Office Furniture in Pleasant Grove, UT | FoxBuilt',
  description: 'New and used office furniture and cubicles at our Pleasant Grove, Utah showroom. Space planning, delivery and installation. Open Mon–Fri 10am–5pm. Call (801) 899-9406.',
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: '/favicon.png',
    shortcut: '/favicon.png',
  },
  // No canonical URL or og:url here: every page inherits this layout, so they would point
  // the 404 page and the editors at the homepage. Each public page sets its own.
  openGraph: openGraphBase,
  // X (Twitter) fills in each page's title, description and picture from its Open Graph tags.
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      {/* No viewport tag here: Next.js writes "width=device-width, initial-scale=1", and
          visitors can zoom. No Geist Mono either: nothing used it (font-mono is the system's
          monospace), yet every page preloaded its 57 KB file. */}
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
}
        `}</style>
      </head>
      <body>
        {/* Add your Google Analytics ID here - get it from https://analytics.google.com */}
        <GoogleAnalytics GA_MEASUREMENT_ID="G-KP2P0MHQW0" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FurnitureStore",
              // Each page's own details point at the store by this id
              "@id": "https://foxbuiltstore.com/#store",
              "name": "Foxbuilt Office Furniture",
              "image": "https://foxbuiltstore.com/images/foxbuilt-logo.png",
              "url": "https://foxbuiltstore.com",
              "telephone": "+1-801-899-9406",
              "email": "kyle@foxbuiltofficefurniture.com",
              "description": "Office furniture store in Pleasant Grove, Utah, since 1999. New and used office furniture and cubicles, space planning, delivery and installation.",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "420 W Industrial Dr, Bldg LL",
                "addressLocality": "Pleasant Grove",
                "addressRegion": "UT",
                "postalCode": "84062",
                "addressCountry": "US"
              },
              // The pin on the Google listing (the old point was the city centre)
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": 40.36354,
                "longitude": -111.74650
              },
              "openingHoursSpecification": [
                {
                  "@type": "OpeningHoursSpecification",
                  "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  "opens": "10:00",
                  "closes": "17:00"
                }
              ],
              // No price level until Kyle confirms one. The area served is the four counties
              // from Ogden to Salem he confirmed on 21 Nov 2026 (lib/site-metadata.ts).
              "areaServed": AREA_SERVED,
              "foundingDate": "1999",
              // The Google listing for the same store
              "sameAs": ["https://maps.google.com/?cid=4003627985772109406"]
            })
          }}
        />
        {children}
      </body>
    </html>
  )
}

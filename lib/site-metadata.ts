import type { Metadata } from 'next'

// The part of the link preview (Open Graph) that every page shares. A page that sets its
// own openGraph replaces its layout's openGraph as a whole, so it spreads this in first,
// or its preview would lose the picture. A preview's title and description default to the
// page's own title and description.
export const openGraphBase = {
  siteName: 'FoxBuilt',
  images: [
    {
      url: '/images/showroom-1.jpg',
      width: 1200,
      height: 630,
      alt: 'FoxBuilt Office Furniture Showroom',
    },
  ],
  locale: 'en_US',
  type: 'website',
} satisfies Metadata['openGraph']

// Where FoxBuilt delivers, as Kyle confirmed on 21 Nov 2026: about 9 in 10 jobs are from
// Ogden to Salem, in these four counties. He also goes to towns about 2 to 2.5 hours from
// the showroom, but those are "call to confirm", so the structured data names only the four
// counties and the state. The store's details (app/layout.tsx) and the delivery page
// (/office-furniture-installation) both use this list.
export const AREA_SERVED = [
  { '@type': 'AdministrativeArea', name: 'Weber County, Utah' },
  { '@type': 'AdministrativeArea', name: 'Davis County, Utah' },
  { '@type': 'AdministrativeArea', name: 'Salt Lake County, Utah' },
  { '@type': 'AdministrativeArea', name: 'Utah County, Utah' },
  { '@type': 'State', name: 'Utah' },
]

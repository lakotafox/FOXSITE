import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader from '@/components/sections/SiteHeader'
import Footer from '@/components/sections/Footer'
import ContactForm from '@/components/products/ContactForm'
import ProductCard from '@/components/products/ProductCard'
import ProductGrid from '@/components/products/ProductGrid'
import MoreCategories from '@/components/products/MoreCategories'
import CallLink from '@/components/products/CallLink'
import { CATEGORY_PAGES, LANDING_CATEGORIES, categoryDescription, categoryTitle } from '@/lib/catalog'
import { readCategory, seriesOf } from '@/lib/catalog-server'
import { openGraphBase } from '@/lib/site-metadata'

// One page per category with products, built from public/products-<category>.json, with
// every product in the first HTML: the page Google reads for "executive desks Utah", say,
// and for a model number. Old /products?category=<id> links are sent here (in the browser by
// ProductsPageClient, and with a 301 by config/netlify.toml).

const SITE = 'https://foxbuiltstore.com'

type Props = { params: Promise<{ category: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  // A landing category has a page of its own (LANDING_CATEGORIES in lib/catalog.ts)
  return CATEGORY_PAGES.filter(category => !LANDING_CATEGORIES.includes(category)).map(category => ({ category }))
}

// The photos a visitor sees before scrolling (the first row on a phone): they load first
const PRIORITY_PHOTOS = 2

function describe(id: string) {
  const { name, products } = readCategory(id)
  const title = categoryTitle(name)
  const description = categoryDescription(name, seriesOf(products))
  return { name, products, title, description }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const { title, description } = describe(category)
  return {
    title,
    description,
    alternates: { canonical: `/products/${category}` },
    openGraph: { ...openGraphBase, url: `/products/${category}`, title, description },
  }
}

// JSON for a <script> tag: "<" escaped so no product text can end the tag early
const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export default async function CategoryPage({ params }: Props) {
  const { category } = await params
  const { name, products } = describe(category)
  const url = `${SITE}/products/${category}`

  // What the page lists, for search engines: each product's name, its card on this page
  // (#slug) and its photo, as plain list entries. Not Product items: Google wants a Product
  // to carry an offer (a price), a review or a rating, and this page has none of them, by
  // design: the catalog's prices are list prices Kyle doesn't publish, and every order is
  // quoted. Don't add offers, prices or ratings to quiet a Search Console warning.
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.title,
      url: `${url}#${product.slug || product.id}`,
      image: `${SITE}${product.image}`,
    })),
  }
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE}/products` },
      { '@type': 'ListItem', position: 3, name, item: url },
    ],
  }

  return (
    <div className="min-h-screen bg-slate-800">
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(itemList) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(breadcrumbs) }} />

      <main className="pt-16 md:pt-[152px]">
        {/* Kept short, so the first products and their Request pricing show without scrolling */}
        <section className="border-b border-white/10 bg-slate-900">
          <div className="container mx-auto px-4 py-4 md:py-6">
            <nav aria-label="Breadcrumb" className="text-sm text-zinc-400">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li><Link href="/" className="hover:text-white">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link href="/products" className="hover:text-white">Products</Link></li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-zinc-200">{name}</li>
              </ol>
            </nav>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-white md:text-4xl">{name}</h1>
            <p className="mt-2 max-w-5xl text-base leading-relaxed text-zinc-300">
              {name} with model numbers and sizes. Tap{' '}
              <strong className="text-white">Request pricing</strong> or{' '}
              <CallLink location="category" className="font-semibold text-red-400 underline-offset-4 hover:underline">
                call (801) 899-9406
              </CallLink>
              .
            </p>
          </div>
        </section>

        <section aria-label={`${name}: products`} className="container mx-auto px-4 pb-10 pt-5">
          {/* The cards are server HTML; ProductGrid adds the old cards' glow on a wide screen
              and opens a photo in a viewer that swipes through this category's products. */}
          <ProductGrid category={category} name={name} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.slug || product.id}
                product={product}
                category={category}
                priority={index < PRIORITY_PHOTOS}
              />
            ))}
          </ProductGrid>
          {products.length === 0 && (
            <p className="text-center text-zinc-300">
              Ask us about {name.toLowerCase()}: <CallLink location="category" className="text-red-400" />.
            </p>
          )}
        </section>

        <section className="border-t border-white/10 bg-slate-900">
          <div className="container mx-auto px-4 py-10">
            {/* Photo cards for the other categories in this group, so browsing loops on
                instead of ending on a list of links; /products has every group. */}
            <MoreCategories current={category} />
            <Link
              href="/products"
              prefetch={false}
              className="mt-6 inline-flex items-center rounded-lg border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:border-white/50"
            >
              Browse all products
            </Link>
            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-zinc-400">
              See furniture in person at our showroom, 420 W
              Industrial Dr, Bldg LL, Pleasant Grove, Utah, open Monday to Friday, 10am to 5pm.
            </p>
          </div>
        </section>
      </main>

      <ContactForm />
      <Footer />
    </div>
  )
}

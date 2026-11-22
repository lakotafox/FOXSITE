'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/sections/Header'
import ContactForm from '@/components/products/ContactForm'
import ASCIISection from '@/components/sections/ASCIISection'
import Footer from '@/components/sections/Footer'
import { CATEGORY_PAGES } from '@/lib/catalog'

// Old links to /products?category=<id> (bookmarks, ads, the product detail page's back
// button) go on to the category's own page, /products/<id>. The site is a static export,
// so this happens in the browser; config/netlify.toml also answers them with a 301 on the
// live site. An unknown or missing category stays on /products and its tiles.
function useOldCategoryLinks() {
  useEffect(() => {
    const category = new URLSearchParams(window.location.search).get('category')
    if (category && (CATEGORY_PAGES as readonly string[]).includes(category)) {
      window.location.replace(`/products/${category}`)
    }
  }, [])
}

// The /products page, less its category tiles: app/products/page.tsx builds those on the
// server (they read the product files) and passes them in as `categories`, so they are in
// the first HTML with every category link and photo. The page is the header, a title, the
// tiles, the contact form and the footer: no product grid (each category has its own page).
export default function ProductsPageClient({ categories }: { categories: React.ReactNode }) {
  const router = useRouter()
  const [showAddress, setShowAddress] = useState(false)
  useOldCategoryLinks()

  return (
    <div className="min-h-screen bg-slate-800">
      {/* Header with full navigation */}
      <Header showAddress={showAddress} setShowAddress={setShowAddress} />

      {/* A short title (the page's one H1, for search engines too), then a big photo tile per
          group: the tiles explain themselves, so no instruction line. No town in the title:
          the homepage and the delivery page cover where we are. */}
      <section className="bg-slate-900 pt-8 mt-14 md:mt-[152px]">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">Office furniture</h1>
        </div>
      </section>

      <section className="bg-slate-900 pt-5 pb-10 border-b-4 border-red-600">
        <div className="container mx-auto px-4">{categories}</div>
      </section>

      {/* Contact Form */}
      <ContactForm />

      {/* ASCII Section */}
      <ASCIISection />

      {/* Footer, with the Global View button at the end of its bottom row */}
      <Footer>
        <button
          onClick={() => router.push('/global-view')}
          className="bg-purple-600 hover:bg-purple-700 text-white font-black text-sm px-4 py-2 rounded-lg tracking-wider transition-all shadow-lg hover:shadow-xl"
        >
          GLOBAL VIEW
        </button>
      </Footer>
    </div>
  )
}

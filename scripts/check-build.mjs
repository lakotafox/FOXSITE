#!/usr/bin/env node
// Safety rails for foxbuiltstore.com. Run them after `bun run build`:
//
//   node scripts/check-build.mjs             every rule
//   node scripts/check-build.mjs --task 4    only the rules for one task of the Milestone 1 plan
//   node scripts/check-build.mjs --task catalog   only the rules for the catalog's products
//   node scripts/check-build.mjs --task pages     only the rules for the landing pages and the homepage's first screen
//   node scripts/check-build.mjs --verbose   list every problem, not just the first few
//
// Each rule names the Milestone 1 task it checks, "catalog" for the products from the
// 2026 catalog (their category pages, photos and data), or "pages" for the landing pages
// (/used-office-furniture, /office-furniture-installation, /home-office-furniture, the hubs under /products), the draft pages
// (DRAFT_PAGES: built but kept from Google and visitors until Kyle OKs them), the homepage's first screen and
// lines Kyle hasn't confirmed (acquisition/onsite-fixes.md); most fail until that work lands,
// and the rest guard against it breaking something. Plain Node 18 with no dependencies, so
// it could become a postbuild step later. Netlify doesn't run it today.

import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'out')
const SELF = 'scripts/check-build.mjs'
const SITE = 'https://foxbuiltstore.com'

// Another company's domain. The store's own domains, foxbuiltstore.com and
// foxbuiltofficefurniture.com, don't contain it.
const WRONG_DOMAIN = 'foxbuilt.com'

// The private editors. Their bundles hold sample data, so the public-page rules skip them.
const PRIVATE_ROUTES = ['/carrie', '/products-editor']

// Claims nobody has confirmed, matched exactly (ignoring case). When Kyle confirms one,
// delete it from this list rather than loosening the rule: the bare word "warranty" is fine.
const PLACEHOLDER_CLAIMS = [
  '5-year warranty',
  '1-year warranty',
  'Lifetime frame warranty',
  'Warranty Included',
  'Warranty: 10 year limited',
  'ADA compliant',
  'Fire resistant',
  'Professionally delivered and installed',
  'Professionally stored delivered and installed',
]

// Brand names from the sample product cards, matched as whole words with exact case.
// A brand Kyle confirms comes off this list the same way.
const BRAND_NAMES = [
  'AIS', 'Allsteel', 'Branch Ergonomic', 'Bush Business', 'Fully Jarvis', 'Global Bridges',
  'Global Evolve', 'Haworth', 'Herman Miller', 'HON', 'IKEA', 'Knoll', 'Sauder', 'Steelcase',
  'Teknion', 'Tribesigns', 'UPLIFT', 'Walker Edison',
]

// Pages that must carry real content in their first HTML (Task 4, and /catalog since the
// catalog's products).
const CONTENT_PAGES = ['/', '/products', '/gallery', '/catalog']
const MIN_WORDS = 20 // before Task 4 they ship one word: "Loading..."

// What / must show as text in its first HTML (Task 4).
const HOME_DETAILS = {
  'phone (801) 899-9406': /\(?801\)?[\s.-]*899[\s.-]*9406/,
  'street address (420 W Industrial Dr)': /420 W\.? Industrial Dr/i,
  'Bldg LL': /\b(Bldg|Building)\.? LL\b/i,
  'hours (Mon–Fri)': /\bMon(day)?\.?\s*(-|–|—|to|through)\s*Fri(day)?\b/i,
}

// Utility pages kept out of Google (Task 5).
const NOINDEX_PAGES = ['/search', '/product-detail', '/games']

// Draft pages: in the build so the owner can look at them on a test copy, but not for Google
// or visitors yet. Each must say noindex in every robots tag, stay out of the sitemap, and
// have no link to it from any other page (the menu and footer are on every page, so they are
// covered). A draft goes live only after Kyle OKs it (the comment at the top of its
// page.tsx says what he must OK): then it comes off this list, goes into public/sitemap.xml,
// and a landing page moves to LANDING_PAGES. scripts/check-live.mjs has the same list.
const DRAFT_PAGES = ['/kyle-fox']

// Hero photo budget (Task 6).
const KB = 1024
const MAX_HERO_BYTES = 800 * KB
const MAX_HEROES_BYTES = 3 * 1024 * KB

// The catalog's products: lib/catalog.ts names the categories with a page at
// /products/<category>, public/products-<category>.json holds their products, and
// public/images/catalog their photos (catalog).
const CATALOG_CODE = 'lib/catalog.ts'
const CATALOG_PHOTOS = '/images/catalog/'
const MAX_CATALOG_PHOTO_AVG = 45 * KB // the 640 px files, on average
const MAX_CATALOG_PHOTOS_BYTES = 8 * 1024 * KB // every file together
const MIN_CATEGORY_WORDS = 150 // a category page with even two products has more
// Kyle doesn't publish prices: no $ amount, no "List" (as in "Total List: $2007" or
// "List $1935") and no MSRP in product data, page text or structured data.
const PRICE_WORDS = /\$\s*\d|\bList\b|\bMSRP\b/
const PRICE_TEXT = 'Request pricing'
// The dealer catalog's PDF prints list prices on most pages: no page may link to it.
const PRICED_FILES = ['/Catalog.pdf']
// The first photos on a category page load first (loading="eager", fetchpriority="high"); a
// page may have at most this many, and every other catalog photo is lazy.
const MAX_PRIORITY_PHOTOS = 2
// Where search results cut a title and a description, about.
const MAX_TITLE = 60
const MAX_DESCRIPTION = 160

// The landing pages (components/landing): each with the H1 it must show, server-rendered
// with its text in the first HTML, and linked from / with a plain link.
const LANDING_PAGES = {
  '/used-office-furniture': 'Used office furniture in Utah County',
  '/products/office-chairs': 'Office chairs',
  '/products/office-desks': 'Office desks',
  '/products/cubicle-workstations': 'Office cubicles and workstations',
  '/office-furniture-installation': 'Office furniture delivery and installation from Ogden to Salem',
  '/home-office-furniture': 'Home office furniture in Utah County',
  '/office-furniture-salt-lake-city': 'Office furniture in Salt Lake City',
}
const MIN_LANDING_WORDS = 300
// A hub shows real products, not only links: at least this many product cards
const MIN_HUB_CARDS = 8
// Landing pages outside /products that show cards the same way, held to the same rule
const LANDING_HUBS = ['/home-office-furniture']
// The homepage's first screen says what and where (fix 1), under this title (fix 6)
// The homepage H1 holds the name and one line saying what and where; it must name both
const HOME_H1 = 'Office Furniture · Pleasant Grove, UT'
const HOME_TITLE = 'New & Used Office Furniture in Pleasant Grove, UT | FoxBuilt'
// Lines Kyle hasn't confirmed (onsite-fixes.md, fix 3), matched in the public pages' text,
// titles, descriptions and structured data. When Kyle confirms one, take it off this list.
const UNCONFIRMED_LINES = [
  /same[- ]day/i,
  /throughout Utah/i,
  /entire Wasatch Front/i,
  /bulk discounts?/i,
  /volume pricing/i,
  /top commercial brands/i,
  /American-made lines/i,
  /Handcrafted American/i,
  /Custom Office Furniture/i,
  /custom workspace/i,
  /free(,)? (no-obligation )?quote/i,
  /"priceRange"/,
]
// The area served, as Kyle confirmed on 21 Nov 2026 (lib/site-metadata.ts): any "areaServed"
// in a public page's structured data must name exactly these. The towns 2 to 2.5 hours out
// are "call to confirm" on /office-furniture-installation and stay out of the data.
const AREA_SERVED = ['Weber County, Utah', 'Davis County, Utah', 'Salt Lake County, Utah', 'Utah County, Utah', 'Utah']
// /products sets its own description, which the products job owns: it still says
// "delivery across Utah County and Salt Lake County", not listed above for that reason.

// How many problems a failing rule lists without --verbose.
const MAX_SHOWN = 12

const rules = [
  {
    task: 1,
    title: `"${WRONG_DOMAIN}" (another company's domain) appears nowhere in the source or out/`,
    check: () => {
      const pattern = new RegExp(escapeRegExp(WRONG_DOMAIN), 'gi')
      const files = [...sourceFiles(), ...walk(OUT)].filter(file => display(file) !== SELF)
      return files.flatMap(file => find(file, pattern))
    },
  },
  {
    task: 3,
    title: 'No self-declared star rating (aggregateRating) in the public pages, their JSON or their scripts',
    check: () => publicFiles().flatMap(file => find(file, /aggregateRating/gi)),
  },
  {
    task: 3,
    title: 'No unconfirmed claims or sample brand names in the public pages, their JSON or their scripts',
    check: () => {
      const claims = new RegExp(PLACEHOLDER_CLAIMS.map(escapeRegExp).join('|'), 'gi')
      const brands = new RegExp(BRAND_NAMES.map(brand => `\\b${escapeRegExp(brand)}\\b`).join('|'), 'g')
      return publicFiles().flatMap(file => [...find(file, claims), ...find(file, brands)])
    },
  },
  {
    task: 4,
    title: `${CONTENT_PAGES.join(', ')} have a non-empty H1 in their first HTML`,
    check: () => CONTENT_PAGES.flatMap(route => {
      const page = pageAt(route)
      if (!page) return [`${route}: no page in out/`]
      return headings(page.html).some(Boolean) ? [] : [`${page.name}: no H1 with text`]
    }),
  },
  {
    task: 4,
    title: `${CONTENT_PAGES.join(', ')} have real text in their first HTML, not just "Loading..."`,
    check: () => CONTENT_PAGES.flatMap(route => {
      const page = pageAt(route)
      if (!page) return [`${route}: no page in out/`]
      const words = bodyText(page.html).replace(/\bloading\b\.*/gi, ' ').split(' ').filter(Boolean)
      if (words.length >= MIN_WORDS) return []
      return [`${page.name}: ${words.length} words besides "Loading...", want ${MIN_WORDS} or more`]
    }),
  },
  {
    task: 4,
    title: '/ shows the phone, the address with Bldg LL and the hours in its first HTML',
    check: () => {
      const page = pageAt('/')
      if (!page) return ['/: no page in out/']
      const text = bodyText(page.html)
      const missing = Object.keys(HOME_DETAILS).filter(detail => !HOME_DETAILS[detail].test(text))
      return missing.length ? [`${page.name}: no ${missing.join(', no ')}`] : []
    },
  },
  {
    task: 4,
    title: 'No page says "EST." next to 2025 (the store dates from 1999)',
    check: () => appPages()
      .filter(page => /\bEST\.?\s*2025\b/i.test(bodyText(page.html)))
      .map(page => `${page.name}: "EST. 2025"`),
  },
  {
    task: 4,
    title: 'No page links to /foxbot',
    check: () => appPages()
      .filter(page => /href=["']\/foxbot\b/i.test(page.html))
      .map(page => `${page.name}: href="/foxbot"`),
  },
  {
    task: 4,
    title: '/ has no search box in its first HTML',
    check: () => {
      const page = pageAt('/')
      if (!page) return ['/: no page in out/']
      return /<input\b[^>]*search/i.test(page.html) ? [`${page.name}: has a search input`] : []
    },
  },
  {
    task: 5,
    title: 'Each sitemap page has one canonical, its own URL, and no page points its canonical elsewhere',
    check: () => {
      const listed = new Set(sitemapEntries().map(entry => normalUrl(entry.loc)))
      return exportedPages().flatMap(page => {
        // 404 and files copied from public/ have no URL of their own, so no canonical either.
        const own = page.route === '/404' || page.copied ? null : normalUrl(SITE + page.route)
        const canonicals = tagsNamed(page.html, 'link')
          .filter(tag => attr(tag, 'rel').toLowerCase() === 'canonical')
          .map(tag => attr(tag, 'href'))
        const problems = []
        if (canonicals.length === 0 && listed.has(own)) problems.push(`${page.name}: no canonical`)
        if (canonicals.length > 1) problems.push(`${page.name}: ${canonicals.length} canonicals`)
        for (const href of canonicals) {
          if (normalUrl(href) !== own) problems.push(`${page.name}: canonical points at ${href}`)
        }
        return problems
      })
    },
  },
  {
    task: 5,
    title: 'Every public page keeps its og:image (the picture in link previews)',
    check: () => appPages()
      .filter(page => page.route !== '/404')
      .filter(page => !tagsNamed(page.html, 'meta')
        .some(tag => attr(tag, 'property') === 'og:image' && attr(tag, 'content')))
      .map(page => `${page.name}: no og:image`),
  },
  {
    task: 5,
    title: 'The sitemap lists only real pages meant for Google, each with a lastmod date',
    check: () => {
      const entries = sitemapEntries()
      if (!entries.length) return ['out/sitemap.xml: no URLs']
      return entries.flatMap(({ loc, lastmod }) => {
        const url = new URL(loc, SITE)
        if (url.origin !== SITE) return [`sitemap.xml: ${loc} is not on ${SITE}`]
        const page = pageAt(url.pathname.replace(/\/+$/, '') || '/')
        if (!page) return [`sitemap.xml lists ${loc}, but out/ has no such page`]
        const problems = []
        if (/noindex/i.test(robots(page.html))) problems.push(`sitemap.xml lists ${loc}, which says noindex`)
        if (!lastmod) problems.push(`sitemap.xml: ${loc} has no lastmod`)
        return problems
      })
    },
  },
  {
    task: 5,
    title: `${NOINDEX_PAGES.join(', ')} ask Google not to index them`,
    check: () => NOINDEX_PAGES
      .map(pageAt)
      .filter(page => page && !/noindex/i.test(robots(page.html)))
      .map(page => `${page.name}: robots meta is "${robots(page.html) || 'missing'}"`),
  },
  {
    task: 6,
    title: `Hero photos are light: each under ${MAX_HERO_BYTES / KB} KB, together under ${MAX_HEROES_BYTES / KB / KB} MB`,
    check: () => {
      const content = JSON.parse(readFileSync(join(OUT, 'content.json'), 'utf8'))
      const heroes = [...new Set([...(content.gallery || []), ...(content.mobileGallery || [])])]
        .filter(src => src.startsWith('/'))
      const problems = []
      let total = 0
      for (const src of heroes) {
        const stats = statSync(join(OUT, decodeURI(src)), { throwIfNoEntry: false })
        if (!stats) {
          problems.push(`${src}: missing from out/`)
          continue
        }
        total += stats.size
        if (stats.size > MAX_HERO_BYTES) problems.push(`${src}: ${Math.round(stats.size / KB)} KB`)
      }
      if (total > MAX_HEROES_BYTES) problems.push(`all ${heroes.length} together: ${(total / KB / KB).toFixed(1)} MB`)
      return problems
    },
  },
  {
    task: 'catalog',
    title: `Each category with products has a page: ${CATALOG_CODE}, out/ and the sitemap agree with the product files`,
    check: () => {
      const withProducts = productFiles().filter(file => file.products.length).map(file => file.category)
      const sources = {
        [`${CATALOG_CODE} CATEGORY_PAGES`]: categoryPagesInCode(),
        'out/products/<category>.html': categoryPages().map(page => page.category),
        'sitemap.xml': sitemapEntries().map(entry => new URL(entry.loc, SITE).pathname)
          .filter(path => path.startsWith('/products/')).map(path => path.slice('/products/'.length).replace(/\/$/, ''))
          .filter(id => !hubPagesInCode().includes(id)),
      }
      return Object.entries(sources).flatMap(([where, ids]) => [
        ...withProducts.filter(id => !ids.includes(id)).map(id => `${where} lacks ${id}, which has products`),
        ...ids.filter(id => !withProducts.includes(id)).map(id => `${where} lists ${id}, which has no products`),
      ])
    },
  },
  {
    task: 'catalog',
    title: `Each category page shows its products in its first HTML: an H1, every product card, ${MIN_CATEGORY_WORDS}+ words`,
    check: () => categoryPages().flatMap(page => {
      const products = productFiles().find(file => file.category === page.category)?.products || []
      const problems = []
      if (!headings(page.html).some(Boolean)) problems.push(`${page.name}: no H1 with text`)
      const text = bodyText(page.html)
      const words = text.split(' ').filter(Boolean).length
      if (words < MIN_CATEGORY_WORDS) problems.push(`${page.name}: ${words} words, want ${MIN_CATEGORY_WORDS} or more`)
      const cards = (page.html.match(/<article\b/g) || []).length
      if (cards !== products.length) problems.push(`${page.name}: ${cards} product cards, but the file has ${products.length} products`)
      const missing = products.filter(product => !text.includes(product.title) || (product.model && !text.includes(product.model)))
      if (missing.length) problems.push(`${page.name}: no name or model number for ${missing.map(product => product.title).join('; ')}`)
      return problems
    }),
  },
  {
    task: 'catalog',
    title: `No price anywhere: every product's price is "${PRICE_TEXT}", and no $ amount, "List" or "MSRP" in product data, page text or structured data`,
    check: () => [
      ...productFiles().flatMap(file => file.products.flatMap(product => {
        const problems = []
        if (product.price !== PRICE_TEXT) problems.push(`${file.name}: "${product.title}" has price "${product.price}"`)
        const found = JSON.stringify(product).match(PRICE_WORDS)
        if (found) problems.push(`${file.name}: "${product.title}" holds "${found[0]}"`)
        return problems
      })),
      ...appPages().flatMap(page => {
        const said = [bodyText(page.html), ...structuredData(page.html).map(data => JSON.stringify(data))].join(' ')
        const found = said.match(new RegExp(PRICE_WORDS.source, 'g'))
        return found ? [`${page.name}: ${[...new Set(found)].map(match => `"${match}"`).join(', ')}`] : []
      }),
      ...appPages().flatMap(page => tagsNamed(page.html, 'a')
        .map(tag => attr(tag, 'href'))
        .filter(href => PRICED_FILES.includes(pathOf(href)))
        .map(href => `${page.name}: links to ${href}, the dealer catalog with its list prices`)),
      // a link the browser draws later (the homepage flipbook's, say) is only in the scripts
      ...publicFiles().filter(file => file.endsWith('.js')).flatMap(file =>
        find(file, new RegExp(PRICED_FILES.map(escapeRegExp).join('|'), 'g'))
          .map(found => `${found}: a public script names the dealer catalog with its list prices`)),
    ],
  },
  {
    task: 'catalog',
    title: `Catalog photos load light: each one shown exists, with width, height, decoding="async" and a srcset, and is loading="lazy" except the first ${MAX_PRIORITY_PHOTOS} on a page (loading="eager", fetchpriority="high"); the 640 px files average under ${MAX_CATALOG_PHOTO_AVG / KB} KB`,
    check: () => {
      const problems = []
      const seen = new Set()
      for (const page of appPages()) {
        const photos = tagsNamed(page.html, 'img').filter(tag => attr(tag, 'src').startsWith(CATALOG_PHOTOS))
        for (const [index, tag] of photos.entries()) {
          const src = attr(tag, 'src')
          if (seen.has(src + page.name)) continue
          seen.add(src + page.name)
          const lacks = ['width', 'height', 'srcset', 'alt'].filter(name => !attr(tag, name))
          const eager = attr(tag, 'loading') === 'eager' && attr(tag, 'fetchpriority') === 'high'
          if (attr(tag, 'loading') !== 'lazy' && !(eager && index < MAX_PRIORITY_PHOTOS)) {
            lacks.push(index < MAX_PRIORITY_PHOTOS ? 'loading="lazy" (or loading="eager" with fetchpriority="high")' : 'loading="lazy"')
          }
          if (attr(tag, 'decoding') !== 'async') lacks.push('decoding="async"')
          if (lacks.length) problems.push(`${page.name}: ${src} has no ${lacks.join(', ')}`)
          if (!existsSync(join(OUT, decodeURI(src)))) problems.push(`${page.name}: ${src} is missing from out/`)
        }
      }
      const dir = join(OUT, CATALOG_PHOTOS)
      const files = existsSync(dir) ? readdirSync(dir) : []
      const sizes = files.map(name => ({ name, bytes: statSync(join(dir, name)).size }))
      const large = sizes.filter(file => file.name.endsWith('-640.webp'))
      const average = large.reduce((sum, file) => sum + file.bytes, 0) / Math.max(1, large.length)
      if (average > MAX_CATALOG_PHOTO_AVG) problems.push(`the ${large.length} 640 px photos average ${(average / KB).toFixed(1)} KB`)
      const total = sizes.reduce((sum, file) => sum + file.bytes, 0)
      if (total > MAX_CATALOG_PHOTOS_BYTES) problems.push(`all ${files.length} photos together: ${(total / KB / KB).toFixed(1)} MB`)
      return problems
    },
  },
  {
    task: 'catalog',
    title: `Category pages tell search engines what they list (plain list entries, not Products), with no brand, offer or price, under a title (${MAX_TITLE} characters at most) and description (${MAX_DESCRIPTION} at most) of their own`,
    check: () => {
      const pages = categoryPages()
      const problems = []
      for (const page of pages) {
        const data = structuredData(page.html)
        const list = data.find(item => item['@type'] === 'ItemList')
        if (!data.some(item => item['@type'] === 'BreadcrumbList')) problems.push(`${page.name}: no BreadcrumbList`)
        if (!list) {
          problems.push(`${page.name}: no ItemList`)
          continue
        }
        const products = productFiles().find(file => file.category === page.category)?.products || []
        const items = list.itemListElement || []
        if (items.length !== products.length) problems.push(`${page.name}: the ItemList has ${items.length} items for ${products.length} products`)
        // A Product needs an offer (a price), a review or a rating for Google, and these pages
        // have none by design, so each product is a plain ListItem: name, its card's URL, photo.
        const pageUrl = `${SITE}${page.route}#`
        const bad = items.filter(item => item['@type'] !== 'ListItem' || item.item || !item.name
          || !String(item.url || '').startsWith(pageUrl) || !String(item.image || '').startsWith(`${SITE}${CATALOG_PHOTOS}`))
        if (bad.length) problems.push(`${page.name}: ${bad.length} ItemList entries that aren't a plain ListItem with a name, a ${pageUrl}<card> URL and a catalog photo`)
        const claims = JSON.stringify(list).match(/"(Product|brand|offers|price|priceCurrency|aggregateRating|review)"/g)
        if (claims) problems.push(`${page.name}: the ItemList says ${[...new Set(claims)].join(', ')}`)
      }
      for (const [what, read] of [['title', page => (page.html.match(/<title>([^<]*)<\/title>/) || [])[1] || ''],
        ['description', page => tagsNamed(page.html, 'meta').filter(tag => attr(tag, 'name') === 'description').map(tag => attr(tag, 'content'))[0] || '']]) {
        const seen = new Map()
        const max = what === 'title' ? MAX_TITLE : MAX_DESCRIPTION
        for (const page of pages) {
          const value = decode(read(page))
          if (!value) problems.push(`${page.name}: no ${what}`)
          else if (seen.has(value)) problems.push(`${page.name}: same ${what} as ${seen.get(value)}`)
          else seen.set(value, page.name)
          if (value.length > max) problems.push(`${page.name}: ${what} is ${value.length} characters, want ${max} at most`)
        }
      }
      return problems
    },
  },
  {
    task: 'pages',
    title: '/ has a hero with a height limit: Google renders the page thousands of pixels tall, and a hero that fills that is one blurred photo with no words (Soft 404, Dec 2026)',
    check: () => {
      const page = pageAt('/')
      if (!page) return ['/: no page in out/']
      const before = page.html.slice(0, page.html.search(/<h1[\s>]/))
      const bad = (before.match(/class="[^"]*"/g) || []).filter(classes => /min-h-screen|h-screen|min-h-\[(calc\()?100[sdl]?vh/.test(classes))
        .filter(classes => /<section|items-center/.test(classes))
      return bad.map(classes => `${page.name}: full-height box around the H1 with no limit: ${classes.slice(0, 120)}`)
    },
  },
  {
    task: 'pages',
    title: `/ says what and where in its H1 (containing "${HOME_H1}"), under the title "${HOME_TITLE}"`,
    check: () => {
      const page = pageAt('/')
      if (!page) return ['/: no page in out/']
      const problems = []
      const h1s = headings(page.html)
      if (h1s.length !== 1 || !h1s[0].includes(HOME_H1)) problems.push(`${page.name}: H1 is ${JSON.stringify(h1s)}`)
      const title = decode((page.html.match(/<title>([^<]*)<\/title>/) || [])[1] || '')
      if (title !== HOME_TITLE) problems.push(`${page.name}: title is "${title}"`)
      if (/<meta\b[^>]*name="keywords"/i.test(page.html)) problems.push(`${page.name}: still has a keywords meta tag`)
      return problems
    },
  },
  {
    task: 'pages',
    title: "/ shows the phone number as text in its header, links Call as a plain link, and points every map link at the Google listing",
    check: () => {
      const page = pageAt('/')
      if (!page) return ['/: no page in out/']
      const problems = []
      const header = (page.html.match(/<header\b[\s\S]*?<\/header>/) || [''])[0]
      if (!/<a\b[^>]*href="tel:\+18018999406"[^>]*>\s*\(801\) 899-9406\s*<\/a>/.test(header)) problems.push(`${page.name}: no "(801) 899-9406" tel: link in the header`)
      const links = tagsNamed(page.html, 'a').map(tag => attr(tag, 'href'))
      // Request pricing on / is the contact form further down; Khabe wanted fewer buttons up top
      const oldMaps = links.filter(href => /google\.com\/maps\/place/i.test(href))
      if (oldMaps.length) problems.push(`${page.name}: map links that open an empty map: ${oldMaps.join(', ')}`)
      return problems
    },
  },
  {
    task: 'pages',
    title: 'No public page carries a line Kyle has not confirmed (same day, throughout Utah, bulk discounts, Custom, Handcrafted American, free quote, price level)',
    check: () => appPages().flatMap(page => {
      const head = [(page.html.match(/<title>([^<]*)<\/title>/) || [])[1] || '',
        ...tagsNamed(page.html, 'meta').map(tag => attr(tag, 'content'))].join(' ')
      const said = [bodyText(page.html), decode(head), ...structuredData(page.html).map(data => JSON.stringify(data))].join(' ')
      const found = UNCONFIRMED_LINES.map(pattern => (said.match(pattern) || [])[0]).filter(Boolean)
      return found.length ? [`${page.name}: ${found.map(text => `"${text}"`).join(', ')}`] : []
    }),
  },
  {
    task: 'pages',
    title: `The store's details on every public page name the area served (${AREA_SERVED.join('; ')}), and no page names any other`,
    check: () => appPages().flatMap(page => {
      const problems = []
      const found = []
      const collect = value => {
        if (Array.isArray(value)) value.forEach(collect)
        else if (value && typeof value === 'object') {
          if ('areaServed' in value) found.push({ type: value['@type'], areas: [value.areaServed].flat().map(area => (typeof area === 'string' ? area : area?.name)) })
          Object.values(value).forEach(collect)
        }
      }
      structuredData(page.html).forEach(collect)
      for (const { type, areas } of found) {
        if (JSON.stringify(areas) !== JSON.stringify(AREA_SERVED)) problems.push(`${page.name}: ${type} areaServed is ${JSON.stringify(areas)}`)
      }
      if (!found.some(item => item.type === 'FurnitureStore')) problems.push(`${page.name}: the FurnitureStore data has no areaServed`)
      return problems
    }),
  },
  {
    task: 'pages',
    title: `The landing pages (${Object.keys(LANDING_PAGES).join(', ')}) have their H1, ${MIN_LANDING_WORDS}+ words, Call and Request pricing links, breadcrumb and CollectionPage (or Service) data, a sitemap entry and a plain link from /`,
    check: () => {
      const home = pageAt('/')
      const homeLinks = home ? tagsNamed(home.html, 'a').map(tag => pathOf(attr(tag, 'href'))) : []
      const listed = sitemapEntries().map(entry => new URL(entry.loc, SITE).pathname)
      return Object.entries(LANDING_PAGES).flatMap(([route, h1]) => {
        const page = pageAt(route)
        if (!page) return [`${route}: no page in out/`]
        const problems = []
        const h1s = headings(page.html)
        if (h1s.length !== 1 || h1s[0] !== h1) problems.push(`${page.name}: H1 is ${JSON.stringify(h1s)}, want "${h1}"`)
        const words = bodyText(page.html).split(' ').filter(Boolean).length
        if (words < MIN_LANDING_WORDS) problems.push(`${page.name}: ${words} words, want ${MIN_LANDING_WORDS} or more`)
        const links = tagsNamed(page.html, 'a').map(tag => attr(tag, 'href'))
        if (!links.includes('tel:+18018999406')) problems.push(`${page.name}: no tel: link`)
        if (!links.includes('#contact')) problems.push(`${page.name}: no Request pricing link to #contact`)
        if (!/id="contact"/.test(page.html)) problems.push(`${page.name}: no contact form (id="contact") for Request pricing`)
        const data = structuredData(page.html)
        if (!data.some(item => item['@type'] === 'BreadcrumbList')) problems.push(`${page.name}: no BreadcrumbList`)
        // The delivery page is about a service, so it carries Service data instead
        const collection = data.find(item => item['@type'] === 'CollectionPage' || item['@type'] === 'Service')
        if (!collection) problems.push(`${page.name}: no CollectionPage or Service`)
        else if (collection.url !== SITE + route) problems.push(`${page.name}: ${collection['@type']} url is ${collection.url}`)
        if (!listed.includes(route)) problems.push(`sitemap.xml lacks ${route}`)
        if (home && !homeLinks.includes(route)) problems.push(`out/index.html has no plain link to ${route}`)
        return problems
      })
    },
  },
  {
    task: 'pages',
    title: `The draft pages (${DRAFT_PAGES.join(', ')}) say noindex in every robots tag, are not in the sitemap, and no other page links to them`,
    check: () => {
      const listed = sitemapEntries().map(entry => new URL(entry.loc, SITE).pathname.replace(/\/+$/, '') || '/')
      return DRAFT_PAGES.flatMap(route => {
        const page = pageAt(route)
        if (!page) return [`${route}: no page in out/ (live or deleted? then take it off DRAFT_PAGES)`]
        const problems = []
        const said = robotsTags(page.html)
        if (!said.length || said.some(content => !/noindex/i.test(content))) {
          problems.push(`${page.name}: robots meta is "${robots(page.html) || 'missing'}", want noindex`)
        }
        if (listed.includes(route)) problems.push(`sitemap.xml lists ${route}, a draft`)
        for (const other of appPages()) {
          if (other.route === route) continue
          const linked = tagsNamed(other.html, 'a').some(tag => (pathOf(attr(tag, 'href')).replace(/\/+$/, '') || '/') === route)
          if (linked) problems.push(`${other.name} links to ${route}, a draft`)
        }
        return problems
      })
    },
  },
  {
    task: 'pages',
    title: `Each hub, and ${LANDING_HUBS.join(', ')}, shows real products (${MIN_HUB_CARDS}+ cards from at least two categories); the used page shows none of the catalog's new products`,
    check: () => {
      const problems = []
      for (const route of [...hubPagesInCode().map(hub => `/products/${hub}`), ...LANDING_HUBS]) {
        const page = pageAt(route)
        if (!page) {
          problems.push(`${route}: no page in out/`)
          continue
        }
        const cards = (page.html.match(/<article\b/g) || []).length
        const sections = new Set(productFiles().filter(file => file.products.some(product => product.slug && page.html.includes(`id="${product.slug}"`))).map(file => file.category))
        if (cards < MIN_HUB_CARDS) problems.push(`${page.name}: ${cards} product cards, want ${MIN_HUB_CARDS} or more`)
        if (sections.size < 2) problems.push(`${page.name}: products from ${sections.size} categories, want 2 or more`)
      }
      const used = pageAt('/used-office-furniture')
      if (used && /<article\b/.test(used.html)) problems.push(`${used.name}: shows product cards, but the catalog's products are new`)
      return problems
    },
  },
]

// Every file git would commit: tracked files plus new ones that aren't ignored, so
// node_modules, .next, out and the private notes in .git/info/exclude stay out.
function sourceFiles() {
  try {
    const listed = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    return [...new Set(listed.split('\0'))]
      .filter(Boolean)
      .map(path => join(ROOT, path))
      .filter(file => statSync(file, { throwIfNoEntry: false })?.isFile())
  } catch {
    // No git here (a copied folder, say): scan the folder instead.
    return walk(ROOT, ['node_modules', '.git', '.next', 'out'])
  }
}

// Every file under a folder, skipping folders with the given names.
function walk(dir, skip = [], files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!skip.includes(entry.name)) walk(path, skip, files)
    } else if (entry.isFile()) {
      files.push(path)
    }
  }
  return files
}

// Every page the static export wrote, with its route.
let pages
function exportedPages() {
  pages ??= walk(OUT, ['_next']).filter(file => file.endsWith('.html')).map(file => {
    const path = relative(OUT, file).split(sep).join('/')
    const route = '/' + path.replace(/\.html$/, '').replace(/(^|\/)index$/, '')
    return {
      route,
      file,
      name: `out/${path}`,
      html: readFileSync(file, 'utf8'),
      private: PRIVATE_ROUTES.some(prefix => route === prefix || route.startsWith(prefix + '/')),
      // Copied as-is from public/ (like test-flipbook.html), so not a page of the app.
      copied: existsSync(join(ROOT, 'public', path)),
    }
  })
  return pages
}

// The app's public pages, 404 included.
function appPages() {
  return exportedPages().filter(page => !page.private && !page.copied)
}

function pageAt(route) {
  return exportedPages().find(page => page.route === route && !page.copied)
}

// Everything a visitor's browser can load from the public pages: their HTML and RSC
// payloads (.txt), the JSON copied from public/, and every script except the chunks
// that only the editors load.
let publicCache
function publicFiles() {
  if (!publicCache) {
    const chunksOf = list => new Set(list.flatMap(page => page.html.match(/static\/chunks\/[^"'\\\s]+?\.js/g) || []))
    const editorPages = exportedPages().filter(page => page.private)
    const publicChunks = chunksOf(exportedPages().filter(page => !page.private))
    const skip = new Set([
      ...editorPages.flatMap(page => [page.file, page.file.replace(/\.html$/, '.txt')]),
      ...[...chunksOf(editorPages)]
        .filter(chunk => !publicChunks.has(chunk))
        .map(chunk => join(OUT, '_next', decodeURI(chunk))),
    ])
    publicCache = walk(OUT).filter(file => /\.(html|txt|json|js)$/.test(file) && !skip.has(file))
  }
  return publicCache
}

// Where a pattern (with the g flag) matches in a file, as one line: path, first line, what matched.
// Reads bytes as latin1, which is fast even for photos and the catalog PDF; every pattern
// here is plain ASCII, so it matches exactly as it would in UTF-8.
function find(file, pattern) {
  const bytes = readFileSync(file)
  const text = bytes.toString('latin1')
  const found = text.match(pattern)
  if (!found) return []
  const binary = bytes.subarray(0, 8000).includes(0)
  const line = binary ? '' : `:${text.slice(0, text.search(pattern)).split('\n').length}`
  const matched = [...new Set(found)].map(match => `"${match}"`).join(', ')
  return [`${display(file)}${line}  ${matched}${found.length > 1 ? ` (${found.length} matches)` : ''}`]
}

function display(file) {
  return relative(ROOT, file).split(sep).join('/')
}

// The text a person, or a crawler that skips JavaScript, sees in a piece of HTML.
function textOf(html) {
  return decode(html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function bodyText(html) {
  return textOf(html.replace(/^[\s\S]*?<body\b[^>]*>/i, ''))
}

function headings(html) {
  return (html.match(/<h1\b[^>]*>[\s\S]*?<\/h1\s*>/gi) || []).map(textOf)
}

function decode(text) {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function tagsNamed(html, name) {
  return html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || []
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))
  return match ? decode(match[1] ?? match[2] ?? match[3]) : ''
}

// What the robots (and googlebot) meta tags say, e.g. "index, follow".
function robots(html) {
  return [...new Set(robotsTags(html))].join(' / ')
}

// Each robots (or googlebot) meta tag's content, one per tag
function robotsTags(html) {
  return tagsNamed(html, 'meta')
    .filter(tag => /^(robots|googlebot)$/i.test(attr(tag, 'name')))
    .map(tag => attr(tag, 'content'))
}

function sitemapEntries() {
  const xml = readFileSync(join(OUT, 'sitemap.xml'), 'utf8')
  return (xml.match(/<url>[\s\S]*?<\/url>/g) || []).map(entry => ({
    loc: (entry.match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1] || '',
    lastmod: (entry.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/) || [])[1] || '',
  }))
}

// The products of each category file in out/ (copied from public/products-<category>.json),
// under whatever key the editor wrote them.
let productCache
function productFiles() {
  productCache ??= readdirSync(OUT)
    .filter(name => /^products-[a-z-]+\.json$/.test(name))
    .map(name => {
      const data = JSON.parse(readFileSync(join(OUT, name), 'utf8'))
      return {
        name: `out/${name}`,
        category: name.slice('products-'.length, -'.json'.length),
        products: Object.values(data.products || {}).flat(),
      }
    })
  return productCache
}

// The categories lib/catalog.ts gives a page (CATEGORY_PAGES).
function categoryPagesInCode() {
  const source = readFileSync(join(ROOT, CATALOG_CODE), 'utf8')
  const list = source.match(/export const CATEGORY_PAGES = \[([\s\S]*?)\]/)
  return list ? [...list[1].matchAll(/'([a-z-]+)'/g)].map(match => match[1]) : []
}

// The hubs under /products, which hold several categories (HUB_PAGES in lib/catalog.ts)
function hubPagesInCode() {
  const source = readFileSync(join(ROOT, CATALOG_CODE), 'utf8')
  const list = source.match(/export const HUB_PAGES = \[([\s\S]*?)\]/)
  return list ? [...list[1].matchAll(/'([a-z-]+)'/g)].map(match => match[1]) : []
}

// The category pages the export wrote: out/products/<category>.html, hubs aside.
function categoryPages() {
  return appPages()
    .filter(page => /^\/products\/[a-z-]+$/.test(page.route))
    .map(page => ({ ...page, category: page.route.slice('/products/'.length) }))
    .filter(page => !hubPagesInCode().includes(page.category))
}

// The JSON-LD blocks in a page, parsed.
function structuredData(html) {
  return (html.match(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g) || []).flatMap(block => {
    try {
      return [JSON.parse(block.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, ''))]
    } catch {
      return [{ '@type': 'unreadable JSON-LD' }]
    }
  })
}

// The path a link points at, on the site ("" for one that isn't a URL)
function pathOf(href) {
  try {
    return new URL(href, SITE).pathname
  } catch {
    return ''
  }
}

// https://foxbuiltstore.com and https://foxbuiltstore.com/ name the same page.
function normalUrl(url) {
  const parsed = new URL(url, SITE)
  return parsed.origin + parsed.pathname.replace(/\/+$/, '') + parsed.search
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Run the rules.

const USAGE = 'usage: node scripts/check-build.mjs [--task <n|catalog|pages>[,...]] [--verbose]'
const args = process.argv.slice(2)
const verbose = args.includes('--verbose')
const taskAt = args.indexOf('--task')
const taskList = taskAt === -1 ? null : args[taskAt + 1] || ''
const unknown = args.filter((arg, i) => arg !== '--verbose' && (taskAt === -1 || (i !== taskAt && i !== taskAt + 1)))
if (unknown.length || (taskList !== null && !/^(\d+|catalog|pages)(,(\d+|catalog|pages))*$/.test(taskList))) {
  console.error(USAGE)
  process.exit(2)
}
const tasks = taskList ? taskList.split(',').map(task => (/^\d+$/.test(task) ? Number(task) : task)) : null

const selected = rules.filter(rule => !tasks || tasks.includes(rule.task))
if (!selected.length) {
  console.error(`No rules for task ${tasks.join(', ')}. Rules exist for tasks ${[...new Set(rules.map(rule => rule.task))].join(', ')}.`)
  process.exit(2)
}
if (!existsSync(join(OUT, 'index.html'))) {
  console.error('No out/index.html: run `bun run build` first.')
  process.exit(1)
}

const builtAt = statSync(join(OUT, 'index.html')).mtime.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
console.log(`check-build: ${selected.length} rules, on out/ built ${builtAt}\n`)

const failed = []
for (const rule of selected) {
  let problems
  try {
    problems = rule.check()
  } catch (error) {
    problems = [`could not check: ${error.message}`]
  }
  const label = { catalog: 'Catalog', pages: 'Pages' }[rule.task] || `Task ${rule.task}`
  console.log(`${problems.length ? 'FAIL' : 'PASS'}  ${label}  ${rule.title}`)
  if (!problems.length) continue
  failed.push(rule)
  const shown = verbose ? problems : problems.slice(0, MAX_SHOWN)
  for (const problem of shown) console.log(`        ${problem}`)
  if (shown.length < problems.length) console.log(`        ... and ${problems.length - shown.length} more (--verbose lists them all)`)
}

console.log(`\n${selected.length - failed.length} of ${selected.length} rules pass.`)
if (failed.length) {
  const failedTasks = [...new Set(failed.map(rule => rule.task))]
  const milestone = failedTasks.filter(task => typeof task === 'number')
  const parts = []
  if (milestone.length) parts.push(`Milestone 1 ${milestone.length > 1 ? 'tasks' : 'task'} ${milestone.join(', ')}`)
  if (failedTasks.includes('catalog')) parts.push("the catalog's products (--task catalog)")
  if (failedTasks.includes('pages')) parts.push('the landing pages and the homepage (--task pages)')
  console.log(`Failing rules belong to ${parts.join(' and ')}. One task's rules: node scripts/check-build.mjs --task <n>`)
  process.exit(1)
}

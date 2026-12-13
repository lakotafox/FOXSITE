#!/usr/bin/env node
// Checks a deployed copy of foxbuiltstore.com from the outside:
//
//   node scripts/check-live.mjs https://foxbuiltstore.com
//   node scripts/check-live.mjs https://deploy-preview-12--<site>.netlify.app --preview
//
// It reads <origin>/sitemap.xml and fetches every page in it from <origin> (the sitemap
// holds production URLs, so their host is swapped for <origin>). Every page must answer
// 200 with one canonical, its production URL.
// - Production: no page says noindex, in its X-Robots-Tag header or its robots meta.
// - Preview: Netlify adds "X-Robots-Tag: noindex" to every non-production deploy, and each
//   page's own robots meta must say "index", so the page is indexable once it goes live.
// - A category page (/products/<category>) must show product cards in its HTML, and its
//   first catalog photo must load as an image. So must a hub (/products/office-chairs).
// - The landing pages are in the sitemap, and each shows its H1, a tel: link and a Request
//   pricing link in its HTML; / shows its own H1 and the number in its header.
// - The draft pages (DRAFT_PAGES) are not in the sitemap, / doesn't link to them, and where
//   one is deployed, every robots tag on it says noindex (in both modes).
// - The dealer catalog's PDF and page images (they print list prices) answer with
//   "X-Robots-Tag: noindex", and catalog photos are cached for a week (config/netlify.toml).
// Both modes check that /foxbot answers 301 to /; production also checks the old domain.
// Plain Node 18 (its built-in fetch), no dependencies.

const SITE = 'https://foxbuiltstore.com'

// The old domain from the business-card QR codes; config/netlify.toml sends it home.
const OLD_DOMAIN_URLS = [
  'https://foxbuiltofficefurniture.com/',
  'https://www.foxbuiltofficefurniture.com/',
  'https://foxbuiltofficefurniture.com/an-old-page',
]

// Files from the dealer catalog, which prints list prices: kept out of search results
const PRICED_FILES = ['/Catalog.pdf', '/catalog-pages/page-006.jpg']
// A catalog photo, and the Cache-Control config/netlify.toml gives the photos
const CATALOG_PHOTO = '/images/catalog/classic-laminate-executive-bowfront-desk-with-credenza-claud1000r-640.webp'
const PHOTO_CACHE = /max-age=604800\b/

// The landing pages, with the H1 each must show in its HTML (scripts/check-build.mjs has
// the same list)
const LANDING_PAGES = {
  '/used-office-furniture': 'Used office furniture in Utah County',
  '/products/office-chairs': 'Office chairs',
  '/products/office-desks': 'Office desks',
  '/products/cubicle-workstations': 'Office cubicles and workstations',
  '/office-furniture-installation': 'Office furniture delivery and installation from Ogden to Salem',
  '/home-office-furniture': 'Home office furniture in Utah County',
  '/office-furniture-salt-lake-city': 'Office furniture in Salt Lake City',
}
const HOME_H1 = 'Office Furniture · Pleasant Grove, UT'
// The draft pages, kept from Google and visitors until Kyle OKs them (scripts/check-build.mjs
// has the same list and says how one goes live)
const DRAFT_PAGES = ['/kyle-fox']

const USAGE = 'usage: node scripts/check-live.mjs <origin> [--preview]'
const args = process.argv.slice(2)
const preview = args.includes('--preview')
const rest = args.filter(arg => arg !== '--preview')
if (rest.length !== 1 || !/^https?:\/\/[^/]/.test(rest[0])) {
  console.error(USAGE)
  process.exit(2)
}
const origin = new URL(rest[0]).origin

async function checkPage(loc) {
  const url = new URL(loc)
  const response = await get(origin + url.pathname + url.search)
  if (response.status !== 200) return [`answers ${describe(response)}, want 200`]
  const html = await response.text()
  const problems = []

  const canonicals = tagsNamed(html, 'link')
    .filter(tag => attr(tag, 'rel').toLowerCase() === 'canonical')
    .map(tag => attr(tag, 'href'))
  if (canonicals.length !== 1) {
    problems.push(`${canonicals.length} canonicals, want one: ${loc}`)
  } else if (normalUrl(canonicals[0]) !== normalUrl(loc)) {
    problems.push(`canonical is ${canonicals[0]}, want ${loc}`)
  }

  if (/^\/products\/[a-z-]+\/?$/.test(url.pathname)) problems.push(...await checkCategory(html))
  const path = url.pathname.replace(/\/+$/, '') || '/'
  if (LANDING_PAGES[path]) problems.push(...checkLanding(html, LANDING_PAGES[path]))
  if (path === '/') problems.push(...checkHome(html))

  const header = response.headers.get('x-robots-tag') || ''
  const meta = robots(html)
  if (preview) {
    if (!/noindex/i.test(header)) problems.push(`no "X-Robots-Tag: noindex" header: is ${origin} really a preview?`)
    if (!/\bindex\b/i.test(meta) || /noindex/i.test(meta)) problems.push(`robots meta is "${meta || 'missing'}", want "index"`)
  } else {
    if (/noindex/i.test(header)) problems.push(`X-Robots-Tag header is "${header}"`)
    if (/noindex/i.test(meta)) problems.push(`robots meta is "${meta}"`)
  }
  return problems
}

// A category page: its product cards are in the HTML, and its first photo loads.
async function checkCategory(html) {
  const cards = (html.match(/<article\b/g) || []).length
  if (!cards) return ['no product cards in the HTML']
  const photo = tagsNamed(html, 'img').map(tag => attr(tag, 'src')).find(src => src.startsWith('/images/catalog/'))
  if (!photo) return [`${cards} product cards, but no catalog photo`]
  const response = await get(origin + photo)
  const type = response.headers.get('content-type') || ''
  if (response.status !== 200 || !type.startsWith('image/')) return [`${photo} answers ${describe(response)} ${type}, want 200 and an image`]
  return []
}

// A landing page: its H1, and Call and Request pricing as plain links
function checkLanding(html, h1) {
  const problems = []
  if (!h1sOf(html).includes(h1)) problems.push(`no H1 "${h1}" (H1: ${JSON.stringify(h1sOf(html))})`)
  const links = tagsNamed(html, 'a').map(tag => attr(tag, 'href'))
  if (!links.includes('tel:+18018999406')) problems.push('no tel: link')
  if (!links.includes('#contact')) problems.push('no Request pricing link to #contact')
  return problems
}

// The homepage: says what and where in its H1, and shows the number in its header
function checkHome(html) {
  const problems = []
  if (!h1sOf(html).some(h1 => h1.includes(HOME_H1))) problems.push(`no H1 "${HOME_H1}" (H1: ${JSON.stringify(h1sOf(html))})`)
  const header = (html.match(/<header\b[\s\S]*?<\/header>/) || [''])[0]
  if (!/href="tel:\+18018999406"[^>]*>\s*\(801\) 899-9406\s*</.test(header)) problems.push('no "(801) 899-9406" as text in the header')
  return problems
}

function h1sOf(html) {
  return (html.match(/<h1\b[^>]*>[\s\S]*?<\/h1\s*>/gi) || [])
    .map(tag => tag.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim())
}

async function checkRedirect(from, to) {
  const response = await get(from)
  const location = response.headers.get('location')
  if (response.status === 301 && location && new URL(location, from).href === to) return []
  return [`answers ${describe(response)}, want 301 to ${to}`]
}

function get(url) {
  return fetch(url, {
    redirect: 'manual',
    headers: { 'user-agent': 'foxbuilt-check-live' },
    signal: AbortSignal.timeout(20000),
  })
}

function describe(response) {
  const location = response.headers.get('location')
  return `${response.status}${location ? ` to ${location}` : ''}`
}

function tagsNamed(html, name) {
  return html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || []
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))
  return match ? (match[1] ?? match[2] ?? match[3]).replace(/&amp;/g, '&') : ''
}

// What the robots (and googlebot) meta tags say, e.g. "index, follow".
function robots(html) {
  const said = tagsNamed(html, 'meta')
    .filter(tag => /^(robots|googlebot)$/i.test(attr(tag, 'name')))
    .map(tag => attr(tag, 'content'))
  return [...new Set(said)].join(' / ')
}

// The path a link points at on the site, without a trailing slash ("" for one that isn't a URL)
function pathOf(href) {
  try {
    return new URL(href, SITE).pathname.replace(/\/+$/, '') || '/'
  } catch {
    return ''
  }
}

// https://foxbuiltstore.com and https://foxbuiltstore.com/ name the same page.
function normalUrl(url) {
  const parsed = new URL(url, SITE)
  return parsed.origin + parsed.pathname.replace(/\/+$/, '') + parsed.search
}

// Run the checks.

let checked = 0
let failed = 0
async function check(label, run) {
  let problems
  try {
    problems = await run()
  } catch (error) {
    problems = [`could not check: ${error.cause?.message || error.message}`]
  }
  checked++
  if (problems.length) failed++
  console.log(`${problems.length ? 'FAIL' : 'PASS'}  ${label}`)
  for (const problem of problems) console.log(`        ${problem}`)
}

console.log(`check-live: ${origin}, ${preview ? 'preview' : 'production'}`)
console.log(`Each sitemap page: 200, one canonical (its production URL), ${preview
  ? 'Netlify\'s noindex header, robots meta "index"'
  : 'no noindex in the header or the robots meta'}.\n`)

let locs = []
await check(`${origin}/sitemap.xml lists the pages`, async () => {
  const response = await get(`${origin}/sitemap.xml`)
  if (response.status !== 200) return [`answers ${describe(response)}, want 200`]
  locs = ((await response.text()).match(/<loc>\s*[^<\s]+\s*<\/loc>/g) || [])
    .map(entry => new URL(entry.replace(/<\/?loc>/g, '').trim(), SITE).href)
  if (!locs.length) return ['no <loc> entries']
  const paths = locs.map(loc => new URL(loc).pathname)
  return [
    ...Object.keys(LANDING_PAGES).filter(path => !paths.includes(path)).map(path => `lacks ${path}`),
    ...DRAFT_PAGES.filter(path => paths.some(listed => (listed.replace(/\/+$/, '') || '/') === path)).map(path => `lists ${path}, a draft`),
  ]
})
for (const loc of locs) {
  await check(new URL(loc).pathname, () => checkPage(loc))
}
await check(`The draft pages (${DRAFT_PAGES.join(', ')}) say noindex where deployed, and / doesn't link to them`, async () => {
  const problems = []
  for (const path of DRAFT_PAGES) {
    const response = await get(origin + path)
    if (response.status === 404) continue // not deployed here: nothing to keep out of search
    if (response.status !== 200) {
      problems.push(`${path}: answers ${describe(response)}, want 200 or 404`)
      continue
    }
    const html = await response.text()
    const said = tagsNamed(html, 'meta')
      .filter(tag => /^(robots|googlebot)$/i.test(attr(tag, 'name')))
      .map(tag => attr(tag, 'content'))
    if (!said.length || said.some(content => !/noindex/i.test(content))) problems.push(`${path}: robots meta is "${robots(html) || 'missing'}", want noindex`)
  }
  const home = await get(`${origin}/`)
  if (home.status === 200) {
    const links = tagsNamed(await home.text(), 'a').map(tag => attr(tag, 'href'))
    for (const path of DRAFT_PAGES) {
      if (links.some(href => pathOf(href) === path)) problems.push(`/ links to ${path}, a draft`)
    }
  }
  return problems
})
await check('/foxbot answers 301 to /', () => checkRedirect(`${origin}/foxbot`, `${origin}/`))
await check(`${PRICED_FILES.join(' and ')} (list prices) answer with X-Robots-Tag: noindex`, async () => {
  const problems = []
  for (const path of PRICED_FILES) {
    const response = await fetch(origin + path, { method: 'HEAD', headers: { 'user-agent': 'foxbuilt-check-live' }, signal: AbortSignal.timeout(20000) })
    if (response.status === 404) continue // taken down: nothing to keep out of search
    const header = response.headers.get('x-robots-tag') || ''
    if (!/noindex/i.test(header)) problems.push(`${path}: answers ${response.status} with X-Robots-Tag "${header}"`)
  }
  return problems
})
await check(`Catalog photos are cached for a week (${CATALOG_PHOTO})`, async () => {
  const response = await get(origin + CATALOG_PHOTO)
  const cache = response.headers.get('cache-control') || ''
  return response.status === 200 && PHOTO_CACHE.test(cache) ? [] : [`answers ${describe(response)} with Cache-Control "${cache}"`]
})
if (!preview) {
  for (const url of OLD_DOMAIN_URLS) {
    await check(`${url} answers 301 to ${SITE}/`, () => checkRedirect(url, `${SITE}/`))
  }
}

console.log(`\n${checked - failed} of ${checked} checks pass.`)
if (failed) process.exit(1)

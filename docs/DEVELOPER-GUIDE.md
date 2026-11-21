# FoxBuilt Website - Developer Guide

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [File Structure](#file-structure)
4. [Key Components](#key-components)
5. [Editor System](#editor-system)
6. [Image Management](#image-management)
7. [GitHub Integration](#github-integration)
8. [Deployment](#deployment)
9. [Analytics (GA4)](#analytics-ga4)

## Project Overview

### Tech Stack
- **Framework**: Next.js 15.2.4 with App Router
- **Styling**: Tailwind CSS + shadcn/ui components
- **Language**: TypeScript
- **Image Storage**: GitHub Repository
- **Deployment**: Netlify
- **Email**: EmailJS

### Key Features
- Content Management System (CMS) for non-technical users
- Real-time image cropping and positioning
- GitHub-based content publishing
- Three product categories with 27 total products
- Interactive games section (Snake, Pong, Galaga)

## Architecture

### Page Structure
```
/ (Main page)
├── /carrie (Main editor - password protected)
├── /products (Products display page)
├── /products-editor (Products editor)
├── /games (Games selection + 3 games)
└── /pages/about-us (Static about page)
```

### Component Architecture
- **Shared components** in `/components/sections/`
- **Editor-specific components** in `/components/carrie/` and `/components/products-editor/`
- **UI primitives** in `/components/ui/` (shadcn/ui)
- **Utility functions** in `/lib/utils/`

## File Structure

```
foxbuilt-websiteFOX/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Main landing page
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Global styles
│   ├── carrie/                   # Main editor
│   │   ├── page.tsx              # Password-protected editor
│   │   └── layout.tsx
│   ├── products/                 
│   │   └── page.tsx              # Products display (851 lines)
│   ├── products-editor/
│   │   └── page.tsx              # Products editor (699 lines)
│   └── games/
│       ├── page.tsx              # Game selection (219 lines)
│       ├── snake/SnakeGame.tsx   # Snake game (206 lines)
│       ├── pong/PongGame.tsx     # Pong game (216 lines)
│       └── galaga/GalagaGame.tsx # Galaga game (351 lines)
│
├── components/
│   ├── sections/                 # Shared page sections
│   │   ├── Header.tsx
│   │   ├── HeroSection.tsx
│   │   ├── GallerySection.tsx
│   │   ├── FeaturedProducts.tsx
│   │   ├── AboutSection.tsx
│   │   ├── ContactSection.tsx
│   │   └── Footer.tsx
│   ├── carrie/                   # Main editor components
│   │   ├── auth/PasswordScreen.tsx
│   │   ├── sections/             # Editor-specific sections
│   │   ├── hooks/useCropControls.ts
│   │   └── services/             # GitHub & image services
│   ├── products-editor/          # Products editor components
│   │   ├── ui/
│   │   │   ├── ProductCard.tsx   # Reusable product card (183 lines)
│   │   │   ├── EditableField.tsx # Reusable edit field
│   │   │   └── CategoryButtons.tsx
│   │   └── constants/default-products.ts
│   └── ui/                       # shadcn/ui components
│
├── lib/
│   └── utils/
│       ├── imageTransform.ts     # Image crop calculations
│       └── categoryColors.ts     # Category color mapping
│
└── public/
    ├── images/                   # Product & gallery images
    ├── icons/                    # UI icons
    └── sounds/                   # Game sound effects
```

## Key Components

### Main Page (`app/page.tsx`)
- **Lines**: 310
- **Sections**: Header, Hero, Gallery, Featured Products, About, Contact
- **Features**: Auto-rotating gallery, EmailJS contact form

### Carrie Editor (`app/carrie/page.tsx`)
- **Lines**: 445
- **Purpose**: Main content editor for Kyle
- **Features**: 
  - Password protection ("foxbuilt@editor99")
  - Gallery image management
  - Featured products editing
  - Live preview
  - GitHub publishing

### Products Editor (`app/products-editor/page.tsx`)
- **Lines**: 699 (reduced from 1,359)
- **Features**:
  - Edit 27 products across 3 categories
  - Image upload with crop controls
  - Uses reusable ProductCard component
  - Auto-save to localStorage

### ProductCard Component (`components/products-editor/ui/ProductCard.tsx`)
- **Lines**: 183
- **Reusable**: Handles all product editing logic
- **Features**: Image upload, crop controls, inline editing

### Games System
- **Selection Screen**: Classic easter egg with "CLICK ME!" button
- **Games**: Snake, Pong, Galaga extracted to separate files
- **Audio**: Windows error sounds, shutdown sounds

## Editor System

### Authentication
- Simple password protection: "foxbuilt@editor99"
- No user accounts or sessions
- Password stored in component state

### Content Storage
1. **Local Storage**: Draft changes saved locally
2. **GitHub**: Published content saved to `public/content.json` and `products.json`
3. **Images**: Uploaded to GitHub `public/images/`

### Image Cropping
- Custom zoom/pan controls using arrow keys and scroll
- Settings saved per image
- Visual lock/unlock indicators

## Image Management

### Upload Flow
1. User selects image → converted to base64
2. Uploaded to GitHub via API
3. Temporary preview shown until deployment
4. Crop settings saved separately

### Limits
- GitHub repo limit: 5GB recommended
- Individual file: 100MB max
- API rate: 5,000 requests/hour
- Netlify bandwidth: 100GB/month (free tier)

## GitHub Integration

### Configuration
```typescript
// components/carrie/constants/editor-constants.ts
export const GITHUB_CONFIG = {
  OWNER: 'lakotafox',
  REPO: 'FOXSITE',
  TOKEN: process.env.NEXT_PUBLIC_GITHUB_TOKEN
}
```

### Publishing Process
1. Content saved to `content.json` or `products.json`
2. Images uploaded to `public/images/`
3. Git commit created via GitHub API
4. Netlify auto-deploys on commit

## Deployment

### Build Command
```bash
npm run build
```

### Environment Variables
```
NEXT_PUBLIC_GITHUB_TOKEN=github_pat_xxx
```

### Netlify Configuration
- Auto-deploy from GitHub main branch
- Build command: `npm run build`
- Publish directory: `out`
- `netlify.toml` is a link to `config/netlify.toml`; edit that file.

### Catalog products and their pages
- Each category with products has its own page, `/products/<category>`, built from
  `public/products-<category>.json` with every product in the first HTML.
- Photos (`public/images/catalog`) are cached by browsers for a week (`config/netlify.toml`).
  A re-cropped photo keeps its file name, so someone who saw the old crop can keep seeing it
  for up to a week; to show a new crop at once, give it a new file name and update the
  product's `image` and `imageSmall`.
- The first two photos on a category page load at once with `fetchpriority="high"`; every
  other photo is lazy. Cards never show a photo larger than its own pixels.
- The pages describe their products to search engines as plain `ListItem` entries (name, the
  card's URL, photo), not `Product` items: Google wants a Product to carry an offer (a
  price), a review or a rating, and Kyle publishes none of them. Don't add offers, prices or
  ratings to quiet a Search Console warning.
- `/products` opens on a photo tile per group (`components/products/CategoryTiles.tsx`, built on
  the server and passed into the client page, `ProductsPageClient.tsx`). Each tile's photo is
  a product picked by slug in `GROUPS`; if that product leaves its file, the category's first
  photo stands in.
- No product counts anywhere on `/products`, the category pages (intro, pills, title, meta
  description) or `/catalog`: Kyle wants people to browse, not read numbers.
- `/products` has no product grid. Old `/products?category=<id>` links go to `/products/<id>`:
  a 301 per category in `config/netlify.toml` (keep it in step with `CATEGORY_PAGES`; a test
  checks) and `location.replace` in `ProductsPageClient.tsx`. Unknown ids stay on `/products`.
- A category page's cards stay server HTML. `ProductGrid` adds, in the browser only, the old
  cards' MagicBento glow (`bento-effects.ts`, loaded on wide screens with a mouse and no
  reduced motion) and `PhotoViewer`, which opens from a card's photo. The photo is a plain
  link to the image, so it works without JavaScript; the viewer reads the products from the
  cards, so keep the card's `h2` title and its `Model #` row.
- The dealer catalog (`public/Catalog.pdf`, the flipbook and `public/catalog-pages/*.jpg`)
  prints list prices. No page links to the PDF (`scripts/check-build.mjs` fails one that
  does), and the PDF and page images are sent with `X-Robots-Tag: noindex`. Whether they stay
  on the site is Kyle's call. The /catalog flipbook loads only when a visitor opens it.

## Analytics (GA4)

`app/google-analytics.tsx` loads GA4 (the measurement ID is in `app/layout.tsx`), and the
site sends its own events through `lib/track.ts`. No event carries anything a visitor types.

| Event | When | Parameters |
| --- | --- | --- |
| `contact` | A tap on any phone link | `location` (header, hero, catalog, about, footer, no_products, category, catalog_page, product, error_page, coming_soon, showroom), plus the old `event_category` `phone` and `event_label` `<location>_phone_click` |
| `form_start_custom` | The first click or tab into a form's boxes, once per form until the page reloads | `form_name` |
| `generate_lead` | A form was sent | `form_name` (Homepage quote form, Contact form, Pricing request, Product form), plus the old `event_category`, `event_label` and `value` |
| `form_error` | A form wasn't sent | `form_name`, `error_type` (invalid_contact or send_failed) |
| `pricing_request` | A tap on a product card's "Request pricing", which fills in the contact form below it (sent, it is `generate_lead` with `form_name` Pricing request) | `item_id` (the model number, or the product's slug when it has none), `item_category` (the category's id) |

### One-time setup in GA4, before the first deploy that sends these
1. **Admin > Data collection and modification > Data filters**: open the Internal Traffic
   filter (parameter `traffic_type`, value `internal`) and set it to **Active**. GA4 starts it
   in Testing, which only labels our own visits; they stay in the reports until it is Active.
   See https://support.google.com/analytics/answer/10104470.
2. **Admin > Data display > Custom definitions**: create event-scoped custom dimensions for
   the parameters `location`, `form_name`, `error_type`, `item_id` and `item_category`.
   Reports and Explorations can only use them once registered, and only for data from that
   day on.

### Leaving out our own visits
- On each phone, laptop and browser we use, open https://foxbuiltstore.com/?internal=1 once.
  `?internal=0` undoes it.
- The mark is kept per browser and per site address. Clearing the browser's site data removes
  it, and Safari deletes it after about 7 days without a visit, so open the link again then.
- Local runs (localhost, 127.0.0.1) and Netlify's Deploy Previews and branch deploys
  (`*.netlify.app`) always count as ours. A phone that opens a local run by the computer's
  network address does not: add `?internal=1` there too.
- Never share a link that contains `?internal=1`: whoever opens it drops out of the reports.

### Comparing with the weeks before these events
Before Milestone 1, only the header's phone button sent `contact` and only the homepage form
sent `generate_lead`. Their totals now count more places, so compare like with like: `contact`
where `location` is header, and `generate_lead` where `form_name` is Homepage quote form (or on
page path `/`, which needs no custom dimension).

## Common Tasks

### Adding a New Product Category
1. Update `defaultProductsPageItems` in constants
2. Add category to `CategoryButtons` component
3. Update color mapping in `categoryColors.ts`

### Modifying Editor Sections
1. Main page sections in `/components/carrie/sections/`
2. Products use `/components/products-editor/ui/ProductCard.tsx`
3. All sections follow similar edit/save pattern

### Debugging Image Issues
1. Check browser console for upload errors
2. Verify GitHub token is valid
3. Check image file size (<2MB recommended)
4. Ensure proper file extension

## Performance Considerations
- Images served from GitHub raw URLs in dev
- Netlify CDN in production
- Lazy loading for gallery images
- Local storage for draft content

## Security Notes
- GitHub token exposed in client (required for direct uploads)
- No user authentication beyond password
- All content publicly accessible
- Editor routes not protected by middleware
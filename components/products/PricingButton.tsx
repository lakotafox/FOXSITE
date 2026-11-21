'use client'

import { PRICING_EVENT, productId, productLabel, type CatalogProduct, type PricingRequestDetail } from '@/lib/catalog'
import { trackPricingRequest } from '@/lib/track'

// A product card's "Request pricing": a link to the contact form on the same page
// (ContactForm, id="contact"), which fills in the product's name and model number when it
// hears PRICING_EVENT. Without JavaScript the link still takes the visitor to the form.
export default function PricingButton({
  product,
  category,
  className,
}: {
  product: Pick<CatalogProduct, 'title' | 'model' | 'parts' | 'slug' | 'id'>
  category: string
  className?: string
}) {
  return (
    <a
      href="#contact"
      className={className}
      aria-label={`Request pricing for ${product.title}`}
      onClick={() => {
        const detail: PricingRequestDetail = { product: productLabel(product) }
        window.dispatchEvent(new CustomEvent(PRICING_EVENT, { detail }))
        trackPricingRequest(productId(product), category)
      }}
    >
      Request pricing
    </a>
  )
}

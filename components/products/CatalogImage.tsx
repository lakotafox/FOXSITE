import { imageAlt, type CatalogProduct } from '@/lib/catalog'

// A catalog product's photo: a plain <img> that reserves its space (width and height), loads
// only near the screen, decodes off the main thread, and lets the browser pick the 320 px
// file on a small or slow screen. No client JavaScript, so it works in the first HTML.
export default function CatalogImage({
  product,
  sizes,
  className,
}: {
  product: CatalogProduct
  sizes: string // the width the photo takes on the page, e.g. "(min-width: 1024px) 300px, 50vw"
  className?: string
}) {
  const small = product.imageSmall
  const width = product.imageWidth
  const smallWidth = product.imageSmallWidth
  // A catalog photo smaller than 320 px wasn't enlarged, so its two files are the same:
  // then the srcset lists it once.
  const srcSet = !width
    ? undefined
    : small && smallWidth && smallWidth < width
      ? `${small} ${smallWidth}w, ${product.image} ${width}w`
      : `${product.image} ${width}w`
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export: no image optimizer
    <img
      src={product.image}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={width}
      height={product.imageHeight}
      loading="lazy"
      decoding="async"
      alt={imageAlt(product)}
      className={className}
    />
  )
}

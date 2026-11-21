import { imageAlt, type CatalogProduct } from '@/lib/catalog'

// A catalog product's photo: a plain <img> that reserves its space (width and height), loads
// only near the screen, decodes off the main thread, and lets the browser pick the 320 px
// file on a small or slow screen. No client JavaScript, so it works in the first HTML.
//
// `priority` is for the first photos on a page, the ones a visitor sees before scrolling:
// they load straight away and ahead of other files (fetchpriority="high") instead of
// waiting for the page to lay out. Every other photo stays lazy.
export default function CatalogImage({
  product,
  sizes,
  className,
  style,
  priority = false,
}: {
  product: CatalogProduct
  sizes: string // the width the photo takes on the page, e.g. "(min-width: 1024px) 300px, 50vw"
  className?: string
  style?: React.CSSProperties
  priority?: boolean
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
      loading={priority ? 'eager' : 'lazy'}
      // React (19, in Next's app router) writes fetchpriority="high" on the <img> and on the
      // <link rel="preload"> it adds to <head> for an image that isn't lazy
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      alt={imageAlt(product)}
      className={className}
      style={style}
    />
  )
}

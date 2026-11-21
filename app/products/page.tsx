import ProductsPageClient from '@/components/products/ProductsPageClient'
import CategoryTiles from '@/components/products/CategoryTiles'

// /products: a tile per group of categories, built here on the server from the product
// files (so the first HTML has every category link, photo and count), inside the page's
// browser part (header, ?category= products, contact form).
export default function ProductsPage() {
  return <ProductsPageClient categories={<CategoryTiles />} />
}

import { getProducts } from '@/actions/products'
import ProductManager from '@/components/admin/ProductManager'

export const revalidate = 0

export default async function AdminProductsPage() {
  const products = await getProducts()

  return <ProductManager initialProducts={products} />
}

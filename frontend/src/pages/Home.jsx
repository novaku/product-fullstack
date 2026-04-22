import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { productApi } from '../api/client'
import ProductGrid from '../components/product/ProductGrid'

const FEATURED_CATEGORIES = ['keyboard', 'mouse', 'headset', 'monitor']

export default function Home() {
  const { data: productsData, isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => productApi.getAll({ limit: 8, page: 1 }).then((r) => r.data),
  })

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 tracking-tight">
            Level Up Your Setup
          </h1>
          <p className="text-indigo-100 text-lg sm:text-xl max-w-2xl mx-auto mb-8">
            Premium computer peripherals from the world's top brands — delivered to your door.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-white text-indigo-700 font-semibold px-8 py-3 rounded-xl hover:bg-indigo-50 transition-colors text-base"
          >
            Shop Now
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Category quick links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-xl font-bold text-gray-900 mb-5">Browse by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/products?category=${cat}`}
              className="bg-white border border-gray-200 rounded-xl p-5 text-center hover:border-indigo-300 hover:shadow-md transition-all group"
            >
              <p className="text-sm font-semibold text-gray-800 capitalize group-hover:text-indigo-600 transition-colors">
                {cat}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900">Featured Products</h2>
          <Link to="/products" className="text-sm text-indigo-600 font-medium hover:underline">View all →</Link>
        </div>
        <ProductGrid products={productsData?.products} loading={isLoading} />
      </section>
    </div>
  )
}

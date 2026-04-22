import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { productApi } from '../api/client'
import ProductGrid from '../components/product/ProductGrid'
import ProductFilter from '../components/product/ProductFilter'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

const DEFAULT_FILTERS = { category_id: '', brand: '', min_price: '', max_price: '' }

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    category_id: searchParams.get('category_id') || '',
    brand: searchParams.get('brand') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
  })

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productApi.getCategories().then((r) => r.data),
  })

  const queryParams = {
    search,
    page,
    limit: 12,
    ...(filters.category_id && { category_id: filters.category_id }),
    ...(filters.brand && { brand: filters.brand }),
    ...(filters.min_price && { min_price: filters.min_price }),
    ...(filters.max_price && { max_price: filters.max_price }),
  }

  const { data, isLoading } = useQuery({
    queryKey: ['products', queryParams],
    queryFn: () => productApi.getAll(queryParams).then((r) => r.data),
  })

  useEffect(() => {
    const params = {}
    if (search) params.search = search
    if (filters.category_id) params.category_id = filters.category_id
    if (filters.brand) params.brand = filters.brand
    if (filters.min_price) params.min_price = filters.min_price
    if (filters.max_price) params.max_price = filters.max_price
    setSearchParams(params)
  }, [search, filters, setSearchParams])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(searchInput)
    setPage(1)
  }

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
    setPage(1)
  }

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS)
    setSearch('')
    setSearchInput('')
    setPage(1)
  }

  const totalPages = data?.pages || 1

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <Input
          placeholder="Search products, brands..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" size="md" className="shrink-0">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="hidden sm:inline">Search</span>
        </Button>
      </form>

      <div className="flex gap-6">
        <ProductFilter
          categories={catData || []}
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleReset}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600">
              {isLoading ? 'Loading...' : `${data?.total ?? 0} products found`}
            </p>
          </div>

          <ProductGrid products={data?.products} loading={isLoading} />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-sm text-gray-600">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

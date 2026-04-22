import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { productApi } from '../api/client'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import toast from 'react-hot-toast'

const formatIDR = (amount) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { isAuthenticated } = useAuth()
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productApi.getById(id).then((r) => r.data),
  })

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    try {
      setAdding(true)
      await addItem(product.id, qty)
      toast.success(`${qty} item(s) added to cart!`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add to cart')
    } finally {
      setAdding(false)
    }
  }

  if (isLoading) return (
    <div className="flex justify-center py-32"><Spinner size="lg" /></div>
  )

  if (error || !product) return (
    <div className="text-center py-32 text-gray-500">Product not found.</div>
  )

  const stockColor = product.stock > 10 ? 'green' : product.stock > 0 ? 'yellow' : 'red'
  const stockLabel = product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock'

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden">
          <img
            src={product.images?.[0] || `https://placehold.co/600x600/e5e7eb/6b7280?text=${encodeURIComponent(product.name)}`}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-indigo-600">{product.brand}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{product.name}</h1>
            {product.category && (
              <Badge color="blue" className="mt-2">{product.category.name}</Badge>
            )}
          </div>

          <p className="text-3xl font-extrabold text-gray-900">{formatIDR(product.price)}</p>

          <Badge color={stockColor}>{stockLabel}</Badge>

          {product.description && (
            <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
          )}

          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Qty:</label>
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  className="px-3 py-2 hover:bg-gray-100 text-gray-600 disabled:opacity-40"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                >−</button>
                <span className="px-4 py-2 text-sm font-medium min-w-[40px] text-center">{qty}</span>
                <button
                  className="px-3 py-2 hover:bg-gray-100 text-gray-600 disabled:opacity-40"
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  disabled={qty >= product.stock}
                >+</button>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-2">
            <Button
              size="lg"
              onClick={handleAddToCart}
              loading={adding}
              disabled={product.stock === 0}
              className="flex-1"
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

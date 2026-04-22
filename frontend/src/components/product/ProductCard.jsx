import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../ui/Button'

const formatIDR = (amount) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [adding, setAdding] = useState(false)

  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      setAdding(true)
      await addItem(product.id, 1)
      toast.success('Added to cart!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add to cart')
    } finally {
      setAdding(false)
    }
  }

  return (
    <Link to={`/products/${product.id}`} className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        <img
          src={product.images?.[0] || `https://placehold.co/400x400/e5e7eb/6b7280?text=${encodeURIComponent(product.name)}`}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-800 text-sm font-semibold px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div>
          <p className="text-xs text-indigo-600 font-medium">{product.brand}</p>
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mt-0.5">{product.name}</h3>
        </div>
        {product.category && (
          <span className="text-xs text-gray-500">{product.category.name}</span>
        )}
        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <p className="text-base font-bold text-gray-900">{formatIDR(product.price)}</p>
          <Button
            size="sm"
            onClick={handleAddToCart}
            loading={adding}
            disabled={product.stock === 0}
            className="shrink-0"
          >
            {product.stock === 0 ? 'Sold Out' : 'Add'}
          </Button>
        </div>
      </div>
    </Link>
  )
}

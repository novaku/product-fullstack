import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import toast from 'react-hot-toast'

const formatIDR = (amount) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)

export default function Cart() {
  const { cart, loading, cartTotal, updateQuantity, removeItem, clearCart } = useCart()

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>

  if (!cart?.items?.length) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <svg className="mx-auto h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.5 6h11M7 13L5.4 5M10 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" />
        </svg>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add some products to get started.</p>
        <Link to="/products">
          <Button size="lg">Browse Products</Button>
        </Link>
      </div>
    )
  }

  const handleUpdate = async (itemId, qty) => {
    try {
      await updateQuantity(itemId, qty)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update')
    }
  }

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId)
      toast.success('Item removed')
    } catch {
      toast.error('Failed to remove item')
    }
  }

  const handleClear = async () => {
    if (!window.confirm('Clear all items from cart?')) return
    try {
      await clearCart()
      toast.success('Cart cleared')
    } catch {
      toast.error('Failed to clear cart')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-4 flex gap-4">
              <img
                src={item.product?.images?.[0] || `https://placehold.co/80x80/e5e7eb/6b7280?text=${encodeURIComponent(item.product?.name || '')}`}
                alt={item.product?.name}
                className="w-20 h-20 object-cover rounded-lg shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.product_id}`} className="text-sm font-semibold text-gray-900 hover:text-indigo-600 line-clamp-2">
                  {item.product?.name}
                </Link>
                <p className="text-xs text-gray-500 mt-0.5">{item.product?.brand}</p>
                <p className="text-sm font-bold text-gray-900 mt-1">{formatIDR(item.product?.price)}</p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      className="px-2.5 py-1.5 hover:bg-gray-100 text-gray-600 disabled:opacity-40 text-sm"
                      onClick={() => handleUpdate(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >−</button>
                    <span className="px-3 py-1.5 text-sm font-medium">{item.quantity}</span>
                    <button
                      className="px-2.5 py-1.5 hover:bg-gray-100 text-gray-600 disabled:opacity-40 text-sm"
                      onClick={() => handleUpdate(item.id, item.quantity + 1)}
                      disabled={item.quantity >= (item.product?.stock || 0)}
                    >+</button>
                  </div>
                  <button onClick={() => handleRemove(item.id)} className="text-xs text-red-500 hover:text-red-700">
                    Remove
                  </button>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-gray-900">{formatIDR((item.product?.price || 0) * item.quantity)}</p>
              </div>
            </div>
          ))}
          <button onClick={handleClear} className="text-sm text-gray-400 hover:text-red-600 transition-colors">
            Clear cart
          </button>
        </div>

        {/* Summary */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 h-fit sticky top-24">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({cart.items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span>{formatIDR(cartTotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className="text-green-600">Free</span>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between font-bold text-gray-900">
            <span>Total</span>
            <span>{formatIDR(cartTotal)}</span>
          </div>
          <Link to="/checkout" className="block mt-5">
            <Button size="lg" className="w-full">Proceed to Checkout</Button>
          </Link>
          <Link to="/products" className="block mt-2">
            <Button variant="outline" size="md" className="w-full">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

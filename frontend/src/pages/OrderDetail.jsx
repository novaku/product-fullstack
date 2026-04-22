import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { orderApi } from '../api/client'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

const formatIDR = (amount) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)

const STATUS_COLORS = {
  pending: 'yellow',
  processing: 'blue',
  shipped: 'purple',
  delivered: 'green',
  cancelled: 'red',
}

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.getById(id).then((r) => r.data),
  })

  if (isLoading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>
  if (!order) return <div className="text-center py-32 text-gray-500">Order not found.</div>

  const addr = order.shipping_address || {}

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate('/orders')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Orders
      </button>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Order #{order.id}</h1>
            <p className="text-sm text-gray-500 mt-1">
              Placed on {new Date(order.created_at).toLocaleDateString('id-ID', {
                year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
              })}
            </p>
          </div>
          <Badge color={STATUS_COLORS[order.status] || 'gray'} className="capitalize shrink-0">
            {order.status}
          </Badge>
        </div>

        {/* Items */}
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Items</h2>
          <div className="space-y-4">
            {order.items?.map((item) => (
              <div key={item.id} className="flex gap-4">
                <img
                  src={item.product?.images?.[0] || `https://placehold.co/64x64/e5e7eb/6b7280?text=${encodeURIComponent(item.product?.name?.[0] || '')}`}
                  alt={item.product?.name}
                  className="w-16 h-16 object-cover rounded-lg shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product_id}`} className="text-sm font-medium text-gray-900 hover:text-indigo-600 line-clamp-2">
                    {item.product?.name}
                  </Link>
                  <p className="text-xs text-gray-500 mt-0.5">{item.product?.brand}</p>
                  <p className="text-sm text-gray-600 mt-1">×{item.quantity} × {formatIDR(item.unit_price)}</p>
                </div>
                <p className="text-sm font-bold text-gray-900 shrink-0">{formatIDR(item.subtotal)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping */}
        <div className="p-6 border-b border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 mb-2">Shipping Address</h2>
            <p className="text-sm text-gray-600">{addr.name}</p>
            <p className="text-sm text-gray-600">{addr.phone}</p>
            <p className="text-sm text-gray-600 mt-1">{addr.address}</p>
            <p className="text-sm text-gray-600">{addr.city}, {addr.province} {addr.zip_code}</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-900 mb-2">Payment</h2>
            <p className="text-sm text-gray-600">Bank Transfer</p>
          </div>
        </div>

        {/* Total */}
        <div className="p-6 flex justify-between items-center">
          <span className="font-semibold text-gray-900">Total</span>
          <span className="text-xl font-bold text-gray-900">{formatIDR(order.total_amount)}</span>
        </div>
      </div>
    </div>
  )
}

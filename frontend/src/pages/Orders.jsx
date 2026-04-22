import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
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

export default function Orders() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => orderApi.getAll().then((r) => r.data),
  })

  if (isLoading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>

  if (!orders?.length) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <svg className="mx-auto h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
        <p className="text-gray-500 mb-6">Your order history will appear here.</p>
        <Link to="/products" className="text-indigo-600 font-medium hover:underline">Start shopping →</Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <Link
            key={order.id}
            to={`/orders/${order.id}`}
            className="block bg-white border border-gray-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-sm transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">Order #{order.id}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {new Date(order.created_at).toLocaleDateString('id-ID', {
                    year: 'numeric', month: 'long', day: 'numeric',
                  })}
                </p>
                <p className="text-sm font-bold text-gray-900 mt-2">{formatIDR(order.total_amount)}</p>
              </div>
              <Badge color={STATUS_COLORS[order.status] || 'gray'} className="capitalize shrink-0">
                {order.status}
              </Badge>
            </div>
            {order.items && (
              <p className="text-xs text-gray-500 mt-3">
                {order.items.length} item(s)
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}

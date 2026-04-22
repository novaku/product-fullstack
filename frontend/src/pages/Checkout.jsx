import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { orderApi } from '../api/client'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import toast from 'react-hot-toast'

const formatIDR = (amount) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, cartTotal, fetchCart } = useCart()
  const { user } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    province: '',
    zip_code: '',
  })
  const [errors, setErrors] = useState({})

  const set = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name) e.name = 'Name is required'
    if (!form.phone) e.phone = 'Phone is required'
    if (!form.address) e.address = 'Address is required'
    if (!form.city) e.city = 'City is required'
    if (!form.province) e.province = 'Province is required'
    if (!form.zip_code) e.zip_code = 'ZIP code is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    if (!cart?.items?.length) { toast.error('Your cart is empty'); return }
    try {
      setSubmitting(true)
      const res = await orderApi.create({ shipping_address: form })
      await fetchCart()
      toast.success('Order placed successfully!')
      navigate(`/orders/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order')
    } finally {
      setSubmitting(false)
    }
  }

  if (!cart?.items?.length) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 mb-4">Your cart is empty.</p>
        <Button onClick={() => navigate('/products')}>Browse Products</Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Shipping form */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-5">Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Full Name" value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} required />
                <Input label="Phone Number" value={form.phone} onChange={(e) => set('phone', e.target.value)} error={errors.phone} required />
                <Input label="Address" value={form.address} onChange={(e) => set('address', e.target.value)} error={errors.address} required className="sm:col-span-2" />
                <Input label="City" value={form.city} onChange={(e) => set('city', e.target.value)} error={errors.city} required />
                <Input label="Province" value={form.province} onChange={(e) => set('province', e.target.value)} error={errors.province} required />
                <Input label="ZIP Code" value={form.zip_code} onChange={(e) => set('zip_code', e.target.value)} error={errors.zip_code} required />
              </div>
            </div>

            {/* Payment method (display only) */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 mt-4">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Payment Method</h2>
              <label className="flex items-center gap-3 p-3 border border-indigo-300 rounded-lg bg-indigo-50 cursor-pointer">
                <input type="radio" defaultChecked className="text-indigo-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Bank Transfer</p>
                  <p className="text-xs text-gray-500">Transfer to our bank account after ordering</p>
                </div>
              </label>
            </div>
          </div>

          {/* Order summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 h-fit sticky top-24">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Your Order</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-3 text-sm">
                  <img
                    src={item.product?.images?.[0] || `https://placehold.co/48x48/e5e7eb/6b7280?text=${encodeURIComponent(item.product?.name?.[0] || '')}`}
                    alt={item.product?.name}
                    className="w-12 h-12 object-cover rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 line-clamp-1">{item.product?.name}</p>
                    <p className="text-gray-500">×{item.quantity}</p>
                  </div>
                  <p className="font-medium text-gray-900 shrink-0">{formatIDR((item.product?.price || 0) * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 mt-4 pt-4">
              <div className="flex justify-between font-bold text-gray-900">
                <span>Total</span>
                <span>{formatIDR(cartTotal)}</span>
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full mt-5" loading={submitting}>
              Place Order
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

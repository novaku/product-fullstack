import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div className="sm:col-span-2 md:col-span-1">
            <p className="text-white font-bold text-lg mb-2">PeripheralStore</p>
            <p className="text-sm">Your one-stop shop for premium computer peripherals.</p>
          </div>
          <div>
            <p className="text-white font-semibold mb-3 text-sm">Shop</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="hover:text-white transition-colors">All Products</Link></li>
              <li><Link to="/products?category=keyboard" className="hover:text-white transition-colors">Keyboards</Link></li>
              <li><Link to="/products?category=mouse" className="hover:text-white transition-colors">Mice</Link></li>
              <li><Link to="/products?category=headset" className="hover:text-white transition-colors">Headsets</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-white font-semibold mb-3 text-sm">Account</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">My Orders</Link></li>
              <li><Link to="/profile" className="hover:text-white transition-colors">Profile</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-white font-semibold mb-3 text-sm">Info</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/cart" className="hover:text-white transition-colors">Cart</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
          © {new Date().getFullYear()} PeripheralStore. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

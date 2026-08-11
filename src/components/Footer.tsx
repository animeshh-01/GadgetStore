import { ShoppingCart, Twitter, Instagram, Facebook, Mail } from 'lucide-react';

type FooterProps = {
  onNavigate: (page: string) => void;
};

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                Gadget<span className="text-brand-600">Store</span>
              </span>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              Your one-stop shop for the latest electronics. Quality gadgets, unbeatable prices.
            </p>
            <div className="mt-4 flex gap-3">
              <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-all hover:bg-brand-600 hover:text-white">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-all hover:bg-brand-600 hover:text-white">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-all hover:bg-brand-600 hover:text-white">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-all hover:bg-brand-600 hover:text-white">
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">Shop</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><button onClick={() => onNavigate('products')} className="text-gray-500 transition-colors hover:text-brand-600">All Products</button></li>
              <li><button onClick={() => onNavigate('products')} className="text-gray-500 transition-colors hover:text-brand-600">Mobiles</button></li>
              <li><button onClick={() => onNavigate('products')} className="text-gray-500 transition-colors hover:text-brand-600">Laptops</button></li>
              <li><button onClick={() => onNavigate('products')} className="text-gray-500 transition-colors hover:text-brand-600">Headphones</button></li>
              <li><button onClick={() => onNavigate('products')} className="text-gray-500 transition-colors hover:text-brand-600">Smartwatches</button></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">Account</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><button onClick={() => onNavigate('login')} className="text-gray-500 transition-colors hover:text-brand-600">Login</button></li>
              <li><button onClick={() => onNavigate('login')} className="text-gray-500 transition-colors hover:text-brand-600">Sign Up</button></li>
              <li><button onClick={() => onNavigate('cart')} className="text-gray-500 transition-colors hover:text-brand-600">Cart</button></li>
              <li><button onClick={() => onNavigate('orders')} className="text-gray-500 transition-colors hover:text-brand-600">My Orders</button></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">Support</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><a href="#" className="text-gray-500 transition-colors hover:text-brand-600">Help Center</a></li>
              <li><a href="#" className="text-gray-500 transition-colors hover:text-brand-600">Returns</a></li>
              <li><a href="#" className="text-gray-500 transition-colors hover:text-brand-600">Warranty</a></li>
              <li><a href="#" className="text-gray-500 transition-colors hover:text-brand-600">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row">
          <p className="text-sm text-gray-500">© 2026 GadgetStore. All rights reserved.</p>
          <p className="text-sm text-gray-500">Built with React, Supabase & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}

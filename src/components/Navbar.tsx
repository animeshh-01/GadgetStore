import { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X, Search, User, LogOut, Package, Shield } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { useAuth } from '@/lib/auth';

type NavbarProps = {
  currentPage: string;
  onNavigate: (page: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
};

export default function Navbar({ currentPage, onNavigate, searchQuery, onSearchChange }: NavbarProps) {
  const { count } = useCart();
  const { profile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navItems = [
    { label: 'Home', page: 'home' },
    { label: 'Products', page: 'products' },
    { label: 'Cart', page: 'cart' },
  ];

  const handleNav = (page: string) => {
    onNavigate(page);
    setMobileOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 shadow-md backdrop-blur-lg'
          : 'bg-white/70 backdrop-blur-sm'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={() => handleNav('home')}
          className="flex items-center gap-2 transition-transform duration-300 hover:scale-105"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-gray-900">
            Gadget<span className="text-brand-600">Store</span>
          </span>
        </button>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <button
              key={item.page}
              onClick={() => handleNav(item.page)}
              className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                currentPage === item.page
                  ? 'text-brand-600'
                  : 'text-gray-600 hover:text-brand-600'
              }`}
            >
              {item.label}
              {currentPage === item.page && (
                <span className="absolute bottom-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-brand-600" />
              )}
            </button>
          ))}
          {profile?.role === 'admin' && (
            <button
              onClick={() => handleNav('admin')}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                currentPage === 'admin'
                  ? 'text-brand-600'
                  : 'text-gray-600 hover:text-brand-600'
              }`}
            >
              <Shield className="h-4 w-4" />
              Admin
            </button>
          )}
        </div>

        {/* Search bar */}
        <div className="hidden flex-1 max-w-xs lg:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (currentPage !== 'products') onNavigate('products');
              }}
              placeholder="Search gadgets..."
              className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm transition-all duration-200 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Cart */}
          <button
            onClick={() => handleNav('cart')}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 transition-all duration-200 hover:bg-gray-100 active:scale-90"
          >
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1 text-xs font-bold text-white animate-bounce-in">
                {count}
              </span>
            )}
          </button>

          {/* User menu */}
          {profile ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex h-10 items-center gap-2 rounded-xl px-2 transition-all duration-200 hover:bg-gray-100"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white">
                  {profile.name?.charAt(0).toUpperCase() || 'U'}
                </div>
              </button>
              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-12 z-50 w-56 origin-top-right animate-scale-in rounded-2xl border border-gray-100 bg-white p-2 shadow-xl">
                    <div className="border-b border-gray-100 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-gray-900">{profile.name || 'User'}</p>
                      <p className="truncate text-xs text-gray-500">{profile.email}</p>
                    </div>
                    <button
                      onClick={() => handleNav('orders')}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <Package className="h-4 w-4" /> My Orders
                    </button>
                    {profile?.role === 'admin' && (
                      <button
                        onClick={() => handleNav('admin')}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                      >
                        <Shield className="h-4 w-4" /> Admin Panel
                      </button>
                    )}
                    <button
                      onClick={() => {
                        signOut();
                        setUserMenuOpen(false);
                        onNavigate('home');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={() => handleNav('login')}
              className="hidden items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-brand-700 active:scale-95 sm:flex"
            >
              <User className="h-4 w-4" /> Login
            </button>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 transition-all hover:bg-gray-100 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="animate-fade-in-down border-t border-gray-100 bg-white md:hidden">
          <div className="space-y-1 px-4 py-3">
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentPage !== 'products') onNavigate('products');
                }}
                placeholder="Search gadgets..."
                className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm focus:border-brand-400 focus:outline-none"
              />
            </div>
            {navItems.map((item) => (
              <button
                key={item.page}
                onClick={() => handleNav(item.page)}
                className={`block w-full rounded-lg px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                  currentPage === item.page
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            {profile?.role === 'admin' && (
              <button
                onClick={() => handleNav('admin')}
                className="flex w-full items-center gap-2 rounded-lg px-4 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <Shield className="h-4 w-4" /> Admin Panel
              </button>
            )}
            {profile && (
              <button
                onClick={() => handleNav('orders')}
                className="flex w-full items-center gap-2 rounded-lg px-4 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <Package className="h-4 w-4" /> My Orders
              </button>
            )}
            {!profile && (
              <button
                onClick={() => handleNav('login')}
                className="block w-full rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Login / Sign Up
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/lib/auth';
import { CartProvider } from '@/lib/cart';
import type { Product } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomePage from '@/pages/HomePage';
import ProductsPage from '@/pages/ProductsPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import CartPage from '@/pages/CartPage';
import CheckoutPage from '@/pages/CheckoutPage';
import LoginPage from '@/pages/LoginPage';
import OrdersPage from '@/pages/OrdersPage';
import AdminPage from '@/pages/AdminPage';

type Page =
  | 'home'
  | 'products'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'login'
  | 'orders'
  | 'admin';

function AppContent() {
  const [page, setPage] = useState<Page>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { profile } = useAuth();

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const handleNavigate = (newPage: string) => {
    setPage(newPage as Page);
  };

  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    setPage('product-detail');
  };

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setSearchQuery('');
    setPage('products');
  };

  // Guard: redirect non-admins away from admin page
  useEffect(() => {
    if (page === 'admin' && profile && profile.role !== 'admin') {
      setPage('home');
    }
  }, [page, profile]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        currentPage={page}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 pt-16">
        {page === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onViewProduct={handleViewProduct}
            onCategorySelect={handleCategorySelect}
          />
        )}
        {page === 'products' && (
          <ProductsPage
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onViewProduct={handleViewProduct}
          />
        )}
        {page === 'product-detail' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            onBack={() => setPage('products')}
            onNavigate={handleNavigate}
          />
        )}
        {page === 'cart' && <CartPage onNavigate={handleNavigate} />}
        {page === 'checkout' && <CheckoutPage onNavigate={handleNavigate} />}
        {page === 'login' && <LoginPage onNavigate={handleNavigate} />}
        {page === 'orders' && <OrdersPage onNavigate={handleNavigate} />}
        {page === 'admin' && <AdminPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}

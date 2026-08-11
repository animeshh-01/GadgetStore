import { useState } from 'react';
import { ArrowLeft, ShoppingCart, Check, Minus, Plus, Truck, ShieldCheck, RotateCcw, Star } from 'lucide-react';
import type { Product } from '@/lib/supabase';
import { useCart } from '@/lib/cart';
import { formatPrice } from '@/lib/format';

type ProductDetailPageProps = {
  product: Product;
  onBack: () => void;
  onNavigate: (page: string) => void;
};

export default function ProductDetailPage({ product, onBack, onNavigate }: ProductDetailPageProps) {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, qty);
    onNavigate('cart');
  };

  return (
    <div className="animate-fade-in mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      {/* Back button */}
      <button
        onClick={onBack}
        className="group mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Back to products
      </button>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image */}
        <div className="animate-fade-in-up">
          <div className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg">
            <img
              src={product.image}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
            {product.stock > 0 && product.stock < 10 && (
              <span className="absolute left-4 top-4 rounded-full bg-accent-500 px-4 py-1.5 text-sm font-bold text-white shadow-md">
                Only {product.stock} left in stock!
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <span className="text-sm font-medium uppercase tracking-wide text-brand-600">{product.category}</span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900">{product.name}</h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="h-5 w-5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-sm text-gray-500">(128 reviews)</span>
          </div>

          <div className="mt-4 text-4xl font-extrabold text-gray-900">{formatPrice(product.price)}</div>

          <p className="mt-4 text-gray-600 leading-relaxed">{product.description}</p>

          {/* Stock indicator */}
          <div className="mt-4">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700">
                <Check className="h-4 w-4" /> In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700">
                Out of Stock
              </span>
            )}
          </div>

          {/* Quantity selector */}
          {product.stock > 0 && (
            <div className="mt-6">
              <label className="mb-2 block text-sm font-semibold text-gray-700">Quantity</label>
              <div className="inline-flex items-center rounded-xl border border-gray-200 bg-white">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-l-xl text-gray-600 transition-colors hover:bg-gray-100 active:scale-90"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-lg font-bold">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-r-xl text-gray-600 transition-colors hover:bg-gray-100 active:scale-90"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={handleAdd}
              disabled={product.stock === 0}
              className={`flex-1 rounded-xl px-6 py-3.5 font-semibold transition-all duration-300 active:scale-95 sm:flex-initial ${
                added
                  ? 'bg-green-500 text-white'
                  : product.stock === 0
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-brand-600 text-white hover:bg-brand-700 hover:shadow-lg hover:shadow-brand-500/30'
              }`}
            >
              {added ? (
                <span className="flex items-center justify-center gap-2">
                  <Check className="h-5 w-5" /> Added to Cart!
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <ShoppingCart className="h-5 w-5" /> Add to Cart
                </span>
              )}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="flex-1 rounded-xl border-2 border-brand-600 px-6 py-3.5 font-semibold text-brand-600 transition-all duration-300 hover:bg-brand-50 active:scale-95 disabled:opacity-50 sm:flex-initial"
            >
              Buy Now
            </button>
          </div>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-gray-100 pt-6">
            <div className="flex flex-col items-center text-center">
              <Truck className="h-6 w-6 text-brand-600" />
              <span className="mt-1.5 text-xs font-medium text-gray-600">Free Shipping</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <ShieldCheck className="h-6 w-6 text-brand-600" />
              <span className="mt-1.5 text-xs font-medium text-gray-600">2-Year Warranty</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <RotateCcw className="h-6 w-6 text-brand-600" />
              <span className="mt-1.5 text-xs font-medium text-gray-600">30-Day Returns</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

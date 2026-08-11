import { useState } from 'react';
import { ShoppingCart, Check } from 'lucide-react';
import type { Product } from '@/lib/supabase';
import { useCart } from '@/lib/cart';
import { formatPrice } from '@/lib/format';

type ProductCardProps = {
  product: Product;
  onView: (product: Product) => void;
  index?: number;
};

export default function ProductCard({ product, onView, index = 0 }: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div
      onClick={() => onView(product)}
      style={{ animationDelay: `${index * 80}ms` }}
      className="group card cursor-pointer overflow-hidden hover:shadow-xl hover:shadow-gray-200/60 hover:-translate-y-1 animate-fade-in-up"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-gray-900">Out of Stock</span>
          </div>
        )}
        {product.stock > 0 && product.stock < 10 && (
          <span className="absolute left-3 top-3 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold text-white shadow-md">
            Only {product.stock} left
          </span>
        )}
        {/* Quick add button - appears on hover */}
        <button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className={`absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full shadow-lg transition-all duration-300 ${
            added
              ? 'bg-green-500 text-white scale-110'
              : product.stock === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-white text-gray-900 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-brand-600 hover:text-white'
          }`}
        >
          {added ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
        </button>
      </div>

      {/* Info */}
      <div className="p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-brand-600">{product.category}</span>
        <h3 className="mt-1 truncate text-sm font-bold text-gray-900 group-hover:text-brand-600 transition-colors">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-extrabold text-gray-900">{formatPrice(product.price)}</span>
          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
              added
                ? 'bg-green-100 text-green-700'
                : product.stock === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-brand-50 text-brand-600 hover:bg-brand-600 hover:text-white'
            }`}
          >
            {added ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

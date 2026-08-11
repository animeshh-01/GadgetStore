import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { formatPrice } from '@/lib/format';

type CartPageProps = {
  onNavigate: (page: string) => void;
};

export default function CartPage({ onNavigate }: CartPageProps) {
  const { items, removeFromCart, updateQuantity, total, count } = useCart();

  if (items.length === 0) {
    return (
      <div className="animate-fade-in mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
          <ShoppingBag className="h-10 w-10 text-gray-400" />
        </div>
        <h2 className="mt-6 text-2xl font-bold text-gray-900">Your cart is empty</h2>
        <p className="mt-2 text-gray-500">Looks like you haven't added anything yet</p>
        <button
          onClick={() => onNavigate('products')}
          className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white transition-all duration-300 hover:bg-brand-700 hover:shadow-lg active:scale-95"
        >
          Start Shopping
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    );
  }

  const shipping = total > 50 ? 0 : 9.99;
  const grandTotal = total + shipping;

  return (
    <div className="animate-fade-in mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-gray-900">
        Shopping Cart <span className="text-lg font-medium text-gray-400">({count} items)</span>
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cart items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item, i) => (
            <div
              key={item.product.id}
              style={{ animationDelay: `${i * 50}ms` }}
              className="card flex gap-4 p-4 animate-fade-in-up"
            >
              {/* Image */}
              <button
                onClick={() => onNavigate('products')}
                className="flex-shrink-0 overflow-hidden rounded-xl bg-gray-50"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="h-24 w-24 object-cover transition-transform duration-300 hover:scale-110 sm:h-28 sm:w-28"
                />
              </button>

              {/* Info */}
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium uppercase tracking-wide text-brand-600">
                      {item.product.category}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900">{item.product.name}</h3>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 transition-all hover:bg-red-50 hover:text-red-500 active:scale-90"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-auto flex items-center justify-between pt-3">
                  {/* Quantity */}
                  <div className="inline-flex items-center rounded-lg border border-gray-200">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-l-lg text-gray-600 transition-colors hover:bg-gray-100 active:scale-90"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-r-lg text-gray-600 transition-colors hover:bg-gray-100 active:scale-90"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <div className="text-sm text-gray-400 line-through">
                      {formatPrice(item.product.price * item.quantity)}
                    </div>
                    <div className="text-lg font-extrabold text-gray-900">
                      {formatPrice(item.product.price * item.quantity)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-20 p-6">
            <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal ({count} items)</span>
                <span className="font-semibold text-gray-900">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span className="font-semibold text-gray-900">
                  {shipping === 0 ? (
                    <span className="text-green-600">FREE</span>
                  ) : (
                    formatPrice(shipping)
                  )}
                </span>
              </div>
              {shipping > 0 && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  Add {formatPrice(50 - total)} more for free shipping!
                </p>
              )}
              <div className="border-t border-gray-100 pt-3">
                <div className="flex justify-between">
                  <span className="text-base font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-extrabold text-gray-900">{formatPrice(grandTotal)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onNavigate('checkout')}
              className="group mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white transition-all duration-300 hover:bg-brand-700 hover:shadow-lg hover:shadow-brand-500/30 active:scale-95"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => onNavigate('products')}
              className="mt-3 w-full rounded-xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-700 transition-all hover:border-brand-400 hover:text-brand-600"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

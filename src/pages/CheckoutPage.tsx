import { useState } from 'react';
import { ArrowLeft, Check, Loader2, MapPin, CreditCard, Package } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';

type CheckoutPageProps = {
  onNavigate: (page: string) => void;
};

export default function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { items, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shipping = total > 50 ? 0 : 9.99;
  const grandTotal = total + shipping;

  const handlePlaceOrder = async () => {
    if (!user) {
      onNavigate('login');
      return;
    }
    if (!address.trim() || !city.trim() || !zip.trim()) {
      setError('Please fill in all shipping fields');
      return;
    }

    setPlacing(true);
    setError(null);

    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total: grandTotal,
          status: 'placed',
          shipping_address: address,
          shipping_city: city,
          shipping_zip: zip,
        })
        .select()
        .maybeSingle();

      if (orderError || !orderData) {
        setError('Failed to create order. Please try again.');
        setPlacing(false);
        return;
      }

      const orderItems = items.map((item) => ({
        order_id: orderData.id,
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

      if (itemsError) {
        setError('Failed to save order items. Please contact support.');
        setPlacing(false);
        return;
      }

      clearCart();
      setSuccess(true);
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setPlacing(false);
    }
  };

  if (success) {
    return (
      <div className="animate-fade-in mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 animate-bounce-in">
          <Check className="h-10 w-10 text-green-600" />
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Order Placed Successfully!</h2>
        <p className="mt-2 text-gray-500">
          Thank you for your purchase{profile?.name ? `, ${profile.name}` : ''}! Your order has been confirmed and will be shipped soon.
        </p>
        <div className="mt-8 flex gap-3">
          <button
            onClick={() => onNavigate('orders')}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white transition-all hover:bg-brand-700 active:scale-95"
          >
            <Package className="h-4 w-4" /> View My Orders
          </button>
          <button
            onClick={() => onNavigate('products')}
            className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 transition-all hover:border-brand-400 hover:text-brand-600"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-gray-500">Your cart is empty.</p>
        <button onClick={() => onNavigate('products')} className="mt-4 text-brand-600 font-semibold">
          Browse products
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <button
        onClick={() => onNavigate('cart')}
        className="group mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Back to cart
      </button>

      <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-gray-900">Checkout</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Shipping address */}
          <div className="card p-6">
            <div className="mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-brand-600" />
              <h2 className="text-lg font-bold text-gray-900">Shipping Address</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Street Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Main Street, Apt 4B"
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">ZIP Code</label>
                  <input
                    type="text"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="10001"
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment (demo) */}
          <div className="card p-6">
            <div className="mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-brand-600" />
              <h2 className="text-lg font-bold text-gray-900">Payment Method</h2>
            </div>
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-6 text-center">
              <p className="text-sm text-gray-500">
                Payment integration is in demo mode. No real payment will be processed.
              </p>
            </div>
          </div>

          {error && (
            <div className="animate-fade-in rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-20 p-6">
            <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
            <div className="mt-4 max-h-60 space-y-3 overflow-y-auto scrollbar-hide">
              {items.map((item) => (
                <div key={item.product.id} className="flex gap-3">
                  <img src={item.product.image} alt={item.product.name} className="h-14 w-14 flex-shrink-0 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">{item.product.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span className="font-semibold">
                  {shipping === 0 ? <span className="text-green-600">FREE</span> : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-2">
                <span className="font-bold text-gray-900">Total</span>
                <span className="text-2xl font-extrabold text-gray-900">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={placing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white transition-all duration-300 hover:bg-brand-700 hover:shadow-lg active:scale-95 disabled:opacity-60"
            >
              {placing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Placing Order...
                </>
              ) : (
                'Place Order'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

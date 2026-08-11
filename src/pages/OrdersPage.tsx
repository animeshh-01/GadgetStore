import { useEffect, useState } from 'react';
import { Package, ChevronDown, MapPin, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase, type Order, type OrderItem } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';

type OrderWithItems = Order & { items: OrderItem[] };

type OrdersPageProps = {
  onNavigate: (page: string) => void;
};

const statusConfig: Record<string, { color: string; label: string }> = {
  placed: { color: 'bg-blue-100 text-blue-700', label: 'Placed' },
  confirmed: { color: 'bg-amber-100 text-amber-700', label: 'Confirmed' },
  shipped: { color: 'bg-purple-100 text-purple-700', label: 'Shipped' },
  delivered: { color: 'bg-green-100 text-green-700', label: 'Delivered' },
};

export default function OrdersPage({ onNavigate }: OrdersPageProps) {
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      const { data: orderData } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!orderData || orderData.length === 0) {
        setLoading(false);
        return;
      }

      const orderIds = orderData.map((o) => o.id);
      const { data: itemData } = await supabase
        .from('order_items')
        .select('*')
        .in('order_id', orderIds);

      const ordersWithItems: OrderWithItems[] = orderData.map((o) => ({
        ...o,
        items: (itemData ?? []).filter((i) => i.order_id === o.id),
      }));

      setOrders(ordersWithItems);
      setLoading(false);
    })();
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Please sign in to view your orders</h2>
        <button onClick={() => onNavigate('login')} className="mt-4 text-brand-600 font-semibold">
          Sign in
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="animate-fade-in mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
          <Package className="h-10 w-10 text-gray-400" />
        </div>
        <h2 className="mt-6 text-2xl font-bold text-gray-900">No orders yet</h2>
        <p className="mt-2 text-gray-500">When you place an order, it will appear here</p>
        <button
          onClick={() => onNavigate('products')}
          className="mt-6 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white transition-all hover:bg-brand-700 active:scale-95"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-4xl px-4 pt-4 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-gray-900">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order, i) => (
          <div
            key={order.id}
            style={{ animationDelay: `${i * 80}ms` }}
            className="card overflow-hidden animate-fade-in-up"
          >
            {/* Order header */}
            <button
              onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              className="flex w-full items-center justify-between p-5 text-left transition-colors hover:bg-gray-50"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm font-extrabold text-gray-900">{formatPrice(order.total)}</div>
                  <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusConfig[order.status]?.color ?? 'bg-gray-100 text-gray-700'}`}>
                    {statusConfig[order.status]?.label ?? order.status}
                  </span>
                </div>
                <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${expanded === order.id ? 'rotate-180' : ''}`} />
              </div>
            </button>

            {/* Expanded details */}
            {expanded === order.id && (
              <div className="animate-fade-in border-t border-gray-100 p-5">
                <div className="mb-4 flex items-start gap-2 text-sm text-gray-500">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>
                    {order.shipping_address}, {order.shipping_city} {order.shipping_zip}
                  </span>
                </div>
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-600">
                          {item.quantity}x
                        </span>
                        <span className="text-sm font-medium text-gray-900">{item.product_name}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-between border-t border-gray-100 pt-3">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="font-extrabold text-gray-900">{formatPrice(order.total)}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

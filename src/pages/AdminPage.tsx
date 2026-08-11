import { useEffect, useState, useCallback } from 'react';
import {
  Shield, Package, ShoppingBag, TrendingUp, Plus, Edit2, Trash2, X, Loader2,
  AlertTriangle, Save, DollarSign, Boxes,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase, type Product, type Order, type OrderItem } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';

type AdminPageProps = {
  onNavigate: (page: string) => void;
};

type Tab = 'dashboard' | 'products' | 'orders';
type OrderWithItems = Order & { items: OrderItem[] };

const categories = ['Mobiles', 'Laptops', 'Headphones', 'Smartwatches'];
const statusOptions = ['placed', 'confirmed', 'shipped', 'delivered'];
const statusConfig: Record<string, { color: string; label: string }> = {
  placed: { color: 'bg-blue-100 text-blue-700', label: 'Placed' },
  confirmed: { color: 'bg-amber-100 text-amber-700', label: 'Confirmed' },
  shipped: { color: 'bg-purple-100 text-purple-700', label: 'Shipped' },
  delivered: { color: 'bg-green-100 text-green-700', label: 'Delivered' },
};

export default function AdminPage({ onNavigate }: AdminPageProps) {
  const { profile, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(async () => {
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    setProducts(data ?? []);
  }, []);

  const fetchOrders = useCallback(async () => {
    const { data: orderData } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (!orderData || orderData.length === 0) {
      setOrders([]);
      return;
    }
    const orderIds = orderData.map((o) => o.id);
    const { data: itemData } = await supabase.from('order_items').select('*').in('order_id', orderIds);
    const ordersWithItems: OrderWithItems[] = orderData.map((o) => ({
      ...o,
      items: (itemData ?? []).filter((i) => i.order_id === o.id),
    }));
    setOrders(ordersWithItems);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!profile || profile.role !== 'admin') {
      setLoading(false);
      return;
    }
    (async () => {
      await Promise.all([fetchProducts(), fetchOrders()]);
      setLoading(false);
    })();
  }, [profile, authLoading, fetchProducts, fetchOrders]);

  const handleSaveProduct = async (data: Partial<Product>) => {
    if (editingProduct) {
      await supabase.from('products').update({
        name: data.name,
        price: data.price,
        category: data.category,
        image: data.image,
        description: data.description,
        stock: data.stock,
      }).eq('id', editingProduct.id);
    } else {
      await supabase.from('products').insert({
        name: data.name,
        price: data.price,
        category: data.category,
        image: data.image,
        description: data.description,
        stock: data.stock,
      });
    }
    await fetchProducts();
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    await supabase.from('products').delete().eq('id', id);
    await fetchProducts();
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    await supabase.from('orders').update({ status }).eq('id', orderId);
    await fetchOrders();
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
          <Shield className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Admin Access Required</h2>
        <p className="mt-2 text-gray-500">You need admin privileges to access this page.</p>
        <button onClick={() => onNavigate('home')} className="mt-4 text-brand-600 font-semibold">
          Back to home
        </button>
      </div>
    );
  }

  // Stats
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0);
  const totalOrders = orders.length;
  const lowStockProducts = products.filter((p) => p.stock < 10);
  const totalProducts = products.length;

  return (
    <div className="animate-fade-in mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg">
          <Shield className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Admin Panel</h1>
          <p className="text-sm text-gray-500">Manage products, orders, and inventory</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-xl bg-gray-100 p-1">
        {[
          { id: 'dashboard' as Tab, label: 'Dashboard', icon: TrendingUp },
          { id: 'products' as Tab, label: 'Products', icon: Package },
          { id: 'orders' as Tab, label: 'Orders', icon: ShoppingBag },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 ${
              tab === t.id ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Dashboard tab */}
      {tab === 'dashboard' && (
        <div className="animate-fade-in space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card p-5 animate-fade-in-up">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Revenue</p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-900">{formatPrice(totalRevenue)}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
                  <DollarSign className="h-6 w-6" />
                </div>
              </div>
            </div>
            <div className="card p-5 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Orders</p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-900">{totalOrders}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <ShoppingBag className="h-6 w-6" />
                </div>
              </div>
            </div>
            <div className="card p-5 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Products</p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-900">{totalProducts}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                  <Boxes className="h-6 w-6" />
                </div>
              </div>
            </div>
            <div className="card p-5 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Low Stock Alerts</p>
                  <p className="mt-1 text-2xl font-extrabold text-gray-900">{lowStockProducts.length}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <AlertTriangle className="h-6 w-6" />
                </div>
              </div>
            </div>
          </div>

          {/* Low stock alerts */}
          {lowStockProducts.length > 0 && (
            <div className="card p-6 animate-fade-in-up">
              <div className="mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-bold text-gray-900">Low Stock Alerts</h2>
              </div>
              <div className="space-y-2">
                {lowStockProducts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg bg-amber-50 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                      <span className="text-sm font-medium text-gray-900">{p.name}</span>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                      p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent orders */}
          {orders.length > 0 && (
            <div className="card p-6 animate-fade-in-up">
              <h2 className="mb-4 text-lg font-bold text-gray-900">Recent Orders</h2>
              <div className="space-y-3">
                {orders.slice(0, 5).map((o) => (
                  <div key={o.id} className="flex items-center justify-between border-b border-gray-50 pb-3 last:border-0">
                    <div>
                      <p className="text-sm font-bold text-gray-900">#{o.id.slice(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(o.created_at).toLocaleDateString()} · {o.items.length} item(s)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-900">{formatPrice(Number(o.total))}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusConfig[o.status]?.color}`}>
                        {statusConfig[o.status]?.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Products tab */}
      {tab === 'products' && (
        <div className="animate-fade-in space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Manage Products ({products.length})</h2>
            <button
              onClick={() => { setEditingProduct(null); setShowModal(true); }}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-95"
            >
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-100 bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Price</th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Stock</th>
                    <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {products.map((p) => (
                    <tr key={p.id} className="transition-colors hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                          <span className="text-sm font-medium text-gray-900">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{p.category}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatPrice(p.price)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          p.stock === 0
                            ? 'bg-red-100 text-red-700'
                            : p.stock < 10
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-green-100 text-green-700'
                        }`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => { setEditingProduct(p); setShowModal(true); }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-all hover:bg-brand-50 hover:text-brand-600 active:scale-90"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-all hover:bg-red-50 hover:text-red-500 active:scale-90"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Orders tab */}
      {tab === 'orders' && (
        <div className="animate-fade-in space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Manage Orders ({orders.length})</h2>

          {orders.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-500">No orders have been placed yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order, i) => (
                <div key={order.id} className="card p-5 animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-gray-900">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Ship to: {order.shipping_address}, {order.shipping_city} {order.shipping_zip}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-extrabold text-gray-900">{formatPrice(Number(order.total))}</span>
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className={`rounded-lg border-0 px-3 py-1.5 text-xs font-semibold ${statusConfig[order.status]?.color} cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/20`}
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>{statusConfig[s]?.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-gray-50 pt-3">
                    <div className="space-y-1.5">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700">
                            <span className="font-semibold">{item.quantity}x</span> {item.product_name}
                          </span>
                          <span className="text-gray-600">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Product modal */}
      {showModal && (
        <ProductModal
          product={editingProduct}
          onClose={() => { setShowModal(false); setEditingProduct(null); }}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
}

function ProductModal({
  product,
  onClose,
  onSave,
}: {
  product: Product | null;
  onClose: () => void;
  onSave: (data: Partial<Product>) => void;
}) {
  const [name, setName] = useState(product?.name ?? '');
  const [price, setPrice] = useState(product?.price?.toString() ?? '');
  const [category, setCategory] = useState(product?.category ?? 'Mobiles');
  const [image, setImage] = useState(product?.image ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [stock, setStock] = useState(product?.stock?.toString() ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    onSave({
      name,
      price: parseFloat(price) || 0,
      category,
      image,
      description,
      stock: parseInt(stock) || 0,
    });
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-lg animate-scale-in rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Product Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="iPhone 15 Pro" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Price ($)</label>
              <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="input-field" placeholder="999.99" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Stock</label>
              <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="input-field" placeholder="50" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Image URL</label>
            <input type="text" value={image} onChange={(e) => setImage(e.target.value)} className="input-field" placeholder="https://..." />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="input-field resize-none" placeholder="Product description..." />
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving || !name.trim() || !price}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white transition-all hover:bg-brand-700 active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-4 w-4" />}
            {product ? 'Save Changes' : 'Add Product'}
          </button>
          <button onClick={onClose} className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 transition-all hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

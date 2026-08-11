import { useEffect, useState } from 'react';
import { Smartphone, Laptop, Headphones, Watch, ArrowRight, Sparkles, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import type { Product } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';

type HomePageProps = {
  onNavigate: (page: string) => void;
  onViewProduct: (p: Product) => void;
  onCategorySelect: (cat: string) => void;
};

const categories = [
  { name: 'Mobiles', icon: Smartphone, color: 'from-blue-500 to-blue-700', bg: 'bg-blue-50' },
  { name: 'Laptops', icon: Laptop, color: 'from-slate-600 to-slate-800', bg: 'bg-slate-50' },
  { name: 'Headphones', icon: Headphones, color: 'from-orange-500 to-orange-700', bg: 'bg-orange-50' },
  { name: 'Smartwatches', icon: Watch, color: 'from-teal-500 to-teal-700', bg: 'bg-teal-50' },
];

const features = [
  { icon: Truck, title: 'Free Shipping', desc: 'On all orders over $50' },
  { icon: ShieldCheck, title: '2-Year Warranty', desc: 'Full coverage included' },
  { icon: RotateCcw, title: '30-Day Returns', desc: 'No questions asked' },
];

export default function HomePage({ onNavigate, onViewProduct, onCategorySelect }: HomePageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8);
      setProducts(data ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Hero section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 pt-16">
        {/* Decorative shapes */}
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-brand-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
                <Sparkles className="h-4 w-4 text-accent-400" />
                New arrivals every week
              </div>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Discover the future of{' '}
                <span className="bg-gradient-to-r from-accent-400 to-brand-300 bg-clip-text text-transparent">
                  electronics
                </span>
              </h1>
              <p className="mt-4 max-w-md text-lg text-brand-100">
                Shop the latest smartphones, laptops, headphones, and smartwatches — all in one place, at the best prices.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  onClick={() => onNavigate('products')}
                  className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 transition-all duration-300 hover:bg-brand-50 hover:shadow-xl active:scale-95"
                >
                  Shop Now
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  onClick={() => onNavigate('products')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-semibold text-white transition-all duration-300 hover:bg-white/10 active:scale-95"
                >
                  Browse Catalog
                </button>
              </div>
            </div>

            {/* Hero image grid */}
            <div className="relative hidden lg:block animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-2xl shadow-2xl animate-float">
                    <img src="https://images.pexels.com/photos/14979013/pexels-photo-14979013.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Smartphone" className="h-48 w-full object-cover" />
                  </div>
                  <div className="overflow-hidden rounded-2xl shadow-2xl animate-float" style={{ animationDelay: '1s' }}>
                    <img src="https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Headphones" className="h-64 w-full object-cover" />
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="overflow-hidden rounded-2xl shadow-2xl animate-float" style={{ animationDelay: '0.5s' }}>
                    <img src="https://images.pexels.com/photos/18311089/pexels-photo-18311089.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Laptop" className="h-64 w-full object-cover" />
                  </div>
                  <div className="overflow-hidden rounded-2xl shadow-2xl animate-float" style={{ animationDelay: '1.5s' }}>
                    <img src="https://images.pexels.com/photos/12564670/pexels-photo-12564670.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Smartwatch" className="h-48 w-full object-cover" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <svg className="relative block w-full text-gray-50" viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path fill="currentColor" d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
        </svg>
      </section>

      {/* Features bar */}
      <section className="bg-gray-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {features.map((f, i) => (
              <div
                key={f.title}
                style={{ animationDelay: `${i * 100}ms` }}
                className="flex items-center gap-4 animate-fade-in-up"
              >
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                  <f.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{f.title}</h3>
                  <p className="text-sm text-gray-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Shop by Category</h2>
          <p className="mt-2 text-gray-500">Find exactly what you're looking for</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {categories.map((cat, i) => (
            <button
              key={cat.name}
              onClick={() => onCategorySelect(cat.name)}
              style={{ animationDelay: `${i * 100}ms` }}
              className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-fade-in-up"
            >
              <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-xl ${cat.bg} transition-transform duration-300 group-hover:scale-110`}>
                <cat.icon className={`h-7 w-7 bg-gradient-to-br ${cat.color} bg-clip-text text-transparent`} style={{ stroke: 'url(#grad)' }} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-brand-600 transition-colors">{cat.name}</h3>
              <p className="mt-1 text-sm text-gray-500">Explore collection</p>
              <ArrowRight className="mt-3 h-4 w-4 text-gray-400 transition-all duration-300 group-hover:translate-x-2 group-hover:text-brand-600" />
            </button>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Featured Products</h2>
            <p className="mt-2 text-gray-500">Handpicked just for you</p>
          </div>
          <button
            onClick={() => onNavigate('products')}
            className="group hidden items-center gap-1 text-sm font-semibold text-brand-600 sm:flex"
          >
            View all
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton aspect-square" />
                <div className="p-4">
                  <div className="skeleton mb-2 h-3 w-16" />
                  <div className="skeleton mb-2 h-4 w-full" />
                  <div className="skeleton h-6 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} onView={onViewProduct} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* CTA banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-12 text-center sm:px-16 sm:py-16">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-accent-400/20 blur-2xl" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Ready to upgrade your tech?</h2>
            <p className="mt-3 text-lg text-brand-100">Join thousands of happy customers shopping at GadgetStore</p>
            <button
              onClick={() => onNavigate('products')}
              className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3 font-semibold text-brand-700 transition-all duration-300 hover:shadow-xl active:scale-95"
            >
              Start Shopping
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

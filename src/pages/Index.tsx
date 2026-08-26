import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import ProductGrid from '../components/ProductGrid';
import Cart from '../components/Cart';
import OrderSlipGenerator from '../components/OrderSlipGenerator';
import Footer from '../components/Footer';
import { useCart } from '../contexts/CartContext';
import { Package, Truck, Star, ShieldCheck } from 'lucide-react';

const FEATURES = [
  { icon: Package,     title: 'Order Online',     desc: 'Browse and order campus essentials from your phone or laptop.' },
  { icon: Truck,       title: 'Fast Delivery',    desc: 'Choose delivery or pick-up. Pay on delivery or while ordering.' },
  { icon: Star,        title: 'Rated Products',   desc: 'Real reviews from students who bought and used every item.' },
  { icon: ShieldCheck, title: 'Verified Orders',  desc: 'Every order has a unique ID. Track status in real time.' },
];

const Index = () => {
  const [showCart,      setShowCart]      = useState(false);
  const [showCheckout,  setShowCheckout]  = useState(false);
  const [search,        setSearch]        = useState('');
  const { cartItems } = useCart();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header
        onCartClick={() => setShowCart(true)}
        cartItemCount={cartItems.length}
        onSearchChange={setSearch}
      />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-[#f8f9fa] border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 flex flex-col sm:flex-row items-center gap-10">
            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm font-medium text-blue-600 mb-3 tracking-wide uppercase">Campus Store</p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-gray-900 leading-tight mb-4">
                Easy shopping,<br />
                <span className="text-blue-600">delivered.</span>
              </h1>
              <p className="text-gray-500 text-base sm:text-lg max-w-lg mb-8">
                Stationery, electronics, snacks, safety gear and more. order online and pay your way.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center sm:justify-start">
                <button
                  onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                  className="h-11 px-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                >
                  Shop now
                </button>
                <Link
                  to="/track-order"
                  className="h-11 px-6 rounded-full border border-gray-200 text-gray-700 text-sm font-medium
                             hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Package className="w-4 h-4" /> Track order
                </Link>
              </div>
            </div>
            <div className="flex-shrink-0">
              <img src="/image.png" alt="Marketing for a Minimart Store" className="w-52 sm:w-64 h-auto object-contain" />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5 text-blue-600 w-[18px] h-[18px]" />
                  </div>
                  <p className="text-sm font-semibold text-gray-900">{title}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Products */}
        <section id="products" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900">Campus Essentials</h2>
            <p className="text-sm text-gray-500 mt-1">Everything you need for academic and campus life</p>
          </div>
          <ProductGrid searchQuery={search} />
        </section>
      </main>

      <Footer />

      {showCart && (
        <Cart
          onClose={() => setShowCart(false)}
          onCheckout={() => { setShowCart(false); setShowCheckout(true); }}
        />
      )}
      {showCheckout && (
        <OrderSlipGenerator onClose={() => setShowCheckout(false)} />
      )}
    </div>
  );
};

export default Index;

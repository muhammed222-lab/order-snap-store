/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, CheckCircle, XCircle, LogOut, Plus, Edit, Trash2,
  Truck, Package, Clock, Star, CreditCard, MessageSquare, Store,
  TrendingUp, ShoppingBag,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useProducts } from '../contexts/ProductContext';
import ProductForm from '../components/ProductForm';
import {
  subscribeOrders, getOrder,
  updateOrderStatus, updateOrderPayment,
  type DbOrder,
} from '../lib/db';

// ─── Status config ────────────────────────────────────────────────────────────
const STATUSES: { value: DbOrder['status']; label: string; chip: string }[] = [
  { value: 'pending',          label: 'Pending',          chip: 'bg-amber-50  text-amber-700  border border-amber-200'  },
  { value: 'confirmed',        label: 'Confirmed',        chip: 'bg-blue-50   text-blue-700   border border-blue-200'   },
  { value: 'out_for_delivery', label: 'Out for Delivery', chip: 'bg-violet-50 text-violet-700 border border-violet-200' },
  { value: 'delivered',        label: 'Delivered',        chip: 'bg-teal-50   text-teal-700   border border-teal-200'   },
  { value: 'completed',        label: 'Completed',        chip: 'bg-green-50  text-green-700  border border-green-200'  },
];
const chip = (s: string) => STATUSES.find(x => x.value === s)?.chip || 'bg-gray-50 text-gray-500 border border-gray-200';
const label = (s: string) => STATUSES.find(x => x.value === s)?.label || s;

// ─── Timestamp helper ─────────────────────────────────────────────────────────
const fmtDate = (ts: any) => {
  if (!ts) return '—';
  if (ts?.toDate) return ts.toDate().toLocaleString();
  return new Date(ts).toLocaleString();
};

// ─── Order card ───────────────────────────────────────────────────────────────
const OrderCard = ({
  order,
  controls = false,
  onStatusChange,
  onPaymentChange,
}: {
  order: DbOrder;
  controls?: boolean;
  onStatusChange?: (id: string, s: DbOrder['status']) => void;
  onPaymentChange?: (id: string) => void;
}) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
    <div className="flex justify-between items-start mb-3">
      <div className="min-w-0">
        <p className="font-semibold text-gray-900 truncate">{order.customerName}</p>
        <p className="text-xs text-gray-400 font-mono truncate">{order.id}</p>
        {order.customerEmail && <p className="text-xs text-gray-400 truncate">{order.customerEmail}</p>}
      </div>
      <div className="flex flex-col items-end gap-1 ml-2">
        <span className="font-bold text-blue-600 text-sm">₦{order.total.toLocaleString()}</span>
        <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${chip(order.status)}`}>{label(order.status)}</span>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-500 mb-3">
      <div><span className="text-gray-400">Date </span>{fmtDate(order.createdAt)}</div>
      <div><span className="text-gray-400">Items </span>{order.items.length}</div>
      <div className={order.paymentStatus === 'paid' ? 'text-green-700' : 'text-orange-500'}>
        {order.paymentMethod === 'pay_now' ? '💳 Online' : '🚚 On Delivery'}. {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
      </div>
      <div><span className="text-gray-400">Account </span>{order.userId ? 'Signed in' : 'Guest'}</div>
    </div>

    {controls && (
      <div className="space-y-2 pt-2 border-t border-gray-100">
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map(s => (
            <button
              key={s.value}
              onClick={() => onStatusChange?.(order.id, s.value)}
              disabled={order.status === s.value}
              className={`text-[11px] px-2.5 py-1 rounded-full border font-medium transition-all ${
                order.status === s.value ? s.chip + ' cursor-default' : 'border-gray-200 text-gray-500 hover:border-blue-400 hover:text-blue-600'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        {order.paymentStatus === 'unpaid' && (
          <button
            onClick={() => onPaymentChange?.(order.id)}
            className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-green-300 text-green-700 hover:bg-green-50 transition-colors"
          >
            <CreditCard className="w-3 h-3" /> Mark Payment Received
          </button>
        )}
      </div>
    )}

    {order.feedback && (
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex gap-0.5 mb-1">
          {[1,2,3,4,5].map(s => (
            <Star key={s} className={`w-3.5 h-3.5 ${s <= order.feedback!.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
          ))}
          <span className="text-xs text-gray-400 ml-1">{order.feedback.rating}/5</span>
        </div>
        {order.feedback.comment && <p className="text-xs text-gray-500 italic">"{order.feedback.comment}"</p>}
      </div>
    )}
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();
  const { products, addProduct, updateProduct, deleteProduct, loading: productsLoading } = useProducts();

  const [orders,          setOrders]         = useState<DbOrder[]>([]);
  const [ordersLoading,   setOrdersLoading]  = useState(true);
  const [activeTab,       setActiveTab]      = useState('overview');
  const [searchId,        setSearchId]       = useState('');
  const [searchResult,    setSearchResult]   = useState<DbOrder | null>(null);
  const [searchState,     setSearchState]    = useState<'idle' | 'found' | 'none'>('idle');
  const [showForm,        setShowForm]       = useState(false);
  const [editProduct,     setEditProduct]    = useState<any>(null);

  useEffect(() => {
    if (!localStorage.getItem('admin-authenticated')) {
      navigate('/admin');
      return;
    }
    const unsub = subscribeOrders(data => {
      setOrders(data);
      setOrdersLoading(false);
    });
    return unsub;
  }, [navigate]);

  // ── Order helpers ──
  const handleStatusChange = async (id: string, status: DbOrder['status']) => {
    try {
      await updateOrderStatus(id, status);
      if (searchResult?.id === id) setSearchResult(prev => prev ? { ...prev, status } : null);
      toast({ title: 'Status updated', description: `→ ${label(status)}` });
    } catch {
      toast({ title: 'Failed to update', variant: 'destructive' });
    }
  };

  const handlePaymentChange = async (id: string) => {
    try {
      await updateOrderPayment(id, 'paid');
      if (searchResult?.id === id) setSearchResult(prev => prev ? { ...prev, paymentStatus: 'paid' } : null);
      toast({ title: 'Payment confirmed' });
    } catch {
      toast({ title: 'Failed to update', variant: 'destructive' });
    }
  };

  const handleSearch = async () => {
    if (!searchId.trim()) return;
    const found = await getOrder(searchId.trim());
    setSearchResult(found);
    setSearchState(found ? 'found' : 'none');
  };

  // ── Product helpers ──
  const handleProductSubmit = async (data: any) => {
    try {
      if (editProduct) await updateProduct(editProduct.id, data);
      else await addProduct(data);
      setShowForm(false);
      setEditProduct(null);
      toast({ title: editProduct ? 'Product updated' : 'Product added' });
    } catch {
      toast({ title: 'Failed to save product', variant: 'destructive' });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      toast({ title: 'Product deleted' });
    } catch {
      toast({ title: 'Failed to delete', variant: 'destructive' });
    }
  };

  // ── Derived stats ──
  const pending   = orders.filter(o => o.status === 'pending' || o.status === 'confirmed');
  const active    = orders.filter(o => o.status === 'out_for_delivery' || o.status === 'delivered');
  const completed = orders.filter(o => o.status === 'completed');
  const feedback  = orders.filter(o => o.feedback);
  const revenue   = completed.reduce((s, o) => s + o.total, 0);
  const avgRating = feedback.length
    ? (feedback.reduce((s, o) => s + (o.feedback?.rating || 0), 0) / feedback.length).toFixed(1)
    : '—';

  const TABS = [
    { id: 'overview',  label: 'Overview' },
    { id: 'verify',    label: 'Verify' },
    { id: 'pending',   label: `Pending (${pending.length})` },
    { id: 'active',    label: `Active (${active.length})` },
    { id: 'completed', label: `Done (${completed.length})` },
    { id: 'feedback',  label: `Reviews (${feedback.length})` },
    { id: 'products',  label: `Products (${products.length})` },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa]">

      {/* Top bar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">S</span>
            </div>
            <span className="font-semibold text-gray-900 text-sm">Marketing for a Minimart Store <span className="text-gray-400 font-normal">Admin</span></span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.open('/', '_blank')} className="g-btn-ghost h-8 px-3 text-xs rounded-full">
              <Store className="w-3.5 h-3.5" /> View Store
            </button>
            <button onClick={() => { localStorage.removeItem('admin-authenticated'); navigate('/'); }} className="g-btn-ghost h-8 px-3 text-xs rounded-full text-red-500 hover:bg-red-50">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tab bar */}
      <div className="bg-white border-b border-gray-100 sticky top-14 z-30">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto scrollbar-none py-1">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex-shrink-0 px-4 py-2 text-sm rounded-full transition-all font-medium whitespace-nowrap ${
                  activeTab === t.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* ── OVERVIEW ── */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fadein">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Clock,       bg: 'bg-amber-50',  text: 'text-amber-600',  label: 'Pending',    value: pending.length },
                { icon: Truck,       bg: 'bg-violet-50', text: 'text-violet-600', label: 'In Transit', value: active.length },
                { icon: CheckCircle, bg: 'bg-green-50',  text: 'text-green-600',  label: 'Completed',  value: completed.length },
                { icon: TrendingUp,  bg: 'bg-blue-50',   text: 'text-blue-600',   label: 'Revenue',    value: `₦${revenue.toLocaleString()}` },
              ].map(({ icon: Icon, bg, text, label: lbl, value }) => (
                <div key={lbl} className={`rounded-2xl p-4 ${bg} flex items-center gap-3`}>
                  <div className={`w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center ${text}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className={`text-xs font-medium ${text}`}>{lbl}</p>
                    <p className={`text-xl font-bold ${text}`}>{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent orders */}
            <div>
              <p className="text-sm font-semibold text-gray-800 mb-3">Recent Orders</p>
              {ordersLoading ? (
                <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
              ) : orders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400">No orders yet.</div>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map(o => <OrderCard key={o.id} order={o} controls onStatusChange={handleStatusChange} onPaymentChange={handlePaymentChange} />)}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── VERIFY ── */}
        {activeTab === 'verify' && (
          <div className="max-w-xl animate-fadein">
            <p className="text-sm font-semibold text-gray-800 mb-4">Verify Order ID</p>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4">
              <div className="flex gap-2">
                <input
                  value={searchId}
                  onChange={e => setSearchId(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder="Paste Order ID…"
                  className="g-input flex-1"
                />
                <button onClick={handleSearch} className="g-btn px-5 rounded-xl">
                  <Search className="w-4 h-4" /> Verify
                </button>
              </div>
            </div>

            {searchState === 'found' && searchResult && (
              <div className="space-y-3 animate-fadein">
                <div className="flex items-center gap-2 text-green-700 text-sm font-medium">
                  <CheckCircle className="w-4 h-4" /> Valid order found
                </div>
                <OrderCard order={searchResult} controls onStatusChange={handleStatusChange} onPaymentChange={handlePaymentChange} />
              </div>
            )}
            {searchState === 'none' && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 animate-fadein">
                <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <div>
                  <p className="text-red-700 font-medium text-sm">❌ Order not found</p>
                  <p className="text-red-500 text-xs">This ID doesn't exist in our system.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PENDING ── */}
        {activeTab === 'pending' && (
          <div className="space-y-3 animate-fadein">
            <p className="text-sm font-semibold text-gray-800">Pending &amp; Confirmed Orders</p>
            {pending.length === 0
              ? <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400">No pending orders.</div>
              : pending.map(o => <OrderCard key={o.id} order={o} controls onStatusChange={handleStatusChange} onPaymentChange={handlePaymentChange} />)
            }
          </div>
        )}

        {/* ── ACTIVE ── */}
        {activeTab === 'active' && (
          <div className="space-y-3 animate-fadein">
            <p className="text-sm font-semibold text-gray-800">Active Deliveries</p>
            {active.length === 0
              ? <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400">No active deliveries.</div>
              : active.map(o => <OrderCard key={o.id} order={o} controls onStatusChange={handleStatusChange} onPaymentChange={handlePaymentChange} />)
            }
          </div>
        )}

        {/* ── COMPLETED ── */}
        {activeTab === 'completed' && (
          <div className="space-y-3 animate-fadein">
            <p className="text-sm font-semibold text-gray-800">Completed Orders</p>
            {completed.length === 0
              ? <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400">No completed orders yet.</div>
              : completed.map(o => <OrderCard key={o.id} order={o} />)
            }
          </div>
        )}

        {/* ── FEEDBACK ── */}
        {activeTab === 'feedback' && (
          <div className="space-y-4 animate-fadein">
            <p className="text-sm font-semibold text-gray-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-500" /> Customer Reviews
            </p>
            {feedback.length === 0
              ? <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400">No reviews yet.</div>
              : <>
                  <div className="bg-amber-50 rounded-2xl p-4 flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-amber-600">{avgRating}</p>
                      <p className="text-xs text-amber-700">avg</p>
                    </div>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`w-6 h-6 ${s <= Math.round(Number(avgRating)) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                    <p className="text-sm text-gray-600">{feedback.length} review{feedback.length !== 1 ? 's' : ''}</p>
                  </div>
                  {feedback.map(o => (
                    <div key={o.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-sm">{o.customerName}</p>
                          <p className="text-xs text-gray-400 font-mono">{o.id}</p>
                        </div>
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${chip(o.status)}`}>{label(o.status)}</span>
                      </div>
                      <div className="flex gap-0.5 mb-2">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} className={`w-4 h-4 ${s <= o.feedback!.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                        ))}
                        <span className="text-xs text-gray-400 ml-1">{o.feedback!.rating}/5</span>
                      </div>
                      {o.feedback!.comment && <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3 italic">"{o.feedback!.comment}"</p>}
                    </div>
                  ))}
                </>
            }
          </div>
        )}

        {/* ── PRODUCTS ── */}
        {activeTab === 'products' && (
          <div className="animate-fadein">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-800">Product Catalogue</p>
              <button
                onClick={() => { setEditProduct(null); setShowForm(true); }}
                className="g-btn h-9 px-4 rounded-xl text-sm"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>
            {productsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {[1,2,3,4,5,6].map(i => <div key={i} className="h-56 bg-gray-100 rounded-2xl animate-pulse" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map(p => (
                  <div key={p.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group">
                    <div className="aspect-square overflow-hidden">
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                      <p className="text-xs text-gray-400 mb-1">{p.category}</p>
                      <p className="text-sm font-bold text-blue-600 mb-2">₦{p.price.toLocaleString()}</p>
                      <div className="flex gap-1">
                        <button onClick={() => { setEditProduct(p); setShowForm(true); }} className="flex-1 h-8 flex items-center justify-center rounded-xl border border-gray-200 hover:border-blue-400 hover:text-blue-600 text-gray-500 transition-colors">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="flex-1 h-8 flex items-center justify-center rounded-xl border border-gray-200 hover:border-red-400 hover:text-red-500 text-gray-500 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {showForm && (
        <ProductForm
          product={editProduct}
          onSubmit={handleProductSubmit}
          onClose={() => { setShowForm(false); setEditProduct(null); }}
          title={editProduct ? 'Edit Product' : 'Add Product'}
        />
      )}
    </div>
  );
};

export default AdminDashboard;

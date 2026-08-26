import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Package, CheckCircle, Truck, Store, Clock, ArrowLeft, Star, MapPin } from 'lucide-react';
import { getOrder, addOrderFeedback, type DbOrder } from '../lib/db';
import { toast } from '@/hooks/use-toast';
import FeedbackModal from '../components/FeedbackModal';
import { Timestamp } from 'firebase/firestore';

const STATUS_STEPS = [
  { key: 'pending',           label: 'Order Placed',     icon: Clock,         desc: 'Your order has been received.' },
  { key: 'confirmed',         label: 'Confirmed',        icon: CheckCircle,   desc: 'The store has confirmed your order.' },
  { key: 'out_for_delivery',  label: 'Out for Delivery', icon: Truck,         desc: 'Your order is on the way.' },
  { key: 'delivered',         label: 'Delivered',        icon: MapPin,        desc: 'Order has been delivered to you.' },
  { key: 'completed',         label: 'Completed',        icon: Store,         desc: 'Order fully completed. Enjoy!' },
] as const;

const statusIdx = (s: string) => STATUS_STEPS.findIndex(x => x.key === s);

const formatTs = (ts: Timestamp | string | undefined) => {
  if (!ts) return '—';
  if (typeof ts === 'string') return new Date(ts).toLocaleString();
  return ts.toDate().toLocaleString();
};

const STATUS_CHIP: Record<string, string> = {
  pending:          'bg-amber-50  text-amber-700  border-amber-200',
  confirmed:        'bg-blue-50   text-blue-700   border-blue-200',
  out_for_delivery: 'bg-violet-50 text-violet-700 border-violet-200',
  delivered:        'bg-teal-50   text-teal-700   border-teal-200',
  completed:        'bg-green-50  text-green-700  border-green-200',
};

const OrderTracking = () => {
  const [inputId, setInputId]   = useState('');
  const [order, setOrder]       = useState<DbOrder | null>(null);
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const handleSearch = async () => {
    const id = inputId.trim();
    if (!id) return;
    setLoading(true);
    setSearched(false);
    try {
      const found = await getOrder(id);
      setOrder(found);
      setSearched(true);
      if (!found) toast({ title: 'Order not found', variant: 'destructive' });
    } catch {
      toast({ title: 'Error fetching order', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const refreshOrder = async () => {
    if (!order) return;
    const updated = await getOrder(order.id);
    setOrder(updated);
    setShowFeedback(false);
  };

  const currentStep = order ? statusIdx(order.status) : -1;
  const canFeedback  = order && (order.status === 'delivered' || order.status === 'completed');

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">S</span>
            </div>
            <span className="text-sm font-semibold text-gray-800">Marketing for a Minimart Store</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10">
        {/* Title */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">Track Your Order</h1>
          <p className="text-gray-500 text-sm mt-1">Enter your order ID to see live status</p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <div className="flex gap-2">
            <input
              value={inputId}
              onChange={e => setInputId(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Paste your Order ID here…"
              className="g-input flex-1"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="g-btn px-5 rounded-xl flex-shrink-0"
            >
              {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Search className="w-4 h-4" />}
              <span className="hidden sm:inline">Track</span>
            </button>
          </div>
        </div>

        {/* Not found */}
        {searched && !order && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center animate-fadein">
            <p className="text-red-700 font-medium">❌ Order not found</p>
            <p className="text-red-500 text-sm mt-1">Double-check your order ID and try again.</p>
          </div>
        )}

        {/* Order found */}
        {order && (
          <div className="space-y-4 animate-fadein">

            {/* Summary */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-semibold text-gray-900">{order.customerName}</p>
                  <p className="text-xs text-gray-400 font-mono mt-0.5 break-all">{order.id}</p>
                </div>
                <span className={`g-chip border text-xs ${STATUS_CHIP[order.status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                  {STATUS_STEPS.find(s => s.key === order.status)?.label ?? order.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Placed',          value: formatTs(order.createdAt) },
                  { label: 'Total',           value: `₦${order.total.toLocaleString()}` },
                  { label: 'Payment',         value: order.paymentMethod === 'pay_now' ? '💳 Online' : '🚚 On Delivery' },
                  { label: 'Payment Status',  value: order.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Unpaid' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-gray-400 text-xs">{label}</p>
                    <p className="font-medium text-gray-800 text-sm">{value}</p>
                  </div>
                ))}
              </div>

              {/* Items */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Items</p>
                <ul className="space-y-1.5">
                  {order.items.map((item: any) => (
                    <li key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-700">{item.name} <span className="text-gray-400">×{item.quantity}</span></span>
                      <span className="font-medium text-gray-800">₦{(item.price * item.quantity).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Progress tracker */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <p className="text-sm font-semibold text-gray-800 mb-5">Order Progress</p>
              <div className="relative">
                {STATUS_STEPS.map((step, i) => {
                  const done    = i <= currentStep;
                  const current = i === currentStep;
                  const Icon    = step.icon;
                  return (
                    <div key={step.key} className="flex gap-4 pb-5 last:pb-0 relative">
                      {/* Connector */}
                      {i < STATUS_STEPS.length - 1 && (
                        <div className={`absolute left-[19px] top-10 w-px h-full ${i < currentStep ? 'bg-blue-400' : 'bg-gray-200'}`} />
                      )}
                      {/* Dot */}
                      <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all
                        ${done ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-gray-100 text-gray-400'}
                        ${current ? 'ring-4 ring-blue-100 scale-110' : ''}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      {/* Text */}
                      <div className="pt-1.5">
                        <p className={`text-sm font-medium ${done ? 'text-gray-900' : 'text-gray-400'}`}>
                          {step.label}
                          {current && <span className="ml-2 text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-normal">Now</span>}
                        </p>
                        <p className={`text-xs mt-0.5 ${done ? 'text-gray-500' : 'text-gray-300'}`}>{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Feedback */}
            {canFeedback && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <p className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  Rate Your Order
                </p>
                {order.feedback ? (
                  <div>
                    <div className="flex gap-1 mb-2">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`w-5 h-5 ${s <= order.feedback!.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                      ))}
                      <span className="text-sm text-gray-500 ml-1">{order.feedback.rating}/5</span>
                    </div>
                    {order.feedback.comment && (
                      <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3 italic">"{order.feedback.comment}"</p>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-2">
                    <p className="text-sm text-gray-500 mb-3">How was your experience?</p>
                    <button
                      onClick={() => setShowFeedback(true)}
                      className="g-btn bg-amber-400 hover:bg-amber-500 text-white rounded-xl px-6"
                    >
                      <Star className="w-4 h-4" /> Leave a Review
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {showFeedback && order && (
        <FeedbackModal
          orderId={order.id}
          customerName={order.customerName}
          onClose={() => setShowFeedback(false)}
          onSubmitted={refreshOrder}
        />
      )}
    </div>
  );
};

export default OrderTracking;

import React, { useState, useRef } from 'react';
import { X, Download, Share2, CreditCard, Truck, Copy, Check, MapPin } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { createOrder } from '../lib/db';
import { toast } from '@/hooks/use-toast';

interface Props { onClose: () => void; }
type PayMethod = 'pay_on_delivery' | 'pay_now';

const OrderSlipGenerator = ({ onClose }: Props) => {
  const { user } = useAuth();
  const { cartItems, getCartTotal, clearCart } = useCart();

  const [guestName,    setGuestName]    = useState('');
  const [guestEmail,   setGuestEmail]   = useState('');
  const [guestAddress, setGuestAddress] = useState('');
  const [payMethod,    setPayMethod]    = useState<PayMethod>('pay_on_delivery');
  const [loading,      setLoading]      = useState(false);
  const [orderId,      setOrderId]      = useState('');
  const [copied,       setCopied]       = useState(false);
  const slipRef = useRef<HTMLDivElement>(null);

  const placed = !!orderId;
  const total  = getCartTotal();
  const now    = new Date();

  const handlePlace = async () => {
    const name    = user?.name    || guestName.trim();
    const email   = user?.email   || guestEmail.trim();
    const address = user?.address || guestAddress.trim();

    if (!name)  { toast({ title: 'Enter your name',  variant: 'destructive' }); return; }
    if (!email) { toast({ title: 'Enter your email', variant: 'destructive' }); return; }
    if (cartItems.length === 0) { toast({ title: 'Cart is empty', variant: 'destructive' }); return; }

    setLoading(true);
    try {
      const id = await createOrder({
        customerName:    name,
        customerEmail:   email,
        customerAddress: address,
        userId:          user?.uid,
        items:           cartItems,
        total,
        status:          'pending',
        paymentMethod:   payMethod,
        paymentStatus:   payMethod === 'pay_now' ? 'paid' : 'unpaid',
      });
      setOrderId(id);
      clearCart();
      toast({ title: 'Order placed!', description: `ID: ${id}` });
    } catch (err) {
      console.error(err);
      toast({ title: 'Failed to place order. Check connection.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const copyId = () => {
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!slipRef.current) return;
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(slipRef.current, { backgroundColor: '#fff', scale: 2, useCORS: true });
      const a = document.createElement('a');
      a.download = `shoroye-${orderId || 'order'}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    } catch {
      toast({ title: 'Download failed', variant: 'destructive' });
    }
  };

  const handlePrint = () => {
    if (!slipRef.current) return;
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>Order – Marketing for a Minimart Store</title>
      <style>body{font-family:monospace;padding:20px}</style></head>
      <body>${slipRef.current.innerHTML}</body></html>`);
    w.document.close();
    w.print();
  };

  const inp = 'w-full h-10 px-3 rounded-xl border border-gray-200 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all';

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[94vh] overflow-y-auto shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-sm font-semibold text-gray-900">Checkout</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-5 space-y-4">

          {/* Guest fields */}
          {!user && !placed && (
            <div className="space-y-3">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Your details</p>
              <input className={inp} placeholder="Full name *" value={guestName}    onChange={e => setGuestName(e.target.value)} />
              <input className={inp} placeholder="Email *"     type="email" value={guestEmail}   onChange={e => setGuestEmail(e.target.value)} />
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                <input className={`${inp} pl-8`} placeholder="Delivery address" value={guestAddress} onChange={e => setGuestAddress(e.target.value)} />
              </div>
            </div>
          )}

          {/* Signed-in address display */}
          {user && user.address && !placed && (
            <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2.5">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <span>{user.address}</span>
            </div>
          )}

          {/* Payment method */}
          {!placed && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Payment method</p>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { v: 'pay_on_delivery', icon: Truck,       label: 'Pay on delivery' },
                  { v: 'pay_now',         icon: CreditCard,  label: 'Pay now'         },
                ] as const).map(({ v, icon: Icon, label }) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setPayMethod(v)}
                    className={`flex items-center gap-2 h-11 px-3 rounded-xl border text-sm font-medium transition-all ${
                      payMethod === v
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {payMethod === 'pay_now'
                  ? 'Payment confirmed — present slip at store.'
                  : `Pay ₦${total.toLocaleString()} when you collect.`}
              </p>
            </div>
          )}

          {/* Slip preview */}
          <div
            ref={slipRef}
            className="border border-dashed border-gray-200 rounded-xl p-4 text-[11px] font-mono bg-gray-50 space-y-2"
          >
            <div className="text-center pb-2 border-b border-gray-200">
              <p className="font-bold">Marketing for a Minimart Store</p>
              <p className="text-gray-500">Easy shopping</p>
            </div>
            <div className="space-y-0.5 text-gray-700">
              <p>Customer : {user?.name    || guestName    || '—'}</p>
              <p>Email    : {user?.email   || guestEmail   || '—'}</p>
              {(user?.address || guestAddress) && (
                <p>Address  : {user?.address || guestAddress}</p>
              )}
              <p>Date     : {now.toLocaleDateString()} {now.toLocaleTimeString()}</p>
              <p>Payment  : {payMethod === 'pay_now' ? 'Paid online' : 'Pay on delivery'}</p>
              {orderId && <p>Order ID : <strong>{orderId}</strong></p>}
            </div>
            <div className="border-t border-gray-200 pt-2">
              <p className="font-bold mb-1">ITEMS</p>
              {(placed ? [] : cartItems).length === 0 && placed
                ? <p className="text-gray-400">— items recorded in system —</p>
                : cartItems.map(i => (
                    <div key={i.id} className="flex justify-between">
                      <span className="truncate flex-1 mr-2">{i.name} x{i.quantity}</span>
                      <span>₦{(i.price * i.quantity).toLocaleString()}</span>
                    </div>
                  ))
              }
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between font-bold">
              <span>TOTAL</span>
              <span>₦{total.toLocaleString()}</span>
            </div>
            <p className="text-center text-gray-400 text-[10px] pt-1">Present at store · Track at shoroye-53ae0.web.app</p>
          </div>

          {/* Actions */}
          {placed ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-2">
              <p className="text-green-700 font-semibold text-sm">Order placed successfully</p>
              <div className="flex items-center gap-2 bg-white border border-green-200 rounded-lg px-3 py-2">
                <span className="text-xs font-mono text-gray-700 flex-1 truncate">{orderId}</span>
                <button onClick={copyId} className="text-gray-400 hover:text-green-600 transition-colors">
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-green-600">Save this ID to track your order.</p>
            </div>
          ) : (
            <button
              onClick={handlePlace}
              disabled={loading}
              className="w-full h-11 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium
                         flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading && <span className="spinner" />}
              {loading ? 'Placing order...' : `Place order · ₦${total.toLocaleString()}`}
            </button>
          )}

          {/* Export */}
          <div className="flex gap-2">
            <button onClick={handleDownload} className="flex-1 h-9 rounded-full border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-colors">
              <Download className="w-3.5 h-3.5" /> Save image
            </button>
            <button onClick={handlePrint} className="flex-1 h-9 rounded-full border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-colors">
              <Download className="w-3.5 h-3.5" /> Print
            </button>
            <button
              onClick={() => navigator.share?.({ title: "Marketing for a Minimart Store", text: `Order ${orderId}` })}
              className="flex-1 h-9 rounded-full border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSlipGenerator;

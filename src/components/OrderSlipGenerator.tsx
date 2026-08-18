import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Download, Share2, CreditCard, Truck, Copy, Check } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { createOrder } from '../lib/db';
import { toast } from '@/hooks/use-toast';

interface OrderSlipGeneratorProps {
  onClose: () => void;
}

type PaymentMethod = 'pay_on_delivery' | 'pay_now';

const OrderSlipGenerator = ({ onClose }: OrderSlipGeneratorProps) => {
  const [customerName, setCustomerName]     = useState('');
  const [paymentMethod, setPaymentMethod]   = useState<PaymentMethod>('pay_on_delivery');
  const [isGenerating, setIsGenerating]     = useState(false);
  const [orderGenerated, setOrderGenerated] = useState(false);
  const [generatedOrderId, setGeneratedOrderId] = useState('');
  const [copied, setCopied] = useState(false);

  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const slipRef = useRef<HTMLDivElement>(null);

  const handlePlaceOrder = async () => {
    const name = user?.name || customerName.trim();
    if (!name) {
      toast({ title: 'Name required', description: 'Enter your name to continue.', variant: 'destructive' });
      return;
    }
    if (cartItems.length === 0) {
      toast({ title: 'Cart is empty', variant: 'destructive' });
      return;
    }

    setIsGenerating(true);
    try {
      const orderId = await createOrder({
        customerName: name,
        customerEmail: user?.email || '',
        userId: user?.id,
        items: cartItems,
        total: getCartTotal(),
        status: 'pending',
        paymentMethod,
        paymentStatus: paymentMethod === 'pay_now' ? 'paid' : 'unpaid',
      });

      setGeneratedOrderId(orderId);
      clearCart();
      setOrderGenerated(true);

      toast({
        title: '✅ Order placed!',
        description: `Order ID: ${orderId}`,
      });
    } catch (err) {
      console.error(err);
      toast({ title: 'Failed to place order', description: 'Check your connection and try again.', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyOrderId = () => {
    navigator.clipboard.writeText(generatedOrderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadAsImage = async () => {
    if (!slipRef.current) return;
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(slipRef.current, { backgroundColor: '#ffffff', scale: 2, useCORS: true });
      const link = document.createElement('a');
      link.download = `shoroye-order-${generatedOrderId || Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      toast({ title: 'Download failed', description: 'Try printing instead.', variant: 'destructive' });
    }
  };

  const handlePrint = () => {
    if (!slipRef.current) return;
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>Order – Shoroye's Store</title>
      <style>body{font-family:monospace;padding:20px;margin:0}@media print{body{padding:0}}</style>
      </head><body>${slipRef.current.innerHTML}</body></html>`);
    w.document.close();
    w.print();
  };

  const now = new Date();
  const displayName = user?.name || customerName || 'N/A';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-base font-semibold text-gray-900">Checkout</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5">

          {/* Guest name */}
          {!user && (
            <div>
              <Label htmlFor="custName" className="text-sm font-medium text-gray-700 mb-1.5 block">Your Name</Label>
              <input
                id="custName"
                className="g-input"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="Full name"
                disabled={orderGenerated}
              />
            </div>
          )}

          {/* Payment method */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Payment Method</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'pay_on_delivery' as const, icon: Truck,       label: 'Pay on Delivery',    color: 'blue'   },
                { value: 'pay_now'         as const, icon: CreditCard,  label: 'Pay While Ordering', color: 'purple' },
              ].map(({ value, icon: Icon, label, color }) => (
                <button
                  key={value}
                  type="button"
                  disabled={orderGenerated}
                  onClick={() => setPaymentMethod(value)}
                  className={`flex flex-col items-center gap-2 py-4 px-3 rounded-xl border-2 text-xs font-medium transition-all
                    ${paymentMethod === value
                      ? color === 'blue'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-violet-500 bg-violet-50 text-violet-700'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                    } ${orderGenerated ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg px-3 py-2">
              {paymentMethod === 'pay_now'
                ? `💳 Pay ₦${getCartTotal().toLocaleString()} now. Show confirmation at store.`
                : `🚚 Pay ₦${getCartTotal().toLocaleString()} when you collect your order.`}
            </p>
          </div>

          {/* Order slip preview */}
          <div
            ref={slipRef}
            className="border border-dashed border-gray-300 rounded-xl p-4 text-[11px] font-mono bg-gray-50"
          >
            <div className="text-center border-b border-gray-300 pb-2 mb-3">
              <p className="font-bold text-sm">SHOROYE'S STORE</p>
              <p className="text-gray-500">Your Favourite Campus Store</p>
            </div>
            <div className="space-y-0.5 text-gray-600 mb-3">
              <p>Customer: <span className="text-gray-900 font-medium">{displayName}</span></p>
              {user?.email && <p>Email: {user.email}</p>}
              <p>Date: {now.toLocaleDateString()} {now.toLocaleTimeString()}</p>
              <p>Payment: {paymentMethod === 'pay_now' ? '✅ Paid Online' : '🚚 Pay on Delivery'}</p>
              {generatedOrderId && <p>Order ID: <span className="font-bold">{generatedOrderId}</span></p>}
            </div>
            <div className="border-t border-gray-300 pt-2 mb-3">
              <p className="font-bold mb-1">ITEMS</p>
              {cartItems.length === 0 && orderGenerated
                ? <p className="text-gray-400">Items recorded</p>
                : cartItems.map(item => (
                    <div key={item.id} className="flex justify-between">
                      <span className="truncate flex-1 mr-2">{item.name} ×{item.quantity}</span>
                      <span>₦{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))
              }
            </div>
            <div className="border-t border-gray-300 pt-2 flex justify-between font-bold">
              <span>TOTAL</span>
              <span>₦{getCartTotal().toLocaleString()}</span>
            </div>
            <div className="text-center text-gray-400 mt-3 text-[10px]">
              Present this slip at the store. Track at shoroye-store.web.app
            </div>
          </div>

          {/* Success state */}
          {orderGenerated ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-green-700 font-semibold text-sm mb-2">✅ Order placed successfully!</p>
              <div className="flex items-center gap-2 bg-white rounded-lg border border-green-200 px-3 py-2">
                <span className="text-xs font-mono text-gray-700 flex-1 truncate">{generatedOrderId}</span>
                <button onClick={copyOrderId} className="text-gray-400 hover:text-green-600 transition-colors flex-shrink-0">
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-green-600 mt-1.5">Copy this ID to track your order.</p>
            </div>
          ) : (
            <button
              onClick={handlePlaceOrder}
              disabled={isGenerating}
              className="g-btn w-full h-11 rounded-xl text-sm"
            >
              {isGenerating ? 'Placing order…' : `Place Order · ₦${getCartTotal().toLocaleString()}`}
            </button>
          )}

          {/* Export */}
          <div className="flex gap-2">
            <button onClick={handleDownloadAsImage} className="g-btn-outline flex-1 h-9 rounded-xl text-xs">
              <Download className="w-3.5 h-3.5" /> Save
            </button>
            <button onClick={handlePrint} className="g-btn-outline flex-1 h-9 rounded-xl text-xs">
              <Download className="w-3.5 h-3.5" /> Print
            </button>
            <button
              onClick={() => navigator.share?.({ title: "Shoroye's Store", text: `Order ${generatedOrderId}` })}
              className="g-btn-outline flex-1 h-9 rounded-xl text-xs"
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

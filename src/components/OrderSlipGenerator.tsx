import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Download, Share2, CreditCard, Truck } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface OrderSlipGeneratorProps {
  onClose: () => void;
}

type PaymentMethod = 'pay_on_delivery' | 'pay_now';

const OrderSlipGenerator = ({ onClose }: OrderSlipGeneratorProps) => {
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_on_delivery');
  const [isGenerating, setIsGenerating] = useState(false);
  const [orderGenerated, setOrderGenerated] = useState(false);
  const [generatedOrderId, setGeneratedOrderId] = useState('');
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user, addOrder } = useAuth();
  const slipRef = useRef<HTMLDivElement>(null);

  const generateOrderId = () => {
    return `SS-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  };

  const getUserAgent = () => navigator.userAgent;

  const handleGenerateSlip = async () => {
    const name = user?.name || customerName.trim();
    if (!name) {
      toast({
        title: 'Name required',
        description: 'Please enter your name to generate the order slip.',
        variant: 'destructive'
      });
      return;
    }

    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const orderId = generateOrderId();
    setGeneratedOrderId(orderId);

    const orderData = {
      id: orderId,
      customerName: name,
      customerEmail: user?.email || '',
      items: cartItems,
      total: getCartTotal(),
      timestamp: new Date().toISOString(),
      userAgent: getUserAgent(),
      isSignedIn: !!user,
      status: 'pending' as const,
      paymentMethod,
      paymentStatus: paymentMethod === 'pay_now' ? 'paid' as const : 'unpaid' as const
    };

    // Save to global orders list
    const existingOrders = JSON.parse(localStorage.getItem('shoroye-orders') || '[]');
    existingOrders.push(orderData);
    localStorage.setItem('shoroye-orders', JSON.stringify(existingOrders));

    if (user) {
      addOrder(orderData);
    }

    clearCart();
    setIsGenerating(false);
    setOrderGenerated(true);

    toast({
      title: 'Order placed!',
      description: `Order ${orderId} created. Payment: ${paymentMethod === 'pay_now' ? 'Paid online' : 'Pay on delivery'}.`
    });
  };

  const handleDownloadAsImage = async () => {
    if (slipRef.current) {
      try {
        const html2canvas = (await import('html2canvas')).default;
        const canvas = await html2canvas(slipRef.current, {
          backgroundColor: '#ffffff',
          scale: 2,
          useCORS: true
        });
        const link = document.createElement('a');
        link.download = `shoroye-order-${generatedOrderId || 'slip'}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        toast({ title: 'Download started', description: 'Your order slip is downloading.' });
      } catch {
        toast({ title: 'Download failed', description: 'Try the print option instead.', variant: 'destructive' });
      }
    }
  };

  const handlePrint = () => {
    if (slipRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Order Slip – Shoroye's Store</title>
              <style>
                body { font-family: monospace; padding: 20px; margin: 0; background: white; }
                .slip { max-width: 350px; margin: 0 auto; }
                @media print { body { padding: 0; } .slip { max-width: 100%; } }
              </style>
            </head>
            <body>${slipRef.current.innerHTML}</body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  const now = new Date();
  const displayOrderId = generatedOrderId || generateOrderId();
  const displayName = user?.name || customerName || 'N/A';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Checkout</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">

          {/* Customer Name (guest only) */}
          {!user && (
            <div className="space-y-2">
              <Label htmlFor="customerName">Your Full Name</Label>
              <Input
                id="customerName"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your full name"
                disabled={orderGenerated}
              />
            </div>
          )}

          {/* Payment Method */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Payment Method</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => !orderGenerated && setPaymentMethod('pay_on_delivery')}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                  paymentMethod === 'pay_on_delivery'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                } ${orderGenerated ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <Truck className="w-6 h-6" />
                <span className="text-xs font-semibold text-center leading-tight">Pay on Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => !orderGenerated && setPaymentMethod('pay_now')}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                  paymentMethod === 'pay_now'
                    ? 'border-purple-600 bg-purple-50 text-purple-700'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                } ${orderGenerated ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <CreditCard className="w-6 h-6" />
                <span className="text-xs font-semibold text-center leading-tight">Pay While Ordering</span>
              </button>
            </div>
            {paymentMethod === 'pay_now' && !orderGenerated && (
              <p className="text-xs text-purple-600 bg-purple-50 rounded-lg p-3 border border-purple-200">
                💳 You'll present your payment confirmation at the store. Total: <strong>₦{getCartTotal().toLocaleString()}</strong>
              </p>
            )}
            {paymentMethod === 'pay_on_delivery' && !orderGenerated && (
              <p className="text-xs text-blue-600 bg-blue-50 rounded-lg p-3 border border-blue-200">
                🚚 Pay <strong>₦{getCartTotal().toLocaleString()}</strong> when you collect your order at the store.
              </p>
            )}
          </div>

          {/* Order Slip Preview */}
          <div
            ref={slipRef}
            className="bg-white border-2 border-dashed border-gray-300 p-4 text-xs font-mono relative overflow-hidden"
            style={{
              backgroundImage: `repeating-linear-gradient(45deg,transparent,transparent 35px,rgba(0,0,0,0.02) 35px,rgba(0,0,0,0.02) 40px)`
            }}
          >
            {/* Watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
              <div className="text-gray-400 font-bold transform -rotate-45 text-lg">
                Shoroye's Store
              </div>
            </div>

            <div className="relative z-10">
              {/* Header */}
              <div className="text-center border-b border-gray-400 pb-2 mb-3">
                <div className="font-bold text-sm">SHOROYE'S STORE</div>
                <div className="text-xs">Your Favourite Campus Store</div>
                <div className="text-xs">Order Slip</div>
              </div>

              {/* Order Info */}
              <div className="space-y-1 mb-3">
                <div>Order ID: {displayOrderId}</div>
                <div>Date: {now.toLocaleDateString()}</div>
                <div>Time: {now.toLocaleTimeString()}</div>
                <div>Customer: {displayName}</div>
                {user?.email && <div>Email: {user.email}</div>}
                <div>Payment: {paymentMethod === 'pay_now' ? '✅ Paid (Online)' : '🚚 Pay on Delivery'}</div>
                {user && (
                  <div className="flex items-center gap-2 mt-1">
                    <span>Account: Signed In</span>
                    {user.profileImage && (
                      <img src={user.profileImage} alt={user.name} className="w-8 h-8 rounded-full object-cover border" />
                    )}
                  </div>
                )}
              </div>

              {/* Items */}
              <div className="border-t border-gray-400 pt-2 mb-3">
                <div className="font-bold mb-2">ITEMS:</div>
                {cartItems.map(item => (
                  <div key={item.id} className="mb-1">
                    <div className="flex justify-between">
                      <span className="truncate flex-1 mr-2">{item.name}</span>
                      <span>₦{item.price.toLocaleString()}</span>
                    </div>
                    <div className="text-gray-500">Qty: {item.quantity} — Subtotal: ₦{(item.price * item.quantity).toLocaleString()}</div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t border-gray-400 pt-2 mb-3">
                <div className="flex justify-between font-bold">
                  <span>TOTAL:</span>
                  <span>₦{getCartTotal().toLocaleString()}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center text-xs text-gray-600 border-t border-gray-400 pt-2">
                <div>Thank you for shopping with Shoroye!</div>
                <div>Present this slip at the store</div>
                <div className="mt-1">Track your order at the store website</div>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          {!orderGenerated ? (
            <Button
              onClick={handleGenerateSlip}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              size="lg"
            >
              {isGenerating ? 'Placing Order…' : 'Place Order'}
            </Button>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
              <div className="text-green-700 font-semibold text-sm mb-1">✅ Order Placed Successfully!</div>
              <div className="text-green-600 text-xs">Order ID: <span className="font-mono font-bold">{generatedOrderId}</span></div>
              <div className="text-green-600 text-xs mt-1">Track your order using this ID</div>
            </div>
          )}

          {/* Export Buttons */}
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleDownloadAsImage} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Save Image
            </Button>
            <Button variant="outline" onClick={handlePrint} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: "Shoroye's Store Order",
                  text: `Order ${displayOrderId} – Total: ₦${getCartTotal().toLocaleString()}`
                });
              } else {
                toast({ title: 'Share', description: 'Share is not available on this device.' });
              }
            }}
            className="w-full"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share Order
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default OrderSlipGenerator;

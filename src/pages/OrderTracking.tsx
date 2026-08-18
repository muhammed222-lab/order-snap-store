import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Search, Package, CheckCircle, Truck, Store, Clock, ArrowLeft, Star } from 'lucide-react';
import { Order } from '../contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import FeedbackModal from '../components/FeedbackModal';

const statusSteps = [
  { key: 'pending',          label: 'Order Placed',     icon: Clock,        description: 'Your order has been received.' },
  { key: 'confirmed',        label: 'Confirmed',        icon: CheckCircle,  description: 'The store has confirmed your order.' },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck,        description: 'Your order is on the way.' },
  { key: 'delivered',        label: 'Delivered',        icon: Package,      description: 'Order has been delivered to you.' },
  { key: 'completed',        label: 'Completed',        icon: Store,        description: 'Order fully completed. Enjoy!' },
];

const statusIndex = (status: string) =>
  statusSteps.findIndex(s => s.key === status);

const paymentMethodLabel = (method: string) =>
  method === 'pay_now' ? '✅ Paid Online' : '🚚 Pay on Delivery';

const paymentStatusLabel = (status: string) =>
  status === 'paid' ? 'Paid' : 'Unpaid';

const OrderTracking = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const handleSearch = () => {
    if (!orderId.trim()) return;
    const allOrders: Order[] = JSON.parse(localStorage.getItem('shoroye-orders') || '[]');
    const found = allOrders.find(o => o.id === orderId.trim());
    setOrder(found || null);
    setSearched(true);
    if (!found) {
      toast({ title: 'Order not found', description: 'No order found with that ID.', variant: 'destructive' });
    }
  };

  const currentStep = order ? statusIndex(order.status) : -1;

  const handleFeedbackSubmitted = () => {
    // Refresh order from localStorage after feedback
    const allOrders: Order[] = JSON.parse(localStorage.getItem('shoroye-orders') || '[]');
    const updated = allOrders.find(o => o.id === orderId.trim());
    setOrder(updated || null);
    setShowFeedback(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Top Bar */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Store</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Store className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">Shoroye's Store</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Package className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Track Your Order</h1>
          <p className="text-gray-600">Enter your Order ID to see the latest status of your order.</p>
        </div>

        {/* Search */}
        <Card className="mb-8 shadow-lg border-0">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Label htmlFor="trackId" className="text-sm font-medium text-gray-700 mb-1 block">Order ID</Label>
                <Input
                  id="trackId"
                  value={orderId}
                  onChange={e => setOrderId(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder="e.g. SS-1234567890-ABC123DEF"
                  className="h-12 border-2 border-gray-200 focus:border-blue-500"
                />
              </div>
              <Button onClick={handleSearch} className="sm:mt-6 h-12 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Search className="w-4 h-4 mr-2" />
                Track
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Result */}
        {searched && !order && (
          <Card className="border-red-200 bg-red-50 shadow-lg">
            <CardContent className="p-6 text-center">
              <p className="text-red-700 font-semibold">❌ No order found</p>
              <p className="text-red-600 text-sm mt-1">Double-check your Order ID and try again.</p>
            </CardContent>
          </Card>
        )}

        {order && (
          <div className="space-y-6">
            {/* Order Summary Card */}
            <Card className="shadow-lg border-0">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <CardTitle className="text-lg">Order Details</CardTitle>
                  <Badge
                    className={`w-fit ${
                      order.status === 'completed' || order.status === 'delivered'
                        ? 'bg-green-100 text-green-800'
                        : order.status === 'out_for_delivery'
                        ? 'bg-blue-100 text-blue-800'
                        : order.status === 'confirmed'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {statusSteps.find(s => s.key === order.status)?.label || order.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500">Order ID</p>
                    <p className="font-mono font-semibold text-xs break-all">{order.id}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Customer</p>
                    <p className="font-semibold">{order.customerName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Placed On</p>
                    <p className="font-semibold">{new Date(order.timestamp).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Total</p>
                    <p className="font-semibold text-blue-700">₦{order.total.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Payment Method</p>
                    <p className="font-semibold">{paymentMethodLabel(order.paymentMethod)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Payment Status</p>
                    <p className={`font-semibold ${order.paymentStatus === 'paid' ? 'text-green-700' : 'text-orange-600'}`}>
                      {paymentStatusLabel(order.paymentStatus)}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div className="border-t pt-4">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Items Ordered</p>
                  <ul className="space-y-1">
                    {order.items.map((item: any) => (
                      <li key={item.id} className="flex justify-between text-sm">
                        <span className="text-gray-700">{item.name} × {item.quantity}</span>
                        <span className="font-medium">₦{(item.price * item.quantity).toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Status Tracker */}
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="text-lg">Order Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {statusSteps.map((step, index) => {
                    const isCompleted = index <= currentStep;
                    const isCurrent = index === currentStep;
                    const Icon = step.icon;
                    return (
                      <div key={step.key} className="flex gap-4 pb-6 last:pb-0 relative">
                        {/* Vertical connector line */}
                        {index < statusSteps.length - 1 && (
                          <div
                            className={`absolute left-5 top-10 w-0.5 h-full ${
                              index < currentStep ? 'bg-gradient-to-b from-blue-500 to-purple-500' : 'bg-gray-200'
                            }`}
                          />
                        )}
                        {/* Icon */}
                        <div
                          className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-md transition-all ${
                            isCompleted
                              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                              : 'bg-gray-100 text-gray-400'
                          } ${isCurrent ? 'ring-4 ring-blue-200 scale-110' : ''}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        {/* Text */}
                        <div className="flex-1 pt-1">
                          <p className={`font-semibold text-sm ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                            {step.label}
                            {isCurrent && (
                              <span className="ml-2 text-xs font-normal text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                Current
                              </span>
                            )}
                          </p>
                          <p className={`text-xs mt-0.5 ${isCompleted ? 'text-gray-600' : 'text-gray-300'}`}>
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Feedback Section */}
            {(order.status === 'delivered' || order.status === 'completed') && (
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    Feedback & Rating
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {order.feedback ? (
                    <div className="space-y-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star
                            key={star}
                            className={`w-6 h-6 ${star <= order.feedback!.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                          />
                        ))}
                        <span className="ml-2 text-sm text-gray-600 font-medium">{order.feedback.rating}/5</span>
                      </div>
                      {order.feedback.comment && (
                        <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 border">
                          "{order.feedback.comment}"
                        </p>
                      )}
                      <p className="text-xs text-gray-400">
                        Submitted {new Date(order.feedback.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ) : (
                    <div className="text-center py-2">
                      <p className="text-sm text-gray-600 mb-4">
                        Your order is {order.status}! We'd love to hear how it went.
                      </p>
                      <Button
                        onClick={() => setShowFeedback(true)}
                        className="bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white"
                      >
                        <Star className="w-4 h-4 mr-2" />
                        Leave a Review
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>

      {showFeedback && order && (
        <FeedbackModal
          orderId={order.id}
          customerName={order.customerName}
          onClose={() => setShowFeedback(false)}
          onSubmitted={handleFeedbackSubmitted}
        />
      )}
    </div>
  );
};

export default OrderTracking;

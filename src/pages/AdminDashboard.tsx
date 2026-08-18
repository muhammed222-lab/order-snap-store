/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Search, CheckCircle, XCircle, Store, LogOut, Plus, Edit, Trash2,
  Truck, Package, Clock, Star, CreditCard, MessageSquare
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useProducts } from '../contexts/ProductContext';
import ProductForm from '../components/ProductForm';
import { Order } from '../contexts/AuthContext';

const ORDER_STATUSES: { value: Order['status']; label: string; color: string }[] = [
  { value: 'pending',          label: 'Pending',          color: 'bg-yellow-100 text-yellow-800' },
  { value: 'confirmed',        label: 'Confirmed',        color: 'bg-purple-100 text-purple-800' },
  { value: 'out_for_delivery', label: 'Out for Delivery', color: 'bg-blue-100 text-blue-800' },
  { value: 'delivered',        label: 'Delivered',        color: 'bg-teal-100 text-teal-800' },
  { value: 'completed',        label: 'Completed',        color: 'bg-green-100 text-green-800' },
];

const statusColor = (status: string) =>
  ORDER_STATUSES.find(s => s.value === status)?.color || 'bg-gray-100 text-gray-700';

const statusLabel = (status: string) =>
  ORDER_STATUSES.find(s => s.value === status)?.label || status;

const AdminDashboard = () => {
  const [searchOrderId, setSearchOrderId] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchResult, setSearchResult] = useState<Order | null>(null);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'found' | 'fake'>('idle');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const navigate = useNavigate();

  const { products, addProduct, updateProduct, deleteProduct } = useProducts();

  const loadOrders = () => {
    const saved: Order[] = JSON.parse(localStorage.getItem('shoroye-orders') || '[]');
    setOrders(saved);
  };

  useEffect(() => {
    if (!localStorage.getItem('admin-authenticated')) {
      navigate('/admin');
      return;
    }
    loadOrders();
  }, [navigate]);

  const saveOrders = (updated: Order[]) => {
    setOrders(updated);
    localStorage.setItem('shoroye-orders', JSON.stringify(updated));
  };

  const handleLogout = () => {
    localStorage.removeItem('admin-authenticated');
    navigate('/');
  };

  const handleSearchOrder = () => {
    if (!searchOrderId.trim()) return;
    const found = orders.find(o => o.id === searchOrderId.trim());
    if (found) {
      setSearchResult(found);
      setSearchStatus('found');
    } else {
      setSearchResult(null);
      setSearchStatus('fake');
    }
  };

  const handleUpdateStatus = (orderId: string, newStatus: Order['status']) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    saveOrders(updated);
    if (searchResult?.id === orderId) {
      setSearchResult({ ...searchResult, status: newStatus });
    }
    toast({ title: 'Status Updated', description: `Order status changed to "${statusLabel(newStatus)}".` });
  };

  const handleMarkPaymentPaid = (orderId: string) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, paymentStatus: 'paid' as const } : o);
    saveOrders(updated);
    if (searchResult?.id === orderId) {
      setSearchResult({ ...searchResult, paymentStatus: 'paid' });
    }
    toast({ title: 'Payment Marked Paid', description: 'Order payment has been confirmed.' });
  };

  const handleEditProduct = (product: any) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProduct(productId);
      toast({ title: 'Product Deleted', description: 'Product removed from store.' });
    }
  };

  const handleProductSubmit = (productData: any) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, productData);
    } else {
      addProduct(productData);
    }
    setEditingProduct(null);
    setShowProductForm(false);
  };

  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'confirmed');
  const activeOrders = orders.filter(o => o.status === 'out_for_delivery' || o.status === 'delivered');
  const completedOrders = orders.filter(o => o.status === 'completed');
  const feedbackOrders = orders.filter(o => o.feedback);

  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const paidOrders = orders.filter(o => o.paymentStatus === 'paid').length;

  const OrderCard = ({ order, showStatusControl = false }: { order: Order; showStatusControl?: boolean }) => (
    <Card key={order.id} className="border border-gray-100">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
          <div>
            <h3 className="font-semibold">{order.customerName}</h3>
            <p className="text-xs text-gray-500 font-mono">{order.id}</p>
            {order.customerEmail && <p className="text-xs text-gray-500">{order.customerEmail}</p>}
          </div>
          <div className="flex flex-col items-start sm:items-end gap-1">
            <span className="font-bold text-blue-700">₦{order.total.toLocaleString()}</span>
            <Badge className={statusColor(order.status)}>{statusLabel(order.status)}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
          <div>
            <span className="text-gray-400">Date: </span>
            {new Date(order.timestamp).toLocaleString()}
          </div>
          <div>
            <span className="text-gray-400">Items: </span>{order.items.length}
          </div>
          <div>
            <span className="text-gray-400">Payment: </span>
            <span className={order.paymentStatus === 'paid' ? 'text-green-700 font-medium' : 'text-orange-600 font-medium'}>
              {order.paymentMethod === 'pay_now' ? '💳 Online' : '🚚 On Delivery'} — {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
            </span>
          </div>
          <div>
            <span className="text-gray-400">Account: </span>{order.isSignedIn ? 'Signed In' : 'Guest'}
          </div>
        </div>

        {showStatusControl && (
          <div className="space-y-2">
            {/* Status buttons */}
            <div className="flex flex-wrap gap-2">
              {ORDER_STATUSES.map(s => (
                <button
                  key={s.value}
                  onClick={() => handleUpdateStatus(order.id, s.value)}
                  disabled={order.status === s.value}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                    order.status === s.value
                      ? s.color + ' border-transparent cursor-default'
                      : 'border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-700 bg-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {/* Mark payment paid */}
            {order.paymentStatus === 'unpaid' && (
              <Button size="sm" variant="outline" onClick={() => handleMarkPaymentPaid(order.id)} className="text-green-700 border-green-300 hover:bg-green-50">
                <CreditCard className="w-3 h-3 mr-1" /> Mark Payment Received
              </Button>
            )}
          </div>
        )}

        {/* Feedback display */}
        {order.feedback && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1 mb-1">
              {[1,2,3,4,5].map(s => (
                <Star key={s} className={`w-4 h-4 ${s <= order.feedback!.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
              ))}
              <span className="text-xs text-gray-500 ml-1">{order.feedback.rating}/5</span>
            </div>
            {order.feedback.comment && (
              <p className="text-xs text-gray-600 italic">"{order.feedback.comment}"</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="container mx-auto max-w-6xl px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Shoroye's Store — Admin</h1>
              <p className="text-xs text-gray-500">Manage orders, products, and store operations</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => window.open('/', '_blank')} variant="outline" size="sm">
              <Store className="w-4 h-4 mr-1" /> View Store
            </Button>
            <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl px-4 py-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-0 shadow-sm bg-blue-50">
            <CardContent className="p-4 flex items-center gap-3">
              <Clock className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-xs text-blue-600">Pending / Confirmed</p>
                <p className="text-2xl font-bold text-blue-700">{pendingOrders.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-purple-50">
            <CardContent className="p-4 flex items-center gap-3">
              <Truck className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-xs text-purple-600">Active Deliveries</p>
                <p className="text-2xl font-bold text-purple-700">{activeOrders.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-green-50">
            <CardContent className="p-4 flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-xs text-green-600">Completed</p>
                <p className="text-2xl font-bold text-green-700">{completedOrders.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-yellow-50">
            <CardContent className="p-4 flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-yellow-500" />
              <div>
                <p className="text-xs text-yellow-600">Revenue (Completed)</p>
                <p className="text-lg font-bold text-yellow-700">₦{totalRevenue.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="verify" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 gap-1 h-auto flex-wrap">
            <TabsTrigger value="verify" className="text-xs">Verify Orders</TabsTrigger>
            <TabsTrigger value="pending" className="text-xs">Pending ({pendingOrders.length})</TabsTrigger>
            <TabsTrigger value="active" className="text-xs">Active ({activeOrders.length})</TabsTrigger>
            <TabsTrigger value="completed" className="text-xs">Completed ({completedOrders.length})</TabsTrigger>
            <TabsTrigger value="feedback" className="text-xs">Feedback ({feedbackOrders.length})</TabsTrigger>
            <TabsTrigger value="products" className="text-xs">Products ({products.length})</TabsTrigger>
          </TabsList>

          {/* Verify Tab */}
          <TabsContent value="verify">
            <Card>
              <CardHeader>
                <CardTitle>Order Verification &amp; Management</CardTitle>
                <p className="text-sm text-gray-500">Search an Order ID to verify, update status, or confirm payment.</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col md:flex-row gap-2">
                  <div className="flex-1">
                    <Label htmlFor="orderId">Order ID</Label>
                    <Input
                      id="orderId"
                      value={searchOrderId}
                      onChange={e => setSearchOrderId(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSearchOrder()}
                      placeholder="SS-1234567890-ABC123DEF"
                    />
                  </div>
                  <Button onClick={handleSearchOrder} className="md:mt-6">
                    <Search className="w-4 h-4 mr-2" />Verify
                  </Button>
                </div>

                {searchStatus === 'found' && searchResult && (
                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-semibold text-green-800">✅ Valid Order Found</span>
                      </div>
                      <OrderCard order={searchResult} showStatusControl={true} />
                    </CardContent>
                  </Card>
                )}

                {searchStatus === 'fake' && (
                  <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-4 flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-600" />
                      <div>
                        <p className="font-semibold text-red-800">❌ Fake Order – Not from our store</p>
                        <p className="text-red-700 text-sm">This Order ID does not exist in our system.</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pending Tab */}
          <TabsContent value="pending">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Pending &amp; Confirmed Orders</h2>
              {pendingOrders.length === 0 ? (
                <Card><CardContent className="py-10 text-center text-gray-400">No pending orders.</CardContent></Card>
              ) : (
                pendingOrders.map(order => <OrderCard key={order.id} order={order} showStatusControl={true} />)
              )}
            </div>
          </TabsContent>

          {/* Active Deliveries Tab */}
          <TabsContent value="active">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Active Deliveries</h2>
              {activeOrders.length === 0 ? (
                <Card><CardContent className="py-10 text-center text-gray-400">No active deliveries.</CardContent></Card>
              ) : (
                activeOrders.map(order => <OrderCard key={order.id} order={order} showStatusControl={true} />)
              )}
            </div>
          </TabsContent>

          {/* Completed Tab */}
          <TabsContent value="completed">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Completed Orders</h2>
              {completedOrders.length === 0 ? (
                <Card><CardContent className="py-10 text-center text-gray-400">No completed orders yet.</CardContent></Card>
              ) : (
                completedOrders.map(order => <OrderCard key={order.id} order={order} />)
              )}
            </div>
          </TabsContent>

          {/* Feedback Tab */}
          <TabsContent value="feedback">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-yellow-500" />
                Customer Feedback &amp; Reviews
              </h2>
              {feedbackOrders.length === 0 ? (
                <Card><CardContent className="py-10 text-center text-gray-400">No feedback submitted yet.</CardContent></Card>
              ) : (
                <>
                  {/* Average rating summary */}
                  <Card className="border-0 bg-yellow-50 shadow-sm">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-3xl font-bold text-yellow-600">
                          {(feedbackOrders.reduce((s, o) => s + (o.feedback?.rating || 0), 0) / feedbackOrders.length).toFixed(1)}
                        </p>
                        <p className="text-xs text-yellow-700">avg rating</p>
                      </div>
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} className={`w-6 h-6 ${
                            s <= Math.round(feedbackOrders.reduce((sum, o) => sum + (o.feedback?.rating || 0), 0) / feedbackOrders.length)
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                          }`} />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600">{feedbackOrders.length} review{feedbackOrders.length !== 1 ? 's' : ''}</p>
                    </CardContent>
                  </Card>
                  {feedbackOrders.map(order => (
                    <Card key={order.id} className="border border-gray-100">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold">{order.customerName}</p>
                            <p className="text-xs text-gray-400 font-mono">{order.id}</p>
                          </div>
                          <Badge className={statusColor(order.status)}>{statusLabel(order.status)}</Badge>
                        </div>
                        <div className="flex gap-1 mb-2">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} className={`w-5 h-5 ${s <= order.feedback!.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                          ))}
                          <span className="text-sm text-gray-500 ml-1">{order.feedback!.rating}/5</span>
                        </div>
                        {order.feedback!.comment && (
                          <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 border italic">
                            "{order.feedback!.comment}"
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(order.feedback!.submittedAt).toLocaleString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </>
              )}
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <CardTitle>Product Management</CardTitle>
                <Button onClick={() => { setEditingProduct(null); setShowProductForm(true); }}>
                  <Plus className="w-4 h-4 mr-2" />Add Product
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map(product => (
                    <Card key={product.id} className="overflow-hidden border border-gray-100">
                      <div className="aspect-square overflow-hidden">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <CardContent className="p-3">
                        <h3 className="font-semibold text-sm mb-0.5">{product.name}</h3>
                        <p className="text-xs text-gray-500 mb-1">{product.category}</p>
                        <p className="font-bold text-blue-600 mb-2">₦{product.price.toLocaleString()}</p>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => handleEditProduct(product)} className="flex-1">
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDeleteProduct(product.id)} className="flex-1 text-red-600 hover:text-red-700">
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {showProductForm && (
        <ProductForm
          product={editingProduct}
          onSubmit={handleProductSubmit}
          onClose={() => { setShowProductForm(false); setEditingProduct(null); }}
          title={editingProduct ? 'Edit Product' : 'Add New Product'}
        />
      )}
    </div>
  );
};

export default AdminDashboard;

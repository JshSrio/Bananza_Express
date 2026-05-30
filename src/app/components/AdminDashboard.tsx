import { useState, useEffect } from 'react';
import { Package, Clock, Truck, CheckCircle, X, User, Phone, MapPin, Plus, Trash2, Bike, UserCheck } from 'lucide-react';

export interface Rider {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
  isAvailable: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  zipCode: string;
  items: Array<{
    sauce: string;
    saucePrice: number;
    drink: string;
    drinkSize: string;
    drinkPrice: number;
    quantity: number;
    totalPrice: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  tax?: number;
  total: number;
  paymentMethod: 'card' | 'cash';
  status: 'pending' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled';
  orderTime: Date;
  estimatedDelivery: Date;
  assignedRider?: {
    id: string;
    name: string;
    phone: string;
    vehicle: string;
    plate: string;
  };
}

interface AdminDashboardProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: Order['status'], riderToAssign?: Rider) => void;
  onDeleteOrder: (orderId: string) => void;
  onLogout: () => void;
}

const RIDERS_KEY = 'bananza_riders';

const defaultRiders: Rider[] = [
  { id: 'r1', name: 'Juan dela Cruz', phone: '+63 912 345 6789', vehicle: 'Motorcycle', plate: 'ABC 1234', isAvailable: true },
  { id: 'r2', name: 'Maria Santos', phone: '+63 917 654 3210', vehicle: 'Motorcycle', plate: 'XYZ 5678', isAvailable: true },
];

export default function AdminDashboard({ orders, onUpdateOrderStatus, onDeleteOrder, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'riders'>('orders');
  const [selectedStatus, setSelectedStatus] = useState<'all' | Order['status']>('all');
  const [riders, setRiders] = useState<Rider[]>(() => {
    const stored = localStorage.getItem(RIDERS_KEY);
    return stored ? JSON.parse(stored) : defaultRiders;
  });
  const [assignModal, setAssignModal] = useState<{ open: boolean; orderId: string | null }>({ open: false, orderId: null });
  const [addRiderModal, setAddRiderModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [newRider, setNewRider] = useState({ name: '', phone: '', vehicle: 'Motorcycle', plate: '' });

  useEffect(() => {
    localStorage.setItem(RIDERS_KEY, JSON.stringify(riders));
  }, [riders]);

  const saveOrdersToStorage = (updatedOrders: Order[]) => {
    localStorage.setItem('fillet_orders', JSON.stringify(updatedOrders));
  };

  const handleAcceptOrder = (orderId: string) => {
    onUpdateOrderStatus(orderId, 'preparing');
  };

  const handleAssignRider = (rider: Rider) => {
    if (!assignModal.orderId) return;
    const stored = localStorage.getItem('fillet_orders');
    if (stored) {
      const allOrders: Order[] = JSON.parse(stored);
      const updated = allOrders.map(o =>
        o.id === assignModal.orderId
          ? { ...o, assignedRider: { id: rider.id, name: rider.name, phone: rider.phone, vehicle: rider.vehicle, plate: rider.plate } }
          : o
      );
      saveOrdersToStorage(updated);
    }
    setRiders(prev => prev.map(r => r.id === rider.id ? { ...r, isAvailable: false } : r));
    setAssignModal({ open: false, orderId: null });
  };

  const handleMarkDelivered = (orderId: string) => {
    const stored = localStorage.getItem('fillet_orders');
    if (stored) {
      const allOrders: Order[] = JSON.parse(stored);
      const order = allOrders.find(o => o.id === orderId);
      if (order?.assignedRider) {
        setRiders(prev => prev.map(r => r.id === order.assignedRider!.id ? { ...r, isAvailable: true } : r));
      }
    }
    onUpdateOrderStatus(orderId, 'delivered');
  };

  const handleCancelOrder = (orderId: string) => {
    const stored = localStorage.getItem('fillet_orders');
    if (stored) {
      const allOrders: Order[] = JSON.parse(stored);
      const order = allOrders.find(o => o.id === orderId);
      if (order?.assignedRider) {
        setRiders(prev => prev.map(r => r.id === order.assignedRider!.id ? { ...r, isAvailable: true } : r));
      }
    }
    onUpdateOrderStatus(orderId, 'cancelled');
  };

  const handleAddRider = () => {
    if (!newRider.name || !newRider.phone || !newRider.plate) return;
    const rider: Rider = {
      id: 'r' + Date.now(),
      ...newRider,
      isAvailable: true,
    };
    setRiders(prev => [...prev, rider]);
    setNewRider({ name: '', phone: '', vehicle: 'Motorcycle', plate: '' });
    setAddRiderModal(false);
  };

  const handleDeleteRider = (riderId: string) => {
    setRiders(prev => prev.filter(r => r.id !== riderId));
  };

  const handleToggleAvailability = (riderId: string) => {
    setRiders(prev => prev.map(r => r.id === riderId ? { ...r, isAvailable: !r.isAvailable } : r));
  };

  const filteredOrders = selectedStatus === 'all'
    ? orders
    : orders.filter(order => order.status === selectedStatus);

  const stats = {
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    outForDelivery: orders.filter(o => o.status === 'out-for-delivery').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  const availableRiders = riders.filter(r => r.isAvailable);

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'preparing': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'out-for-delivery': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'delivered': return 'bg-green-50 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'preparing': return <Package className="w-4 h-4" />;
      case 'out-for-delivery': return <Truck className="w-4 h-4" />;
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <X className="w-4 h-4" />;
    }
  };

  const formatTime = (date: Date) =>
    new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const getAssignedRider = (order: Order) => {
    if (!order.assignedRider) return null;
    return order.assignedRider;
  };

  return (
    <div className="min-h-screen" style={{ background: '#F2F2F7' }}>
      {/* Header */}
      <header style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(0,0,0,0.08)' }} className="sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#007AFF] rounded-2xl flex items-center justify-center shadow-sm">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 style={{ fontFamily: 'SF Pro Display, -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: 700, fontSize: '1.2rem', letterSpacing: '-0.02em', color: '#1C1C1E', margin: 0 }}>
                Bananza Express
              </h1>
              <p style={{ fontSize: '0.75rem', color: '#8E8E93', margin: 0 }}>Admin Dashboard</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{ background: 'rgba(0,0,0,0.06)', color: '#1C1C1E' }}
          >
← Customer App
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Pending', value: stats.pending, icon: <Clock className="w-5 h-5" />, color: '#FF9500' },
            { label: 'Preparing', value: stats.preparing, icon: <Package className="w-5 h-5" />, color: '#007AFF' },
            { label: 'Out for Delivery', value: stats.outForDelivery, icon: <Truck className="w-5 h-5" />, color: '#AF52DE' },
            { label: 'Delivered', value: stats.delivered, icon: <CheckCircle className="w-5 h-5" />, color: '#34C759' },
          ].map(stat => (
            <div key={stat.label} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <div className="flex items-center gap-2 mb-2" style={{ color: stat.color }}>
                {stat.icon}
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{stat.label}</span>
              </div>
              <p style={{ fontFamily: 'SF Mono, monospace', fontSize: '1.75rem', fontWeight: 700, color: '#1C1C1E', margin: 0 }}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Main Tabs */}
        <div className="flex gap-2 mb-6">
          {(['orders', 'riders'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm transition-all capitalize"
              style={{
                background: activeTab === tab ? '#007AFF' : 'rgba(255,255,255,0.95)',
                color: activeTab === tab ? 'white' : '#1C1C1E',
                boxShadow: activeTab === tab ? '0 4px 12px rgba(0,122,255,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
              }}
            >
              {tab === 'orders' ? `Orders (${orders.length})` : `Riders (${riders.length})`}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <>
            {/* Status Filter */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
              {[
                { key: 'all', label: `All (${orders.length})` },
                { key: 'pending', label: `Pending (${stats.pending})` },
                { key: 'preparing', label: `Preparing (${stats.preparing})` },
                { key: 'out-for-delivery', label: `Out for Delivery (${stats.outForDelivery})` },
                { key: 'delivered', label: `Delivered (${stats.delivered})` },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setSelectedStatus(f.key as typeof selectedStatus)}
                  className="px-3 py-1.5 rounded-lg whitespace-nowrap text-sm font-medium transition-all"
                  style={{
                    background: selectedStatus === f.key ? 'rgba(0,122,255,0.12)' : 'rgba(255,255,255,0.8)',
                    color: selectedStatus === f.key ? '#007AFF' : '#8E8E93',
                    border: selectedStatus === f.key ? '1px solid rgba(0,122,255,0.3)' : '1px solid transparent',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Orders List */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="rounded-2xl p-12 text-center" style={{ background: 'rgba(255,255,255,0.95)' }}>
                  <Package className="w-12 h-12 mx-auto mb-3" style={{ color: '#8E8E93' }} />
                  <p style={{ color: '#8E8E93' }}>No orders found</p>
                </div>
              ) : (
                filteredOrders.map(order => {
                  const assignedRider = getAssignedRider(order);
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl overflow-hidden"
                      style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
                    >
                      {/* Order Header */}
                      <div className="p-4 sm:p-5 border-b" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <span style={{ fontFamily: 'SF Mono, monospace', fontWeight: 700, fontSize: '0.95rem', color: '#1C1C1E' }}>
                                {order.orderNumber}
                              </span>
                              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 ${getStatusColor(order.status)}`}>
                                {getStatusIcon(order.status)}
                                {order.status === 'pending' ? 'Awaiting Acceptance' :
                                  order.status === 'preparing' ? 'Order Accepted / Preparing' :
                                  order.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </span>
                            </div>
                            <div className="space-y-1" style={{ fontSize: '0.85rem', color: '#8E8E93' }}>
                              <p className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" />{order.customerName}</p>
                              <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{order.customerPhone}</p>
                              <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{order.deliveryAddress}, {order.city} {order.zipCode}</p>
                              <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{formatDate(order.orderTime)} at {formatTime(order.orderTime)}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p style={{ fontFamily: 'SF Mono, monospace', fontSize: '1.25rem', fontWeight: 700, color: '#1C1C1E' }}>
                              ₱{order.total.toFixed(2)}
                            </p>
                            <p style={{ fontSize: '0.8rem', color: '#8E8E93' }}>
                              {order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="px-4 sm:px-5 py-3" style={{ background: 'rgba(0,0,0,0.02)' }}>
                        <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#8E8E93', marginBottom: '0.5rem' }}>ORDER ITEMS</p>
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} style={{ fontSize: '0.85rem' }}>
                              <div className="flex justify-between">
                                <span style={{ fontWeight: 600 }}>🍽️ Fillet with Rice × {item.quantity}</span>
                                <span style={{ fontFamily: 'SF Mono, monospace' }}>₱{(item.totalPrice * item.quantity).toFixed(2)}</span>
                              </div>
                              <div style={{ fontSize: '0.75rem', color: '#8E8E93', paddingLeft: '1rem' }}>
                                <div className="flex justify-between"><span>• Sauce: {item.sauce}</span><span style={{ fontFamily: 'SF Mono, monospace' }}>₱{item.saucePrice.toFixed(2)}</span></div>
                                <div className="flex justify-between"><span>• Drink: {item.drink} ({item.drinkSize})</span><span style={{ fontFamily: 'SF Mono, monospace' }}>₱{item.drinkPrice.toFixed(2)}</span></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Assigned Rider Info */}
                      {assignedRider && (
                        <div className="px-4 sm:px-5 py-3 flex items-center gap-3" style={{ background: 'rgba(52,199,89,0.06)', borderTop: '1px solid rgba(52,199,89,0.15)' }}>
                          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: '#34C759' }}>
                            <Bike className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1C1C1E' }}>{assignedRider.name}</p>
                            <p style={{ fontSize: '0.75rem', color: '#8E8E93' }}>{assignedRider.vehicle} · {assignedRider.plate} · {assignedRider.phone}</p>
                          </div>
                          <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#34C759', background: 'rgba(52,199,89,0.12)', padding: '2px 8px', borderRadius: '999px' }}>Assigned</span>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="p-4 sm:p-5 flex flex-wrap gap-2">
                        {order.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleAcceptOrder(order.id)}
                              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                              style={{ background: '#007AFF', color: 'white', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' }}
                            >
                              <CheckCircle className="w-4 h-4" />
                              Accept Order
                            </button>
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                              style={{ background: 'rgba(255,59,48,0.1)', color: '#FF3B30' }}
                            >
                              Cancel Order
                            </button>
                          </>
                        )}

                        {(order.status === 'preparing' || order.status === 'out-for-delivery') && !assignedRider && (
                          <button
                            onClick={() => setAssignModal({ open: true, orderId: order.id })}
                            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                            style={{ background: 'rgba(88,86,214,0.1)', color: '#5856D6' }}
                          >
                            <UserCheck className="w-4 h-4" />
                            Assign Rider
                          </button>
                        )}

                        {order.status === 'preparing' && assignedRider && (
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'out-for-delivery')}
                            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                            style={{ background: 'rgba(88,86,214,0.1)', color: '#5856D6' }}
                          >
                            <Truck className="w-4 h-4" />
                            Send Out for Delivery
                          </button>
                        )}

                        {order.status === 'out-for-delivery' && (
                          <button
                            onClick={() => handleMarkDelivered(order.id)}
                            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                            style={{ background: 'rgba(52,199,89,0.1)', color: '#34C759' }}
                          >
                            <CheckCircle className="w-4 h-4" />
                            Mark as Delivered
                          </button>
                        )}

                        {(order.status === 'delivered' || order.status === 'cancelled') && (
                          <>
                            <span className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2"
                              style={{ background: order.status === 'delivered' ? 'rgba(52,199,89,0.1)' : 'rgba(255,59,48,0.1)', color: order.status === 'delivered' ? '#34C759' : '#FF3B30' }}>
                              {order.status === 'delivered' ? <CheckCircle className="w-4 h-4" /> : <X className="w-4 h-4" />}
                              {order.status === 'delivered' ? 'Completed' : 'Cancelled'}
                            </span>
                            <button
                              onClick={() => setDeleteConfirm(order.id)}
                              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ml-auto"
                              style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete Order
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* Riders Tab */}
        {activeTab === 'riders' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p style={{ fontSize: '0.9rem', color: '#8E8E93', fontWeight: 600 }}>
                {availableRiders.length} of {riders.length} riders available
              </p>
              <button
                onClick={() => setAddRiderModal(true)}
                className="px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                style={{ background: '#007AFF', color: 'white', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' }}
              >
                <Plus className="w-4 h-4" />
                Add Rider
              </button>
            </div>

            <div className="space-y-3">
              {riders.length === 0 ? (
                <div className="rounded-2xl p-12 text-center" style={{ background: 'rgba(255,255,255,0.95)' }}>
                  <Bike className="w-12 h-12 mx-auto mb-3" style={{ color: '#8E8E93' }} />
                  <p style={{ color: '#8E8E93' }}>No riders added yet</p>
                </div>
              ) : (
                riders.map(rider => (
                  <div key={rider.id} className="rounded-2xl p-4 flex items-center gap-4"
                    style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                    <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: rider.isAvailable ? 'rgba(52,199,89,0.15)' : 'rgba(142,142,147,0.15)' }}>
                      <Bike className="w-6 h-6" style={{ color: rider.isAvailable ? '#34C759' : '#8E8E93' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1C1C1E' }}>{rider.name}</p>
                      <p style={{ fontSize: '0.8rem', color: '#8E8E93' }}>{rider.phone}</p>
                      <p style={{ fontSize: '0.8rem', color: '#8E8E93' }}>{rider.vehicle} · {rider.plate}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleToggleAvailability(rider.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                        style={{
                          background: rider.isAvailable ? 'rgba(52,199,89,0.12)' : 'rgba(142,142,147,0.12)',
                          color: rider.isAvailable ? '#34C759' : '#8E8E93',
                        }}
                      >
                        {rider.isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                      <button
                        onClick={() => handleDeleteRider(rider.id)}
                        className="p-2 rounded-xl transition-all"
                        style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Assign Rider Modal */}
      {assignModal.open && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
            onClick={() => setAssignModal({ open: false, orderId: null })} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md z-50 rounded-2xl overflow-hidden flex flex-col"
            style={{ background: 'rgba(255,255,255,0.98)', boxShadow: '0 24px 64px rgba(0,0,0,0.2)', maxHeight: '80vh' }}>
            <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1C1C1E', margin: 0 }}>Assign Rider</h3>
                <p style={{ fontSize: '0.8rem', color: '#8E8E93', margin: 0 }}>Select an available rider for this order</p>
              </div>
              <button onClick={() => setAssignModal({ open: false, orderId: null })}
                className="p-2 rounded-xl transition-all" style={{ background: 'rgba(0,0,0,0.06)' }}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {availableRiders.length === 0 ? (
                <div className="text-center py-8">
                  <Bike className="w-10 h-10 mx-auto mb-2" style={{ color: '#8E8E93' }} />
                  <p style={{ color: '#8E8E93', fontSize: '0.9rem' }}>No riders available right now</p>
                  <p style={{ color: '#8E8E93', fontSize: '0.8rem' }}>Add or mark a rider as available in the Riders tab</p>
                </div>
              ) : (
                availableRiders.map(rider => (
                  <button
                    key={rider.id}
                    onClick={() => handleAssignRider(rider)}
                    className="w-full rounded-xl p-4 flex items-center gap-3 text-left transition-all"
                    style={{ background: 'rgba(0,122,255,0.04)', border: '1.5px solid rgba(0,122,255,0.12)' }}
                  >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(52,199,89,0.15)' }}>
                      <Bike className="w-5 h-5" style={{ color: '#34C759' }} />
                    </div>
                    <div className="flex-1">
                      <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1C1C1E' }}>{rider.name}</p>
                      <p style={{ fontSize: '0.78rem', color: '#8E8E93' }}>{rider.phone}</p>
                      <p style={{ fontSize: '0.78rem', color: '#8E8E93' }}>{rider.vehicle} · {rider.plate}</p>
                    </div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#34C759', background: 'rgba(52,199,89,0.12)', padding: '3px 10px', borderRadius: '999px' }}>Available</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Add Rider Modal */}
      {addRiderModal && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
            onClick={() => setAddRiderModal(false)} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md z-50 rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.98)', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1C1C1E', margin: 0 }}>Add New Rider</h3>
              <button onClick={() => setAddRiderModal(false)} className="p-2 rounded-xl transition-all" style={{ background: 'rgba(0,0,0,0.06)' }}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {[
                { label: 'Full Name', key: 'name', placeholder: 'Juan dela Cruz', type: 'text' },
                { label: 'Phone Number', key: 'phone', placeholder: '+63 912 345 6789', type: 'tel' },
                { label: 'Plate Number', key: 'plate', placeholder: 'ABC 1234', type: 'text' },
              ].map(field => (
                <div key={field.key}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#3C3C43', display: 'block', marginBottom: '0.4rem' }}>{field.label}</label>
                  <input
                    type={field.type}
                    value={newRider[field.key as keyof typeof newRider]}
                    onChange={e => setNewRider(prev => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full px-4 py-3 rounded-xl outline-none transition-all"
                    style={{ border: '1.5px solid rgba(0,0,0,0.1)', fontSize: '0.9rem', background: 'rgba(0,0,0,0.02)' }}
                  />
                </div>
              ))}
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#3C3C43', display: 'block', marginBottom: '0.4rem' }}>Vehicle Type</label>
                <select
                  value={newRider.vehicle}
                  onChange={e => setNewRider(prev => ({ ...prev, vehicle: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl outline-none transition-all"
                  style={{ border: '1.5px solid rgba(0,0,0,0.1)', fontSize: '0.9rem', background: 'rgba(0,0,0,0.02)' }}
                >
                  <option>Motorcycle</option>
                  <option>Bicycle</option>
                  <option>E-Bike</option>
                  <option>Scooter</option>
                </select>
              </div>
              <button
                onClick={handleAddRider}
                disabled={!newRider.name || !newRider.phone || !newRider.plate}
                className="w-full py-3 rounded-xl font-semibold text-sm transition-all mt-2"
                style={{
                  background: newRider.name && newRider.phone && newRider.plate ? '#007AFF' : 'rgba(0,0,0,0.08)',
                  color: newRider.name && newRider.phone && newRider.plate ? 'white' : '#8E8E93',
                  boxShadow: newRider.name && newRider.phone && newRider.plate ? '0 4px 12px rgba(0,122,255,0.3)' : 'none',
                }}
              >
                Add Rider
              </button>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-sm z-50 rounded-2xl p-6 text-center"
            style={{ background: 'rgba(255,255,255,0.98)', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(255,59,48,0.1)' }}>
              <Trash2 className="w-7 h-7" style={{ color: '#FF3B30' }} />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1C1C1E', marginBottom: '0.5rem' }}>Delete Order?</h3>
            <p style={{ fontSize: '0.875rem', color: '#8E8E93', marginBottom: '1.5rem' }}>This will permanently remove the order from the dashboard. This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 rounded-xl font-semibold text-sm"
                style={{ background: 'rgba(0,0,0,0.06)', color: '#1C1C1E' }}
              >
                Cancel
              </button>
              <button
                onClick={() => { onDeleteOrder(deleteConfirm); setDeleteConfirm(null); }}
                className="flex-1 py-3 rounded-xl font-semibold text-sm"
                style={{ background: '#FF3B30', color: 'white', boxShadow: '0 4px 12px rgba(255,59,48,0.3)' }}
              >
                Delete
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

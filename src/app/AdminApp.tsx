import { useState, useEffect } from 'react';
import { Package, Clock, Truck, CheckCircle, X, User, Phone, MapPin, Trash2, Bike, UserCheck, Plus } from 'lucide-react';

const STORAGE_KEY = 'fillet_orders';
const RIDERS_KEY = 'bananza_riders';

interface OrderItem {
  sauce: string;
  saucePrice: number;
  drink: string;
  drinkSize: string;
  drinkPrice: number;
  quantity: number;
  totalPrice: number;
}

interface AssignedRider {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  zipCode: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'card' | 'cash';
  status: 'pending' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled';
  orderTime: string;
  assignedRider?: AssignedRider;
}

interface Rider {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
  isAvailable: boolean;
}

const defaultRiders: Rider[] = [
  { id: 'r1', name: 'Juan dela Cruz', phone: '+63 912 345 6789', vehicle: 'Motorcycle', plate: 'ABC 1234', isAvailable: true },
  { id: 'r2', name: 'Maria Santos', phone: '+63 917 654 3210', vehicle: 'Motorcycle', plate: 'XYZ 5678', isAvailable: true },
];

function getOrders(): Order[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function saveOrders(orders: Order[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}
function getRiders(): Rider[] {
  try { return JSON.parse(localStorage.getItem(RIDERS_KEY) || 'null') || defaultRiders; } catch { return defaultRiders; }
}
function saveRiders(riders: Rider[]) {
  localStorage.setItem(RIDERS_KEY, JSON.stringify(riders));
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtTime(d: string) {
  return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const STATUS_CONFIG = {
  pending:           { label: 'Pending',           icon: '⏳', bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-200' },
  preparing:         { label: 'Preparing',          icon: '👨‍🍳', bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200' },
  'out-for-delivery':{ label: 'Out for Delivery',   icon: '🏍️', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  delivered:         { label: 'Delivered',          icon: '✅', bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
  cancelled:         { label: 'Cancelled',          icon: '❌', bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200' },
};

export default function AdminApp() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [riders, setRiders] = useState<Rider[]>(getRiders());
  const [filter, setFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'orders' | 'riders'>('orders');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [addRiderOpen, setAddRiderOpen] = useState(false);
  const [newRider, setNewRider] = useState({ name: '', phone: '', vehicle: 'Motorcycle', plate: '' });
  const [lastRefresh, setLastRefresh] = useState(Date.now());

  useEffect(() => {
    const load = () => { setOrders(getOrders()); setLastRefresh(Date.now()); };
    load();
    const interval = setInterval(load, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => { saveRiders(riders); }, [riders]);

  const updateStatus = (orderId: string, status: Order['status']) => {
    const updated = getOrders().map(o => o.id === orderId ? { ...o, status } : o);
    saveOrders(updated);
    setOrders(updated);
  };

  const assignRider = (orderId: string, rider: Rider) => {
    const updated = getOrders().map(o =>
      o.id === orderId ? { ...o, assignedRider: { id: rider.id, name: rider.name, phone: rider.phone, vehicle: rider.vehicle, plate: rider.plate } } : o
    );
    saveOrders(updated);
    setOrders(updated);
    setRiders(prev => prev.map(r => r.id === rider.id ? { ...r, isAvailable: false } : r));
  };

  const markDelivered = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order?.assignedRider) {
      setRiders(prev => prev.map(r => r.id === order.assignedRider!.id ? { ...r, isAvailable: true } : r));
    }
    updateStatus(orderId, 'delivered');
  };

  const cancelOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order?.assignedRider) {
      setRiders(prev => prev.map(r => r.id === order.assignedRider!.id ? { ...r, isAvailable: true } : r));
    }
    updateStatus(orderId, 'cancelled');
  };

  const deleteOrder = (orderId: string) => {
    const updated = getOrders().filter(o => o.id !== orderId);
    saveOrders(updated);
    setOrders(updated);
    setDeleteConfirm(null);
  };

  const addRider = () => {
    if (!newRider.name || !newRider.phone || !newRider.plate) return;
    setRiders(prev => [...prev, { id: 'r' + Date.now(), ...newRider, isAvailable: true }]);
    setNewRider({ name: '', phone: '', vehicle: 'Motorcycle', plate: '' });
    setAddRiderOpen(false);
  };

  const stats = {
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    outForDelivery: orders.filter(o => o.status === 'out-for-delivery').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);
  const availableRiders = riders.filter(r => r.isAvailable);
  const ago = Math.round((Date.now() - lastRefresh) / 1000);

  return (
    <div className="min-h-screen" style={{ background: '#F2F2F7' }}>
      {/* Header */}
      <header className="sticky top-0 z-40" style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-2xl flex items-center justify-center text-xl">🚚</div>
            <div>
              <h1 className="font-bold text-lg leading-tight" style={{ letterSpacing: '-0.02em' }}>Bananza Express</h1>
              <p className="text-xs" style={{ color: '#8E8E93' }}>Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full" style={{ background: 'rgba(52,199,89,0.12)', color: '#34C759' }}>
              ● Live · {ago}s ago
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Pending', value: stats.pending, icon: <Clock className="w-5 h-5" />, color: '#FF9500' },
            { label: 'Preparing', value: stats.preparing, icon: <Package className="w-5 h-5" />, color: '#007AFF' },
            { label: 'Out for Delivery', value: stats.outForDelivery, icon: <Truck className="w-5 h-5" />, color: '#AF52DE' },
            { label: 'Delivered', value: stats.delivered, icon: <CheckCircle className="w-5 h-5" />, color: '#34C759' },
          ].map(s => (
            <div key={s.label} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <div className="flex items-center gap-2 mb-2" style={{ color: s.color }}>{s.icon}<span className="text-xs font-semibold">{s.label}</span></div>
              <p className="text-3xl font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(['orders', 'riders'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm capitalize transition-all"
              style={{ background: activeTab === tab ? '#007AFF' : 'rgba(255,255,255,0.95)', color: activeTab === tab ? 'white' : '#1C1C1E', boxShadow: activeTab === tab ? '0 4px 12px rgba(0,122,255,0.3)' : '0 2px 8px rgba(0,0,0,0.06)' }}>
              {tab === 'orders' ? `Orders (${orders.length})` : `Riders (${riders.length})`}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Filter */}
            <div className="flex gap-2 flex-wrap">
              {[
                { key: 'all', label: `All (${orders.length})` },
                { key: 'pending', label: `Pending (${stats.pending})` },
                { key: 'preparing', label: `Preparing (${stats.preparing})` },
                { key: 'out-for-delivery', label: `Delivery (${stats.outForDelivery})` },
                { key: 'delivered', label: `Delivered (${stats.delivered})` },
              ].map(f => (
                <button key={f.key} onClick={() => setFilter(f.key)}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap"
                  style={{ background: filter === f.key ? 'rgba(0,122,255,0.12)' : 'rgba(255,255,255,0.9)', color: filter === f.key ? '#007AFF' : '#8E8E93', border: filter === f.key ? '1px solid rgba(0,122,255,0.3)' : '1px solid transparent' }}>
                  {f.label}
                </button>
              ))}
            </div>

            {/* Order Cards */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl p-16 text-center" style={{ background: 'rgba(255,255,255,0.95)' }}>
                <Package className="w-12 h-12 mx-auto mb-3" style={{ color: '#8E8E93' }} />
                <p style={{ color: '#8E8E93' }}>No orders</p>
              </div>
            ) : filteredOrders.map(order => {
              const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
              const rider = order.assignedRider;
              return (
                <div key={order.id} className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                  {/* Order Head */}
                  <div className="p-4 sm:p-5 border-b" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                    <div className="flex flex-wrap gap-3 justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap mb-2">
                          <span className="font-bold text-base" style={{ fontVariantNumeric: 'tabular-nums' }}>{order.orderNumber}</span>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                            {cfg.icon} {cfg.label}
                          </span>
                        </div>
                        <div className="space-y-1" style={{ fontSize: '0.82rem', color: '#8E8E93' }}>
                          <p className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" />{order.customerName}</p>
                          <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{order.customerPhone}</p>
                          <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{order.deliveryAddress}, {order.city}</p>
                          <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{fmtDate(order.orderTime)} at {fmtTime(order.orderTime)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>₱{order.total.toFixed(2)}</p>
                        <p className="text-xs" style={{ color: '#8E8E93' }}>{order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="px-4 sm:px-5 py-3" style={{ background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                    <p className="text-xs font-bold mb-2" style={{ color: '#8E8E93', letterSpacing: '0.05em' }}>ORDER ITEMS</p>
                    {order.items.map((item, i) => (
                      <div key={i} className="text-sm mb-2">
                        <div className="flex justify-between font-semibold">
                          <span>🍽️ Tofu Bananza × {item.quantity}</span>
                          <span style={{ fontVariantNumeric: 'tabular-nums' }}>₱{(item.totalPrice * item.quantity).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs pl-3" style={{ color: '#8E8E93' }}>
                          <span>• Sauce: {item.sauce}</span><span>₱{item.saucePrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs pl-3" style={{ color: '#8E8E93' }}>
                          <span>• Drink: {item.drink} ({item.drinkSize})</span><span>₱{item.drinkPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Assigned Rider */}
                  {rider && (
                    <div className="px-4 sm:px-5 py-3 flex items-center gap-3" style={{ background: 'rgba(52,199,89,0.06)', borderBottom: '1px solid rgba(52,199,89,0.15)' }}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm" style={{ background: '#34C759' }}>🏍️</div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{rider.name}</p>
                        <p className="text-xs" style={{ color: '#8E8E93' }}>{rider.vehicle} · {rider.plate} · {rider.phone}</p>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ color: '#34C759', background: 'rgba(52,199,89,0.12)' }}>Assigned</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="p-4 sm:p-5 flex flex-wrap gap-2">
                    {order.status === 'pending' && (
                      <>
                        <button onClick={() => updateStatus(order.id, 'preparing')} className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all" style={{ background: '#007AFF', color: 'white', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' }}>
                          <CheckCircle className="w-4 h-4" /> Accept Order
                        </button>
                        <button onClick={() => cancelOrder(order.id)} className="px-4 py-2 rounded-xl text-sm font-semibold transition-all" style={{ background: 'rgba(255,59,48,0.1)', color: '#FF3B30' }}>Cancel</button>
                      </>
                    )}

                    {order.status === 'preparing' && !rider && (
                      <>
                        <select className="px-4 py-2 rounded-xl text-sm font-semibold border transition-all" style={{ borderColor: 'rgba(88,86,214,0.3)', color: '#5856D6', background: 'rgba(88,86,214,0.08)' }}
                          onChange={e => { const r = riders.find(r => r.id === e.target.value); if (r) assignRider(order.id, r); e.target.value = ''; }}>
                          <option value="">Assign Rider…</option>
                          {availableRiders.map(r => <option key={r.id} value={r.id}>{r.name} ({r.vehicle})</option>)}
                        </select>
                        <button onClick={() => cancelOrder(order.id)} className="px-4 py-2 rounded-xl text-sm font-semibold transition-all" style={{ background: 'rgba(255,59,48,0.1)', color: '#FF3B30' }}>Cancel</button>
                      </>
                    )}

                    {order.status === 'preparing' && rider && (
                      <button onClick={() => updateStatus(order.id, 'out-for-delivery')} className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all" style={{ background: 'rgba(88,86,214,0.1)', color: '#5856D6' }}>
                        <Truck className="w-4 h-4" /> Send Out for Delivery
                      </button>
                    )}

                    {order.status === 'out-for-delivery' && (
                      <button onClick={() => markDelivered(order.id)} className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all" style={{ background: 'rgba(52,199,89,0.1)', color: '#34C759' }}>
                        <CheckCircle className="w-4 h-4" /> Mark as Delivered
                      </button>
                    )}

                    {(order.status === 'delivered' || order.status === 'cancelled') && (
                      <button onClick={() => setDeleteConfirm(order.id)} className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ml-auto transition-all" style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}>
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Riders Tab */}
        {activeTab === 'riders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold" style={{ color: '#8E8E93' }}>{availableRiders.length} of {riders.length} riders available</p>
              <button onClick={() => setAddRiderOpen(true)} className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all" style={{ background: '#007AFF', color: 'white', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' }}>
                <Plus className="w-4 h-4" /> Add Rider
              </button>
            </div>
            {riders.map(rider => (
              <div key={rider.id} className="rounded-2xl p-4 flex items-center gap-4" style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: rider.isAvailable ? 'rgba(52,199,89,0.15)' : 'rgba(142,142,147,0.15)' }}>
                  <Bike className="w-6 h-6" style={{ color: rider.isAvailable ? '#34C759' : '#8E8E93' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold">{rider.name}</p>
                  <p className="text-sm" style={{ color: '#8E8E93' }}>{rider.phone}</p>
                  <p className="text-sm" style={{ color: '#8E8E93' }}>{rider.vehicle} · {rider.plate}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => setRiders(prev => prev.map(r => r.id === rider.id ? { ...r, isAvailable: !r.isAvailable } : r))}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                    style={{ background: rider.isAvailable ? 'rgba(52,199,89,0.12)' : 'rgba(142,142,147,0.12)', color: rider.isAvailable ? '#34C759' : '#8E8E93' }}>
                    {rider.isAvailable ? 'Available' : 'Unavailable'}
                  </button>
                  <button onClick={() => setRiders(prev => prev.filter(r => r.id !== rider.id))}
                    className="p-2 rounded-xl transition-all" style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Rider Modal */}
      {addRiderOpen && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setAddRiderOpen(false)} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md z-50 rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.98)', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
              <h3 className="font-bold text-lg">Add New Rider</h3>
              <button onClick={() => setAddRiderOpen(false)} className="p-2 rounded-xl" style={{ background: 'rgba(0,0,0,0.06)' }}><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              {[{ label: 'Full Name', key: 'name', ph: 'Juan dela Cruz', type: 'text' }, { label: 'Phone', key: 'phone', ph: '+63 912 345 6789', type: 'tel' }, { label: 'Plate Number', key: 'plate', ph: 'ABC 1234', type: 'text' }].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-semibold mb-1.5">{f.label}</label>
                  <input type={f.type} placeholder={f.ph} value={newRider[f.key as keyof typeof newRider]}
                    onChange={e => setNewRider(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl outline-none" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)', fontSize: '0.9rem' }} />
                </div>
              ))}
              <div>
                <label className="block text-sm font-semibold mb-1.5">Vehicle</label>
                <select value={newRider.vehicle} onChange={e => setNewRider(p => ({ ...p, vehicle: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl outline-none" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)', fontSize: '0.9rem' }}>
                  <option>Motorcycle</option><option>Bicycle</option><option>E-Bike</option><option>Scooter</option>
                </select>
              </div>
              <button onClick={addRider} disabled={!newRider.name || !newRider.phone || !newRider.plate}
                className="w-full py-3 rounded-xl font-semibold text-sm transition-all"
                style={{ background: newRider.name && newRider.phone && newRider.plate ? '#007AFF' : 'rgba(0,0,0,0.08)', color: newRider.name && newRider.phone && newRider.plate ? 'white' : '#8E8E93' }}>
                Add Rider
              </button>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)' }} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-sm z-50 rounded-2xl p-6 text-center" style={{ background: 'rgba(255,255,255,0.98)', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(255,59,48,0.1)' }}>
              <Trash2 className="w-7 h-7" style={{ color: '#FF3B30' }} />
            </div>
            <h3 className="font-bold text-lg mb-2">Delete Order?</h3>
            <p className="text-sm mb-6" style={{ color: '#8E8E93' }}>This will permanently remove the order. This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-3 rounded-xl font-semibold text-sm" style={{ background: 'rgba(0,0,0,0.06)' }}>Cancel</button>
              <button onClick={() => deleteOrder(deleteConfirm)} className="flex-1 py-3 rounded-xl font-semibold text-sm" style={{ background: '#FF3B30', color: 'white' }}>Delete</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

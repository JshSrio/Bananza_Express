import { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, X, Truck, MapPin, Phone, User, CreditCard, CheckCircle, Package, Clock, Bike, Trash2, Lock, ChevronRight } from 'lucide-react';
import productImage from '../imports/d8039257-1243-4d1a-9e1d-69d250d17ef6.jfif';
import logoImage from '../imports/d1db3b92-192b-4966-9785-8d119b60741c.jfif';
import cokeImage from '../imports/Gemini_Generated_Image_lbh3x8lbh3x8lbh3.png';
import spriteImage from '../imports/Gemini_Generated_Image_bnd1prbnd1prbnd1.png';
import icedTeaImage from '../imports/Gemini_Generated_Image_u71wuiu71wuiu71w.png';
import lemonadeImage from '../imports/Gemini_Generated_Image_sabb0rsabb0rsabb.png';
import waterImage from '../imports/Gemini_Generated_Image_a8qo3oa8qo3oa8qo.png';
import royalImage from '../imports/Gemini_Generated_Image_u1d4ybu1d4ybu1d4.png';

interface Sauce {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  available: boolean;
}

interface DrinkSize {
  size: string;
  price: number;
}

interface Drink {
  id: string;
  name: string;
  sizes: DrinkSize[];
  image: string;
  available: boolean;
}

interface SelectedDrink {
  drink: Drink;
  size: DrinkSize;
}

const MENU_SAUCES_KEY = 'bananza_menu_sauces';
const MENU_DRINKS_KEY = 'bananza_menu_drinks';

interface CartItem {
  id: string;
  sauce: Sauce;
  drink: Drink;
  drinkSize: DrinkSize;
  quantity: number;
  basePrice: number;
  saucePrice: number;
  drinkPrice: number;
  totalPrice: number;
}

interface DeliveryDetails {
  name: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  paymentMethod: 'card' | 'cash';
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
  total: number;
  paymentMethod: 'card' | 'cash';
  status: 'pending' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled';
  orderTime: Date;
  estimatedDelivery: Date;
  driverInfo?: {
    name: string;
    phone: string;
  };
  assignedRider?: {
    id: string;
    name: string;
    phone: string;
  };
}

const BASE_PRICE = 120; // Tofu Bananza base price (without sauce and drink)

const defaultSauces: Sauce[] = [
  { id: 'teriyaki', name: 'Teriyaki Sauce', description: 'Sweet and savory Japanese glaze', price: 20, available: true, image: 'https://images.unsplash.com/photo-1626622345881-5f6e8b9cf680?w=400&h=300&fit=crop&auto=format' },
  { id: 'garlic-butter', name: 'Garlic Butter', description: 'Rich and creamy garlic butter', price: 25, available: true, image: 'https://images.unsplash.com/photo-1542843137-8791a6904d14?w=400&h=300&fit=crop&auto=format' },
  { id: 'lemon-herb', name: 'Lemon Herb', description: 'Fresh citrus with mixed herbs', price: 15, available: true, image: 'https://images.unsplash.com/photo-1587411768942-4e855d4cb518?w=400&h=300&fit=crop&auto=format' },
  { id: 'spicy-mayo', name: 'Spicy Mayo', description: 'Creamy with a spicy kick', price: 20, available: true, image: 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=400&h=300&fit=crop&auto=format' },
  { id: 'bbq', name: 'BBQ Sauce', description: 'Smoky and tangy barbecue', price: 20, available: true, image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=400&h=300&fit=crop&auto=format' },
  { id: 'honey-mustard', name: 'Honey Mustard', description: 'Sweet honey with tangy mustard', price: 15, available: true, image: 'https://images.unsplash.com/photo-1584949091550-c8ef90b4a3a2?w=400&h=300&fit=crop&auto=format' },
];

// drinks defined as a function so imported image URLs resolve at runtime
function getDefaultDrinks(): Drink[] {
  return [
    { id: 'coke', name: 'Coca-Cola', available: true, image: cokeImage, sizes: [{ size: 'Small (12oz)', price: 25 }, { size: 'Medium (16oz)', price: 35 }, { size: 'Large (20oz)', price: 45 }] },
    { id: 'sprite', name: 'Sprite', available: true, image: spriteImage, sizes: [{ size: 'Small (12oz)', price: 25 }, { size: 'Medium (16oz)', price: 35 }, { size: 'Large (20oz)', price: 45 }] },
    { id: 'iced-tea', name: 'Iced Tea', available: true, image: icedTeaImage, sizes: [{ size: 'Medium (16oz)', price: 30 }, { size: 'Large (20oz)', price: 40 }] },
    { id: 'lemonade', name: 'Lemonade', available: true, image: lemonadeImage, sizes: [{ size: 'Medium (16oz)', price: 35 }, { size: 'Large (20oz)', price: 45 }] },
    { id: 'water', name: 'Bottled Water', available: true, image: waterImage, sizes: [{ size: 'Regular (16oz)', price: 20 }, { size: 'Large (20oz)', price: 30 }] },
    { id: 'royal', name: 'Royal', available: true, image: royalImage, sizes: [{ size: 'Small (12oz)', price: 25 }, { size: 'Medium (16oz)', price: 35 }, { size: 'Large (20oz)', price: 45 }] },
  ];
}

function getMenuSauces(): Sauce[] {
  try {
    const stored = localStorage.getItem(MENU_SAUCES_KEY);
    return stored ? JSON.parse(stored) : defaultSauces;
  } catch { return defaultSauces; }
}
function saveMenuSauces(s: Sauce[]) { localStorage.setItem(MENU_SAUCES_KEY, JSON.stringify(s)); }

function getMenuDrinks(): Drink[] {
  try {
    const stored = localStorage.getItem(MENU_DRINKS_KEY);
    return stored ? JSON.parse(stored) : getDefaultDrinks();
  } catch { return getDefaultDrinks(); }
}
function saveMenuDrinks(d: Drink[]) { localStorage.setItem(MENU_DRINKS_KEY, JSON.stringify(d)); }

type AppView = 'landing' | 'customer' | 'admin';

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  useEffect(() => { document.title = 'Bananza Express'; }, []);
  if (view === 'customer') return <CustomerApp onBack={() => setView('landing')} />;
  if (view === 'admin') return <AdminApp onBack={() => setView('landing')} />;
  return <LandingPage onSelectCustomer={() => setView('customer')} onSelectAdmin={() => setView('admin')} />;
}

function LandingPage({ onSelectCustomer, onSelectAdmin }: { onSelectCustomer: () => void; onSelectAdmin: () => void }) {
  const hasActiveOrder = !!localStorage.getItem('bananza_current_order');
  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: 'linear-gradient(135deg, #0F766E 0%, #0e5a54 50%, #1a3a5c 100%)' }}>
      <div className="text-center mb-12 px-4">
        <div className="flex items-center justify-center gap-3 mb-4">
          <img src={logoImage} alt="Bananza Express" className="w-16 h-16 rounded-3xl object-cover shadow-xl" />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight mb-2">Bananza Express</h1>
        <p className="text-white/70 text-lg">Fast. Fresh. Delivered.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm sm:max-w-xl px-6">
        {/* Customer */}
        <button
          onClick={onSelectCustomer}
          className="flex-1 group relative overflow-hidden rounded-3xl p-6 text-left transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
          style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.2)' }}
        >
          {hasActiveOrder && (
            <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: 'rgba(52,199,89,0.25)', color: '#4ade80' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
              Active Order
            </div>
          )}
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 text-3xl" style={{ background: 'rgba(255,255,255,0.15)' }}>
            🛵
          </div>
          <h2 className="text-white font-bold text-xl mb-1">Customer</h2>
          <p className="text-white/60 text-sm mb-4">{hasActiveOrder ? 'You have an active order — tap to track it' : 'Order your Tofu Bananza and track your delivery'}</p>
          <div className="flex items-center gap-1 text-white/80 text-sm font-semibold">
            {hasActiveOrder ? 'Track My Order' : 'Order Now'} <ChevronRight className="w-4 h-4" />
          </div>
        </button>

        {/* Admin */}
        <button
          onClick={onSelectAdmin}
          className="flex-1 group relative overflow-hidden rounded-3xl p-6 text-left transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
          style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)' }}
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 text-3xl" style={{ background: 'rgba(255,255,255,0.1)' }}>
            🔐
          </div>
          <h2 className="text-white font-bold text-xl mb-1">Admin</h2>
          <p className="text-white/60 text-sm mb-4">Manage orders and delivery riders</p>
          <div className="flex items-center gap-1 text-white/60 text-sm font-semibold">
            <Lock className="w-3.5 h-3.5" /> Password required
          </div>
        </button>
      </div>

      <p className="text-white/30 text-xs mt-12">© 2024 Bananza Express</p>
    </div>
  );
}

function CustomerApp({ onBack }: { onBack: () => void }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrderConfirmed, setIsOrderConfirmed] = useState(false);
  const [isOrderDetailsOpen, setIsOrderDetailsOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [currentOrder, setCurrentOrder] = useState<Order | null>(() => {
    try {
      const saved = localStorage.getItem('bananza_current_order');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails>({
    name: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    paymentMethod: 'card',
  });

  // Live menu from localStorage (admin can edit)
  const [menuSauces, setMenuSauces] = useState<Sauce[]>(() => getMenuSauces());
  const [menuDrinks, setMenuDrinks] = useState<Drink[]>(() => getMenuDrinks());
  const availSauces = menuSauces.filter(s => s.available);
  const availDrinks = menuDrinks.filter(d => d.available);

  // Customization state
  const [selectedSauce, setSelectedSauce] = useState<Sauce>(() => getMenuSauces().find(s => s.available) || defaultSauces[0]);
  const [selectedDrink, setSelectedDrink] = useState<Drink>(() => getMenuDrinks().find(d => d.available) || getDefaultDrinks()[0]);
  const [selectedDrinkSize, setSelectedDrinkSize] = useState<DrinkSize>(() => { const d = getMenuDrinks().find(d => d.available) || getDefaultDrinks()[0]; return d.sizes[0]; });

  // Poll menu changes from admin
  useEffect(() => {
    const sync = () => {
      const sauces = getMenuSauces();
      const drinks = getMenuDrinks();
      setMenuSauces(sauces);
      setMenuDrinks(drinks);
      // If selected sauce is no longer available, switch to first available
      const avSauces = sauces.filter(s => s.available);
      if (avSauces.length > 0) setSelectedSauce(prev => avSauces.find(s => s.id === prev.id) || avSauces[0]);
      // If selected drink is no longer available, switch to first available
      const avDrinks = drinks.filter(d => d.available);
      if (avDrinks.length > 0) setSelectedDrink(prev => {
        const found = avDrinks.find(d => d.id === prev.id);
        if (!found) { setSelectedDrinkSize(avDrinks[0].sizes[0]); return avDrinks[0]; }
        return found;
      });
    };
    const interval = setInterval(sync, 3000);
    return () => clearInterval(interval);
  }, []);

  // Persist current order to localStorage so it survives panel switches
  useEffect(() => {
    if (currentOrder) localStorage.setItem('bananza_current_order', JSON.stringify(currentOrder));
    else localStorage.removeItem('bananza_current_order');
  }, [currentOrder]);

  // On startup: sync any existing localStorage orders to Flask admin
  useEffect(() => {
    const syncToFlask = async () => {
      try {
        const stored = localStorage.getItem('fillet_orders');
        if (!stored) return;
        const orders: Order[] = JSON.parse(stored);
        for (const order of orders) {
          await fetch('http://localhost:5000/api/orders/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order),
          });
        }
      } catch {
        // Flask not running, ignore
      }
    };
    syncToFlask();
  }, []);

  // Poll localStorage to sync order status updates from admin
  useEffect(() => {
    if (!currentOrder) return;
    const interval = setInterval(() => {
      const stored = localStorage.getItem('fillet_orders');
      if (!stored) return;
      const orders: Order[] = JSON.parse(stored);
      const updated = orders.find(o => o.id === currentOrder.id);
      if (updated) setCurrentOrder(updated);
    }, 3000);
    return () => clearInterval(interval);
  }, [currentOrder?.id]);

  const addToCart = () => {
    const itemTotalPrice = BASE_PRICE + selectedSauce.price + selectedDrinkSize.price;

    const newItem: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      sauce: selectedSauce,
      drink: selectedDrink,
      drinkSize: selectedDrinkSize,
      quantity: 1,
      basePrice: BASE_PRICE,
      saucePrice: selectedSauce.price,
      drinkPrice: selectedDrinkSize.price,
      totalPrice: itemTotalPrice,
    };

    setCart(prevCart => {
      // Check if same sauce, drink, and size combo exists
      const existingItem = prevCart.find(
        item =>
          item.sauce.id === selectedSauce.id &&
          item.drink.id === selectedDrink.id &&
          item.drinkSize.size === selectedDrinkSize.size
      );

      if (existingItem) {
        return prevCart.map(item =>
          item.id === existingItem.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [...prevCart, newItem];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prevCart => {
      return prevCart
        .map(item => {
          if (item.id === id) {
            const newQuantity = item.quantity + delta;
            return { ...item, quantity: newQuantity };
          }
          return item;
        })
        .filter(item => item.quantity > 0);
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.totalPrice * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryFee = 40;
  const total = cartTotal + deliveryFee;

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return { text: 'Waiting for Confirmation', color: 'text-amber-600', bg: 'bg-amber-50', icon: '⏳' };
      case 'preparing':
        return { text: 'Order Received & Preparing', color: 'text-blue-600', bg: 'bg-blue-50', icon: '✅' };
      case 'out-for-delivery':
        return { text: 'On the Way', color: 'text-purple-600', bg: 'bg-purple-50', icon: '🏍️' };
      case 'delivered':
        return { text: 'Delivered', color: 'text-green-600', bg: 'bg-green-50', icon: '🎉' };
      case 'cancelled':
        return { text: 'Order Cancelled', color: 'text-red-600', bg: 'bg-red-50', icon: '❌' };
      default:
        return { text: 'Processing', color: 'text-gray-600', bg: 'bg-gray-50', icon: '⏳' };
    }
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    if (!deliveryDetails.name || !deliveryDetails.phone || !deliveryDetails.address || !deliveryDetails.city || !deliveryDetails.zipCode) {
      alert('Please fill in all delivery details');
      return;
    }

    // Generate order number
    const newOrderNumber = 'FLT' + Math.random().toString(36).substr(2, 9).toUpperCase();
    setOrderNumber(newOrderNumber);

    // Create order object
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      orderNumber: newOrderNumber,
      customerName: deliveryDetails.name,
      customerPhone: deliveryDetails.phone,
      deliveryAddress: deliveryDetails.address,
      city: deliveryDetails.city,
      zipCode: deliveryDetails.zipCode,
      items: cart.map(item => ({
        sauce: item.sauce.name,
        saucePrice: item.saucePrice,
        drink: item.drink.name,
        drinkSize: item.drinkSize.size,
        drinkPrice: item.drinkPrice,
        quantity: item.quantity,
        totalPrice: item.totalPrice,
      })),
      subtotal: cartTotal,
      deliveryFee: deliveryFee,
      total: total,
      paymentMethod: deliveryDetails.paymentMethod,
      status: 'pending',
      orderTime: new Date(),
      estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000),
    };

    // Save order to localStorage for admin system
    const existingOrders = localStorage.getItem('fillet_orders');
    const orders = existingOrders ? JSON.parse(existingOrders) : [];
    orders.unshift(newOrder);
    localStorage.setItem('fillet_orders', JSON.stringify(orders));

    // Also send to Flask backend if available
    try {
      await fetch('http://localhost:5000/api/orders/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      });
    } catch (error) {
      // Backend not running, order is still saved in localStorage
      console.log('Admin system not running, order saved locally');
    }

    // Save order for tracking
    setCurrentOrder(newOrder);

    // Show confirmation
    setIsCheckoutOpen(false);
    setIsOrderConfirmed(true);

    // Don't auto-clear anymore - let user track or close manually
  };

  const handleViewOrderDetails = () => {
    setIsOrderDetailsOpen(true);
  };

  const handleStartNewOrder = () => {
    // Clear order data when starting a new order
    setCart([]);
    setCurrentOrder(null);
    setIsOrderConfirmed(false);
    setIsOrderDetailsOpen(false);
    setDeliveryDetails({
      name: '',
      phone: '',
      address: '',
      city: '',
      zipCode: '',
      paymentMethod: 'card',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-muted/50 rounded-xl transition-all ios-button" title="Back to home">
              <X className="w-5 h-5" />
            </button>
            <img src={logoImage} alt="Bananza Express logo" className="w-10 h-10 rounded-2xl object-cover shadow-sm" />
            <h1 className="font-display text-xl tracking-tight">Bananza Express</h1>
          </div>

          <div className="flex items-center gap-2">
            {currentOrder && (
              <button
                onClick={handleViewOrderDetails}
                className="px-3 py-2 bg-accent/10 text-accent hover:bg-accent/20 rounded-xl transition-all ios-button flex items-center gap-2 text-sm font-semibold"
              >
                <CheckCircle className="w-4 h-4" />
                <span className="hidden sm:inline">My Order</span>
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(!isCartOpen)}
              className="relative p-2.5 hover:bg-muted/50 rounded-2xl transition-all ios-button"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-secondary text-secondary-foreground w-6 h-6 rounded-full flex items-center justify-center shadow-md"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', fontWeight: '600' }}>
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-blue-600"></div>
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${productImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center">
          <h2 className="font-display text-white mb-2 text-3xl sm:text-4xl font-bold tracking-tight">Tofu Bananza</h2>
          <p className="text-white/90 max-w-2xl mx-auto mb-1 text-base sm:text-lg">
            Delicious tofu served with fluffy steamed rice. Choose your sauce and drink!
          </p>
          <p className="text-white/70 text-sm font-medium tracking-wide">
            Fast. Fresh. Delivered.
          </p>
        </div>
      </section>

      {/* Main Order Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Product Display */}
        <div className="ios-card smooth-shadow-lg mb-8 overflow-hidden">
          <div className="aspect-[16/9] sm:aspect-[21/9] bg-muted relative">
            <img
              src={productImage}
              alt="Tofu Bananza dish"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white">
              <h3 className="font-display mb-1 text-2xl font-bold tracking-tight">Tofu Bananza</h3>
              <p className="text-white/90 text-sm">Premium tofu served with perfectly steamed rice</p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-muted-foreground mb-1 text-sm font-medium">Base Price</p>
                <p className="font-display text-4xl font-bold tracking-tight">
                  ₱{BASE_PRICE.toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">+ Sauce + Drink</p>
              </div>
            </div>

            {/* Sauce Selection */}
            <div className="mb-8">
              <h4 className="font-display mb-4 text-xl font-semibold tracking-tight">Choose Your Sauce</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availSauces.length === 0 && <p className="text-muted-foreground text-sm col-span-2">No sauces available right now.</p>}
                {availSauces.map(sauce => (
                  <button
                    key={sauce.id}
                    onClick={() => setSelectedSauce(sauce)}
                    className={`rounded-2xl text-left transition-all overflow-hidden ios-button p-4 ${
                      selectedSauce.id === sauce.id
                        ? 'ring-2 ring-primary shadow-lg scale-[1.02] bg-primary/5'
                        : 'hover:shadow-md bg-muted/30'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-semibold text-base">{sauce.name}</p>
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-primary font-semibold text-sm">+₱{sauce.price.toFixed(2)}</p>
                        {selectedSauce.id === sauce.id && (
                          <div className="bg-primary text-primary-foreground rounded-full p-1">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-snug">{sauce.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Drink Selection */}
            <div className="mb-8">
              <h4 className="font-display mb-4 text-xl font-semibold tracking-tight">Choose Your Drink</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {availDrinks.length === 0 && <p className="text-muted-foreground text-sm col-span-3">No drinks available right now.</p>}
                {availDrinks.map(drink => (
                  <button
                    key={drink.id}
                    onClick={() => {
                      setSelectedDrink(drink);
                      setSelectedDrinkSize(drink.sizes[0]);
                    }}
                    className={`rounded-2xl text-left transition-all overflow-hidden ios-button ${
                      selectedDrink.id === drink.id
                        ? 'ring-2 ring-primary shadow-lg scale-[1.02]'
                        : 'hover:shadow-md bg-muted/30'
                    }`}
                  >
                    <div className="aspect-[4/3] bg-muted relative">
                      <img
                        src={drink.image}
                        alt={drink.name}
                        className="w-full h-full object-cover"
                      />
                      {selectedDrink.id === drink.id && (
                        <div className="absolute top-3 right-3 bg-primary text-primary-foreground rounded-full p-1.5 shadow-lg">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div className="p-3 bg-white/80 backdrop-blur-sm">
                      <p className="font-semibold text-sm mb-0.5">{drink.name}</p>
                      <p className="text-xs text-muted-foreground">
                        From ₱{drink.sizes[0].price.toFixed(2)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Drink Size Selection */}
              {selectedDrink && (
                <div className="mt-4 ios-card smooth-shadow p-4">
                  <p className="text-sm font-semibold mb-3">Select Size for {selectedDrink.name}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {selectedDrink.sizes.map((size) => (
                      <button
                        key={size.size}
                        onClick={() => setSelectedDrinkSize(size)}
                        className={`p-3 rounded-xl transition-all ios-button ${
                          selectedDrinkSize.size === size.size
                            ? 'bg-primary text-primary-foreground shadow-md'
                            : 'bg-muted/50 hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{size.size}</span>
                          <span className="font-mono text-sm font-semibold">+₱{size.price.toFixed(2)}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Current Selection Summary */}
            <div className="ios-card smooth-shadow p-5 mb-6">
              <p className="text-sm font-semibold text-muted-foreground mb-3">Your Selection</p>
              <div className="space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground/80">Tofu Bananza (Base)</span>
                  <span className="font-mono font-medium">₱{BASE_PRICE.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-foreground/80">+ {selectedSauce.name}</span>
                  <span className="font-mono font-medium text-primary">+₱{selectedSauce.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-foreground/80">+ {selectedDrink.name} ({selectedDrinkSize.size})</span>
                  <span className="font-mono font-medium text-primary">+₱{selectedDrinkSize.price.toFixed(2)}</span>
                </div>
                <div className="pt-3 border-t border-border/50 flex justify-between">
                  <span className="font-semibold">Total per order</span>
                  <span className="font-mono text-xl font-bold">
                    ₱{(BASE_PRICE + selectedSauce.price + selectedDrinkSize.price).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={addToCart}
              className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all ios-button flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add to Cart · ₱{(BASE_PRICE + selectedSauce.price + selectedDrinkSize.price).toFixed(2)}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass border-t border-border/50 py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center gap-3">
              <img src={logoImage} alt="Bananza Express" className="w-8 h-8 rounded-xl object-cover" />
              <span className="font-display text-lg font-bold tracking-tight">Bananza Express</span>
            </div>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Premium tofu dishes delivered fresh to your door
            </p>
          </div>
        </div>
      </footer>

      {/* Cart Sidebar/Drawer */}
      {isCartOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="fixed right-0 top-0 bottom-0 w-full sm:w-96 glass shadow-2xl z-50 flex flex-col animate-in slide-in-from-right">
            <div className="p-4 border-b border-border/50 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold tracking-tight">Your Cart</h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-muted/50 rounded-xl transition-all ios-button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">Your cart is empty</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(item => (
                    <div key={item.id} className="ios-card smooth-shadow p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-display mb-2 font-semibold">Tofu Bananza</h4>
                          <div className="text-xs text-muted-foreground space-y-1">
                            <div className="flex justify-between">
                              <span>• Base</span>
                              <span className="font-mono font-medium">₱{item.basePrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>• {item.sauce.name}</span>
                              <span className="font-mono font-medium">+₱{item.saucePrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>• {item.drink.name} ({item.drinkSize.size})</span>
                              <span className="font-mono font-medium">+₱{item.drinkPrice.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                        <p className="font-mono text-lg font-bold ml-3">
                          ₱{item.totalPrice.toFixed(2)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 bg-muted/50 rounded-xl p-1">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1.5 hover:bg-background/80 rounded-lg transition-all ios-button"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-3 font-mono font-semibold min-w-[2rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1.5 hover:bg-background/80 rounded-lg transition-all ios-button"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="ml-auto p-2 text-destructive hover:bg-destructive/10 rounded-xl transition-all ios-button"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 border-t border-border/50 space-y-3 glass-dark">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-mono font-medium">
                    ₱{cartTotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span className="font-mono font-medium">
                    ₱{deliveryFee.toFixed(2)}
                  </span>
                </div>
                <div className="pt-3 border-t border-border/50 flex justify-between items-center">
                  <span className="font-semibold">Total</span>
                  <span className="font-mono text-xl font-bold">
                    ₱{total.toFixed(2)}
                  </span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full bg-primary text-primary-foreground py-3.5 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all ios-button">
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setIsCheckoutOpen(false)}
          />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl bg-card rounded-lg shadow-xl z-50 flex flex-col max-h-[90vh]">
            <div className="p-4 sm:p-6 border-b border-border flex items-center justify-between">
              <h2 className="font-display">Checkout</h2>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePlaceOrder} className="flex-1 overflow-y-auto">
              <div className="p-4 sm:p-6 space-y-6">
                {/* Order Summary */}
                <div>
                  <h3 className="font-display mb-3">Order Summary</h3>
                  <div className="space-y-3 bg-muted rounded-lg p-4">
                    {cart.map(item => (
                      <div key={item.id} className="text-sm">
                        <div className="flex justify-between mb-1">
                          <span className="font-medium">Tofu Bananza × {item.quantity}</span>
                          <span style={{ fontFamily: 'var(--font-mono)' }}>
                            ₱{(item.totalPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                        <div className="text-muted-foreground text-xs pl-2 space-y-0.5">
                          <div className="flex justify-between">
                            <span>• Sauce: {item.sauce.name}</span>
                            <span className="font-mono">₱{item.saucePrice.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>• Drink: {item.drink.name} ({item.drinkSize.size})</span>
                            <span className="font-mono">₱{item.drinkPrice.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-border space-y-1">
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Subtotal</span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>₱{cartTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Delivery Fee</span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>₱{deliveryFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-border">
                        <span>Total</span>
                        <span className="font-display" style={{ fontFamily: 'var(--font-mono)' }}>
                          ₱{total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Details */}
                <div>
                  <h3 className="font-display mb-3">Delivery Details</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={deliveryDetails.name}
                        onChange={(e) => setDeliveryDetails({ ...deliveryDetails, name: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="John Doe"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-2 mb-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={deliveryDetails.phone}
                        onChange={(e) => setDeliveryDetails({ ...deliveryDetails, phone: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="+63 912 345 6789"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-2 mb-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        Street Address
                      </label>
                      <input
                        type="text"
                        required
                        value={deliveryDetails.address}
                        onChange={(e) => setDeliveryDetails({ ...deliveryDetails, address: e.target.value })}
                        className="w-full px-4 py-2 rounded-lg bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="123 Rizal Avenue, Barangay 1"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block mb-2">City</label>
                        <input
                          type="text"
                          required
                          value={deliveryDetails.city}
                          onChange={(e) => setDeliveryDetails({ ...deliveryDetails, city: e.target.value })}
                          className="w-full px-4 py-2 rounded-lg bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-ring"
                          placeholder="Manila"
                        />
                      </div>
                      <div>
                        <label className="block mb-2">ZIP Code</label>
                        <input
                          type="text"
                          required
                          value={deliveryDetails.zipCode}
                          onChange={(e) => setDeliveryDetails({ ...deliveryDetails, zipCode: e.target.value })}
                          className="w-full px-4 py-2 rounded-lg bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-ring"
                          placeholder="1000"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <h3 className="font-display mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    Payment Method
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDeliveryDetails({ ...deliveryDetails, paymentMethod: 'card' })}
                      className={`p-4 rounded-lg border-2 transition-colors ${
                        deliveryDetails.paymentMethod === 'card'
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-muted-foreground'
                      }`}
                    >
                      <CreditCard className="w-6 h-6 mx-auto mb-2" />
                      <div>Credit Card</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryDetails({ ...deliveryDetails, paymentMethod: 'cash' })}
                      className={`p-4 rounded-lg border-2 transition-colors ${
                        deliveryDetails.paymentMethod === 'cash'
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-muted-foreground'
                      }`}
                    >
                      <div className="w-6 h-6 mx-auto mb-2 flex items-center justify-center text-lg font-bold">₱</div>
                      <div>Cash on Delivery</div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6 border-t border-border">
                <button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground py-3 rounded-lg hover:opacity-90 transition-opacity"
                >
                  Place Order - ₱{total.toFixed(2)}
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Order Confirmation Modal */}
      {isOrderConfirmed && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md bg-card rounded-lg shadow-xl z-50 p-6 sm:p-8 text-center">
            <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-accent-foreground" />
            </div>
            <h2 className="font-display mb-2">Order Confirmed!</h2>
            <p className="text-muted-foreground mb-4">
              Your order has been successfully placed
            </p>
            <div className="bg-muted rounded-lg p-4 mb-6">
              <p className="text-sm text-muted-foreground mb-1">Order Number</p>
              <p className="font-display" style={{ fontFamily: 'var(--font-mono)' }}>
                {orderNumber}
              </p>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground mb-6">
              <p>Estimated delivery: 45-60 minutes</p>
              <p>Delivering to: {deliveryDetails.address}</p>
            </div>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setIsOrderConfirmed(false);
                  setIsOrderDetailsOpen(true);
                }}
                className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all ios-button"
              >
                View Order Details
              </button>
              <button
                onClick={() => setIsOrderConfirmed(false)}
                className="w-full border-2 border-border py-3 rounded-xl font-semibold hover:bg-muted/50 transition-all ios-button"
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}

      {/* Order Details Modal */}
      {isOrderDetailsOpen && currentOrder && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setIsOrderDetailsOpen(false)} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl bg-card rounded-2xl shadow-2xl z-50 flex flex-col max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="glass border-b border-border/50 p-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight">Order Details</h2>
                <p className="text-sm text-muted-foreground font-mono">{currentOrder.orderNumber}</p>
              </div>
              <button
                onClick={() => setIsOrderDetailsOpen(false)}
                className="p-2 hover:bg-muted/50 rounded-xl transition-all ios-button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {/* Order Items */}
              <div>
                <h3 className="font-display mb-3 flex items-center gap-2">
                  <Truck className="w-4 h-4" />
                  Order Items
                </h3>
                <div className="ios-card p-4 space-y-3">
                  {currentOrder.items.map((item, index) => (
                    <div key={index} className="pb-3 border-b border-border last:border-0 last:pb-0">
                      <div className="flex justify-between mb-2">
                        <span className="font-semibold">Tofu Bananza × {item.quantity}</span>
                        <span className="font-mono font-semibold">₱{(item.totalPrice * item.quantity).toFixed(2)}</span>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1 pl-3">
                        <div className="flex justify-between">
                          <span>• Sauce: {item.sauce}</span>
                          <span className="font-mono">₱{item.saucePrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>• Drink: {item.drink} ({item.drinkSize})</span>
                          <span className="font-mono">₱{item.drinkPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Status */}
              <div>
                <h3 className="font-display mb-3">Delivery Status</h3>
                <div className="ios-card p-4">
                  {currentOrder.status === 'preparing' && (
                    <div className="mb-3 p-3 rounded-xl flex items-center gap-3" style={{ background: 'rgba(52,199,89,0.1)', border: '1px solid rgba(52,199,89,0.2)' }}>
                      <span className="text-2xl">✅</span>
                      <div>
                        <p className="font-semibold text-sm" style={{ color: '#34C759' }}>Order Received & Confirmed!</p>
                        <p className="text-xs text-muted-foreground">Your order has been accepted by the restaurant</p>
                      </div>
                    </div>
                  )}
                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${getStatusInfo(currentOrder.status).bg} ${getStatusInfo(currentOrder.status).color} mb-3`}>
                    <span className="text-lg">{getStatusInfo(currentOrder.status).icon}</span>
                    <span className="font-semibold text-sm">{getStatusInfo(currentOrder.status).text}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {currentOrder.status === 'delivered'
                      ? 'Your order has been delivered. Enjoy your meal!'
                      : currentOrder.status === 'cancelled'
                      ? 'This order was cancelled. Please place a new order.'
                      : currentOrder.status === 'pending'
                      ? 'Waiting for the restaurant to confirm your order...'
                      : 'Estimated delivery: 45-60 minutes'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 opacity-60">Status updates automatically every few seconds</p>
                </div>
              </div>

              {/* Delivery Rider Information */}
              <div>
                <h3 className="font-display mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Your Delivery Rider
                </h3>
                {currentOrder.assignedRider ? (
                  <div className="ios-card p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-primary-foreground" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{currentOrder.assignedRider.name}</p>
                        <p className="text-sm text-muted-foreground">{currentOrder.assignedRider.phone}</p>
                      </div>
                      <a
                        href={`tel:${currentOrder.assignedRider.phone}`}
                        className="p-2.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all ios-button"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Contact Number: {currentOrder.assignedRider.phone}
                    </div>
                  </div>
                ) : (
                  <div className="ios-card p-4 text-center">
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center mx-auto mb-2">
                      <Truck className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-semibold text-muted-foreground">
                      {currentOrder.status === 'pending' ? 'Waiting for order confirmation...' : 'Assigning a rider...'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Rider info will appear here once assigned</p>
                  </div>
                )}
              </div>

              {/* Delivery Details */}
              <div>
                <h3 className="font-display mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Delivery Information
                </h3>
                <div className="ios-card p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Customer Name</p>
                      <p className="font-medium">{currentOrder.customerName}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Phone Number</p>
                      <p className="font-medium">{currentOrder.customerPhone}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Delivery Address</p>
                      <p className="font-medium">{currentOrder.deliveryAddress}</p>
                      <p className="text-sm text-muted-foreground">{currentOrder.city}, {currentOrder.zipCode}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CreditCard className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Payment Method</p>
                      <p className="font-medium">{currentOrder.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div>
                <h3 className="font-display mb-3">Order Summary</h3>
                <div className="ios-card p-4 space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-mono">₱{currentOrder.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Delivery Fee</span>
                    <span className="font-mono">₱{currentOrder.deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border">
                    <span className="font-display font-semibold">Total</span>
                    <span className="font-mono text-xl font-bold text-primary">₱{currentOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="glass border-t border-border/50 p-4">
              <button
                onClick={handleStartNewOrder}
                className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all ios-button"
              >
                Start New Order
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Admin Panel ──────────────────────────────────────────────────────────────

const ADMIN_PASSWORD = 'admin123';
const STORAGE_KEY = 'fillet_orders';
const RIDERS_KEY = 'bananza_riders';

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  zipCode: string;
  items: Array<{ sauce: string; saucePrice: number; drink: string; drinkSize: string; drinkPrice: number; quantity: number; totalPrice: number }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'card' | 'cash';
  status: 'pending' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled';
  orderTime: string;
  assignedRider?: { id: string; name: string; phone: string; vehicle: string; plate: string };
}

interface Rider {
  id: string;
  name: string;
  phone: string;
  isAvailable: boolean;
}

const defaultRiders: Rider[] = [
  { id: 'r1', name: 'Juan dela Cruz', phone: '+63 912 345 6789', isAvailable: true },
  { id: 'r2', name: 'Maria Santos', phone: '+63 917 654 3210', isAvailable: true },
];

const STATUS_CFG = {
  pending:            { label: 'Pending',          icon: '⏳', bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-200' },
  preparing:          { label: 'Preparing',         icon: '👨‍🍳', bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200' },
  'out-for-delivery': { label: 'Out for Delivery',  icon: '🏍️', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  delivered:          { label: 'Delivered',         icon: '✅', bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
  cancelled:          { label: 'Cancelled',         icon: '❌', bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200' },
} as const;

function getAdminOrders(): AdminOrder[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function saveAdminOrders(orders: AdminOrder[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}
function getAdminRiders(): Rider[] {
  try { return JSON.parse(localStorage.getItem(RIDERS_KEY) || 'null') || defaultRiders; } catch { return defaultRiders; }
}
function saveAdminRiders(riders: Rider[]) {
  localStorage.setItem(RIDERS_KEY, JSON.stringify(riders));
}

function AdminApp({ onBack }: { onBack: () => void }) {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [pwError, setPwError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) { setAuthed(true); setPwError(false); }
    else { setPwError(true); setPassword(''); }
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #0F766E 0%, #0e5a54 50%, #1a3a5c 100%)' }}>
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl" style={{ background: 'rgba(255,255,255,0.15)' }}>🔐</div>
            <h1 className="font-display text-2xl font-bold text-white mb-1">Admin Access</h1>
            <p className="text-white/60 text-sm">Enter your password to continue</p>
          </div>

          <form onSubmit={handleLogin} className="rounded-3xl p-6 space-y-4" style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.2)' }}>
            <div>
              <label className="block text-white/80 text-sm font-semibold mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); setPwError(false); }}
                className="w-full px-4 py-3 rounded-xl outline-none text-white placeholder-white/30"
                style={{ background: 'rgba(255,255,255,0.1)', border: pwError ? '1.5px solid #FF3B30' : '1.5px solid rgba(255,255,255,0.2)' }}
                placeholder="Enter admin password"
                autoFocus
              />
              {pwError && <p className="text-red-400 text-xs mt-1.5 font-medium">Incorrect password. Try again.</p>}
            </div>
            <button type="submit" className="w-full py-3 rounded-xl font-semibold text-white transition-all" style={{ background: '#007AFF', boxShadow: '0 4px 16px rgba(0,122,255,0.4)' }}>
              Enter Dashboard
            </button>
            <button type="button" onClick={onBack} className="w-full py-2.5 rounded-xl font-semibold text-sm transition-all" style={{ color: 'rgba(255,255,255,0.5)' }}>
              ← Back to Home
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <AdminDashboard onLogout={onBack} />;
}

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [riders, setRiders] = useState<Rider[]>(getAdminRiders());
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'orders' | 'riders' | 'menu'>('orders');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [addRiderOpen, setAddRiderOpen] = useState(false);
  const [newRider, setNewRider] = useState({ name: '', phone: '' });
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [ago, setAgo] = useState(0);

  // Menu management state
  const [menuSauces, setMenuSauces] = useState<Sauce[]>(getMenuSauces());
  const [menuDrinks, setMenuDrinks] = useState<Drink[]>(getMenuDrinks());
  const [editingSauceId, setEditingSauceId] = useState<string | null>(null);
  const [editingDrinkId, setEditingDrinkId] = useState<string | null>(null);
  const [addItemModal, setAddItemModal] = useState<'sauce' | 'drink' | null>(null);
  const [newSauce, setNewSauce] = useState({ name: '', description: '', price: '', image: '' });
  const [newDrink, setNewDrink] = useState<{ name: string; image: string; sizes: { size: string; price: string }[] }>({ name: '', image: '', sizes: [{ size: 'Regular', price: '' }] });

  const persistMenuSauces = (s: Sauce[]) => { setMenuSauces(s); saveMenuSauces(s); };
  const persistMenuDrinks = (d: Drink[]) => { setMenuDrinks(d); saveMenuDrinks(d); };

  const uploadImage = (file: File, onDone: (dataUrl: string) => void) => {
    const reader = new FileReader();
    reader.onload = e => onDone(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const load = () => { setOrders(getAdminOrders()); setLastRefresh(Date.now()); };
    load();
    const poll = setInterval(load, 2000);
    return () => clearInterval(poll);
  }, []);

  useEffect(() => {
    const tick = setInterval(() => setAgo(Math.round((Date.now() - lastRefresh) / 1000)), 1000);
    return () => clearInterval(tick);
  }, [lastRefresh]);

  useEffect(() => { saveAdminRiders(riders); }, [riders]);

  const updateStatus = (id: string, status: AdminOrder['status']) => {
    const updated = getAdminOrders().map(o => o.id === id ? { ...o, status } : o);
    saveAdminOrders(updated); setOrders(updated);
  };

  const assignRider = (orderId: string, rider: Rider) => {
    const updated = getAdminOrders().map(o =>
      o.id === orderId ? { ...o, assignedRider: { id: rider.id, name: rider.name, phone: rider.phone } } : o
    );
    saveAdminOrders(updated); setOrders(updated);
    setRiders(prev => prev.map(r => r.id === rider.id ? { ...r, isAvailable: false } : r));
  };

  const markDelivered = (id: string) => {
    const order = orders.find(o => o.id === id);
    if (order?.assignedRider) setRiders(prev => prev.map(r => r.id === order.assignedRider!.id ? { ...r, isAvailable: true } : r));
    updateStatus(id, 'delivered');
  };

  const cancelOrder = (id: string) => {
    const order = orders.find(o => o.id === id);
    if (order?.assignedRider) setRiders(prev => prev.map(r => r.id === order.assignedRider!.id ? { ...r, isAvailable: true } : r));
    updateStatus(id, 'cancelled');
  };

  const deleteOrder = (id: string) => {
    const updated = getAdminOrders().filter(o => o.id !== id);
    saveAdminOrders(updated); setOrders(updated); setDeleteConfirmId(null);
  };

  const addRider = () => {
    if (!newRider.name || !newRider.phone) return;
    setRiders(prev => [...prev, { id: 'r' + Date.now(), ...newRider, isAvailable: true }]);
    setNewRider({ name: '', phone: '' });
    setAddRiderOpen(false);
  };

  const stats = {
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    outForDelivery: orders.filter(o => o.status === 'out-for-delivery').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);
  const availableRiders = riders.filter(r => r.isAvailable);

  return (
    <div className="min-h-screen" style={{ background: '#F2F2F7' }}>
      {/* Header */}
      <header className="sticky top-0 z-40" style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onLogout} className="p-2 rounded-xl transition-all hover:bg-gray-100" title="Back to home">
              <X className="w-5 h-5 text-gray-500" />
            </button>
            <img src={logoImage} alt="Bananza Express" className="w-9 h-9 rounded-2xl object-cover" />
            <div>
              <h1 className="font-bold text-base leading-tight" style={{ letterSpacing: '-0.02em' }}>Admin Dashboard</h1>
              <p className="text-xs" style={{ color: '#8E8E93' }}>Bananza Express</p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full" style={{ background: 'rgba(52,199,89,0.12)', color: '#34C759' }}>
            ● Live · {ago}s
          </span>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Pending', value: stats.pending, icon: <Clock className="w-4 h-4" />, color: '#FF9500' },
            { label: 'Preparing', value: stats.preparing, icon: <Package className="w-4 h-4" />, color: '#007AFF' },
            { label: 'Delivering', value: stats.outForDelivery, icon: <Truck className="w-4 h-4" />, color: '#AF52DE' },
            { label: 'Delivered', value: stats.delivered, icon: <CheckCircle className="w-4 h-4" />, color: '#34C759' },
          ].map(s => (
            <div key={s.label} className="rounded-2xl p-4" style={{ background: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <div className="flex items-center gap-2 mb-2" style={{ color: s.color }}>{s.icon}<span className="text-xs font-semibold">{s.label}</span></div>
              <p className="text-3xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {([
            { key: 'orders', label: `Orders (${orders.length})` },
            { key: 'riders', label: `Riders (${riders.length})` },
            { key: 'menu', label: 'Menu' },
          ] as const).map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm transition-all"
              style={{ background: activeTab === tab.key ? '#007AFF' : 'white', color: activeTab === tab.key ? 'white' : '#1C1C1E', boxShadow: activeTab === tab.key ? '0 4px 12px rgba(0,122,255,0.3)' : '0 2px 8px rgba(0,0,0,0.06)' }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
              {[
                { key: 'all', label: `All (${orders.length})` },
                { key: 'pending', label: `Pending (${stats.pending})` },
                { key: 'preparing', label: `Preparing (${stats.preparing})` },
                { key: 'out-for-delivery', label: `Delivery (${stats.outForDelivery})` },
                { key: 'delivered', label: `Done (${stats.delivered})` },
              ].map(f => (
                <button key={f.key} onClick={() => setFilter(f.key)}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap"
                  style={{ background: filter === f.key ? 'rgba(0,122,255,0.12)' : 'white', color: filter === f.key ? '#007AFF' : '#8E8E93', border: filter === f.key ? '1px solid rgba(0,122,255,0.3)' : '1px solid transparent' }}>
                  {f.label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl p-16 text-center" style={{ background: 'white' }}>
                <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-gray-400">No orders</p>
              </div>
            ) : filtered.map(order => {
              const cfg = STATUS_CFG[order.status] || STATUS_CFG.pending;
              return (
                <div key={order.id} className="rounded-2xl overflow-hidden" style={{ background: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                  <div className="p-4 sm:p-5" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    <div className="flex flex-wrap gap-3 justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap mb-2">
                          <span className="font-bold">{order.orderNumber}</span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                            {cfg.icon} {cfg.label}
                          </span>
                        </div>
                        <div className="space-y-0.5 text-sm text-gray-500">
                          <p className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" />{order.customerName}</p>
                          <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{order.customerPhone}</p>
                          <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{order.deliveryAddress}, {order.city}</p>
                          <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{new Date(order.orderTime).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold">₱{order.total.toFixed(2)}</p>
                        <p className="text-xs text-gray-400">{order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="px-4 sm:px-5 py-3" style={{ background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                    <p className="text-xs font-bold mb-2 text-gray-400 tracking-wider">ORDER ITEMS</p>
                    {order.items.map((item, i) => (
                      <div key={i} className="text-sm mb-2">
                        <div className="flex justify-between font-semibold">
                          <span>🍽️ Tofu Bananza × {item.quantity}</span>
                          <span>₱{(item.totalPrice * item.quantity).toFixed(2)}</span>
                        </div>
                        <div className="text-xs text-gray-400 pl-3">
                          <div className="flex justify-between"><span>• {item.sauce}</span><span>₱{item.saucePrice.toFixed(2)}</span></div>
                          <div className="flex justify-between"><span>• {item.drink} ({item.drinkSize})</span><span>₱{item.drinkPrice.toFixed(2)}</span></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Assigned Rider */}
                  {order.assignedRider && (
                    <div className="px-4 sm:px-5 py-3 flex items-center gap-3" style={{ background: 'rgba(52,199,89,0.06)', borderBottom: '1px solid rgba(52,199,89,0.15)' }}>
                      <span className="text-lg">🏍️</span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{order.assignedRider.name}</p>
                        <p className="text-xs text-gray-400">{order.assignedRider.phone}</p>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ color: '#34C759', background: 'rgba(52,199,89,0.12)' }}>Assigned</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="p-4 sm:p-5 flex flex-wrap gap-2">
                    {order.status === 'pending' && (<>
                      <button onClick={() => updateStatus(order.id, 'preparing')} className="px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: '#007AFF', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' }}>✅ Accept Order</button>
                      <button onClick={() => cancelOrder(order.id)} className="px-4 py-2 rounded-xl text-sm font-semibold" style={{ background: 'rgba(255,59,48,0.1)', color: '#FF3B30' }}>Cancel</button>
                    </>)}
                    {order.status === 'preparing' && !order.assignedRider && (<>
                      <select className="px-4 py-2 rounded-xl text-sm font-semibold border" style={{ borderColor: 'rgba(88,86,214,0.3)', color: '#5856D6', background: 'rgba(88,86,214,0.08)' }}
                        onChange={e => { const r = riders.find(r => r.id === e.target.value); if (r) assignRider(order.id, r); e.target.value = ''; }}>
                        <option value="">Assign Rider…</option>
                        {availableRiders.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                      </select>
                      <button onClick={() => cancelOrder(order.id)} className="px-4 py-2 rounded-xl text-sm font-semibold" style={{ background: 'rgba(255,59,48,0.1)', color: '#FF3B30' }}>Cancel</button>
                    </>)}
                    {order.status === 'preparing' && order.assignedRider && (
                      <button onClick={() => updateStatus(order.id, 'out-for-delivery')} className="px-4 py-2 rounded-xl text-sm font-semibold" style={{ background: 'rgba(88,86,214,0.1)', color: '#5856D6' }}>🚚 Send for Delivery</button>
                    )}
                    {order.status === 'out-for-delivery' && (
                      <button onClick={() => markDelivered(order.id)} className="px-4 py-2 rounded-xl text-sm font-semibold" style={{ background: 'rgba(52,199,89,0.1)', color: '#34C759' }}>✅ Mark as Delivered</button>
                    )}
                    {(order.status === 'delivered' || order.status === 'cancelled') && (
                      <button onClick={() => setDeleteConfirmId(order.id)} className="px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ml-auto" style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}>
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
              <p className="text-sm font-semibold text-gray-400">{availableRiders.length}/{riders.length} available</p>
              <button onClick={() => setAddRiderOpen(true)} className="px-4 py-2 rounded-xl text-sm font-semibold text-white flex items-center gap-2" style={{ background: '#007AFF', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' }}>
                <Plus className="w-4 h-4" /> Add Rider
              </button>
            </div>
            {riders.map(rider => (
              <div key={rider.id} className="rounded-2xl p-4 flex items-center gap-4" style={{ background: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: rider.isAvailable ? 'rgba(52,199,89,0.12)' : 'rgba(142,142,147,0.12)' }}>
                  <Bike className="w-6 h-6" style={{ color: rider.isAvailable ? '#34C759' : '#8E8E93' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold">{rider.name}</p>
                  <p className="text-sm text-gray-400">{rider.phone}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => setRiders(prev => prev.map(r => r.id === rider.id ? { ...r, isAvailable: !r.isAvailable } : r))}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                    style={{ background: rider.isAvailable ? 'rgba(52,199,89,0.12)' : 'rgba(142,142,147,0.12)', color: rider.isAvailable ? '#34C759' : '#8E8E93' }}>
                    {rider.isAvailable ? 'Available' : 'Unavailable'}
                  </button>
                  <button onClick={() => setRiders(prev => prev.filter(r => r.id !== rider.id))}
                    className="p-2 rounded-xl" style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Menu Tab */}
        {activeTab === 'menu' && (
          <div className="space-y-8">
            {/* Sauces Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-lg">Sauces</h2>
                <button onClick={() => { setNewSauce({ name: '', description: '', price: '', image: '' }); setAddItemModal('sauce'); }}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white flex items-center gap-2"
                  style={{ background: '#007AFF', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' }}>
                  <Plus className="w-4 h-4" /> Add Sauce
                </button>
              </div>
              <div className="space-y-3">
                {menuSauces.map(sauce => (
                  <div key={sauce.id} className="rounded-2xl overflow-hidden flex items-center gap-4 p-3" style={{ background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', opacity: sauce.available ? 1 : 0.5 }}>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold truncate">{sauce.name}</p>
                      <p className="text-xs text-gray-400 truncate">{sauce.description}</p>
                      {editingSauceId === sauce.id ? (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-semibold text-gray-500">₱</span>
                          <input type="number" defaultValue={sauce.price} autoFocus
                            className="w-24 px-2 py-1 rounded-lg text-sm outline-none border font-bold"
                            style={{ borderColor: '#007AFF' }}
                            onBlur={e => {
                              const val = parseFloat(e.target.value);
                              if (!isNaN(val) && val > 0) persistMenuSauces(menuSauces.map(s => s.id === sauce.id ? { ...s, price: val } : s));
                              setEditingSauceId(null);
                            }}
                            onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') setEditingSauceId(null); }}
                          />
                          <span className="text-xs text-gray-400">Enter to save</span>
                        </div>
                      ) : (
                        <button onClick={() => setEditingSauceId(sauce.id)} className="mt-1 text-sm font-bold text-primary hover:underline text-left">
                          ₱{sauce.price.toFixed(2)} <span className="text-xs font-normal text-gray-400">(tap to edit)</span>
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => persistMenuSauces(menuSauces.map(s => s.id === sauce.id ? { ...s, available: !s.available } : s))}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                        style={{ background: sauce.available ? 'rgba(52,199,89,0.12)' : 'rgba(255,59,48,0.1)', color: sauce.available ? '#34C759' : '#FF3B30' }}>
                        {sauce.available ? 'Available' : 'Hidden'}
                      </button>
                      <button onClick={() => persistMenuSauces(menuSauces.filter(s => s.id !== sauce.id))}
                        className="p-2 rounded-xl" style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Drinks Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-lg">Drinks</h2>
                <button onClick={() => { setNewDrink({ name: '', image: '', sizes: [{ size: 'Regular', price: '' }] }); setAddItemModal('drink'); }}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white flex items-center gap-2"
                  style={{ background: '#007AFF', boxShadow: '0 4px 12px rgba(0,122,255,0.3)' }}>
                  <Plus className="w-4 h-4" /> Add Drink
                </button>
              </div>
              <div className="space-y-3">
                {menuDrinks.map(drink => (
                  <div key={drink.id} className="rounded-2xl overflow-hidden" style={{ background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', opacity: drink.available ? 1 : 0.5 }}>
                    <div className="flex items-center gap-4 p-3" style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                      <img src={drink.image} alt={drink.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop'; }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold">{drink.name}</p>
                        <p className="text-xs text-gray-400">{drink.sizes.length} size{drink.sizes.length !== 1 ? 's' : ''}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => persistMenuDrinks(menuDrinks.map(d => d.id === drink.id ? { ...d, available: !d.available } : d))}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                          style={{ background: drink.available ? 'rgba(52,199,89,0.12)' : 'rgba(255,59,48,0.1)', color: drink.available ? '#34C759' : '#FF3B30' }}>
                          {drink.available ? 'Available' : 'Hidden'}
                        </button>
                        <button onClick={() => persistMenuDrinks(menuDrinks.filter(d => d.id !== drink.id))}
                          className="p-2 rounded-xl" style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {/* Sizes */}
                    <div className="px-4 py-3 space-y-2">
                      {drink.sizes.map((sz, si) => (
                        <div key={si} className="flex items-center gap-3">
                          <input value={sz.size}
                            onChange={e => persistMenuDrinks(menuDrinks.map(d => d.id === drink.id ? { ...d, sizes: d.sizes.map((s, i) => i === si ? { ...s, size: e.target.value } : s) } : d))}
                            className="flex-1 px-3 py-1.5 rounded-lg text-sm outline-none" style={{ border: '1px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
                          <span className="text-sm font-semibold text-gray-400">₱</span>
                          <input type="number" value={sz.price}
                            onChange={e => persistMenuDrinks(menuDrinks.map(d => d.id === drink.id ? { ...d, sizes: d.sizes.map((s, i) => i === si ? { ...s, price: parseFloat(e.target.value) || 0 } : s) } : d))}
                            className="w-20 px-3 py-1.5 rounded-lg text-sm outline-none font-bold" style={{ border: '1px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
                          <button onClick={() => persistMenuDrinks(menuDrinks.map(d => d.id === drink.id ? { ...d, sizes: d.sizes.filter((_, i) => i !== si) } : d))}
                            className="p-1.5 rounded-lg" style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}>
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button onClick={() => persistMenuDrinks(menuDrinks.map(d => d.id === drink.id ? { ...d, sizes: [...d.sizes, { size: 'New Size', price: 0 }] } : d))}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
                        style={{ background: 'rgba(0,122,255,0.08)', color: '#007AFF' }}>
                        <Plus className="w-3 h-3" /> Add Size
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Rider Modal */}
      {addRiderOpen && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setAddRiderOpen(false)} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md z-50 rounded-2xl overflow-hidden" style={{ background: 'white', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
              <h3 className="font-bold text-lg">Add New Rider</h3>
              <button onClick={() => setAddRiderOpen(false)} className="p-2 rounded-xl bg-gray-100"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              {[{ label: 'Full Name', key: 'name', ph: 'Juan dela Cruz', type: 'text' }, { label: 'Phone', key: 'phone', ph: '+63 912 345 6789', type: 'tel' }].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-semibold mb-1.5">{f.label}</label>
                  <input type={f.type} placeholder={f.ph} value={newRider[f.key as keyof typeof newRider]}
                    onChange={e => setNewRider(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl outline-none" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
                </div>
              ))}
              <button onClick={addRider} disabled={!newRider.name || !newRider.phone}
                className="w-full py-3 rounded-xl font-semibold text-sm transition-all"
                style={{ background: newRider.name && newRider.phone ? '#007AFF' : 'rgba(0,0,0,0.08)', color: newRider.name && newRider.phone ? 'white' : '#8E8E93' }}>
                Add Rider
              </button>
            </div>
          </div>
        </>
      )}

      {/* Add Sauce Modal */}
      {addItemModal === 'sauce' && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setAddItemModal(null)} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md z-50 rounded-2xl overflow-hidden" style={{ background: 'white', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
              <h3 className="font-bold text-lg">Add New Sauce</h3>
              <button onClick={() => setAddItemModal(null)} className="p-2 rounded-xl bg-gray-100"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-semibold mb-1.5">Name</label>
                <input value={newSauce.name} onChange={e => setNewSauce(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Chili Garlic" className="w-full px-4 py-3 rounded-xl outline-none" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Description</label>
                <input value={newSauce.description} onChange={e => setNewSauce(p => ({ ...p, description: e.target.value }))} placeholder="e.g. Spicy and garlicky" className="w-full px-4 py-3 rounded-xl outline-none" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Price (₱)</label>
                <input type="number" value={newSauce.price} onChange={e => setNewSauce(p => ({ ...p, price: e.target.value }))} placeholder="0.00" className="w-full px-4 py-3 rounded-xl outline-none" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
              </div>
              <button
                disabled={!newSauce.name || !newSauce.price}
                onClick={() => {
                  const sauce: Sauce = { id: 's' + Date.now(), name: newSauce.name, description: newSauce.description, price: parseFloat(newSauce.price) || 0, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', available: true };
                  persistMenuSauces([...menuSauces, sauce]);
                  setAddItemModal(null);
                }}
                className="w-full py-3 rounded-xl font-semibold text-sm"
                style={{ background: newSauce.name && newSauce.price ? '#007AFF' : 'rgba(0,0,0,0.08)', color: newSauce.name && newSauce.price ? 'white' : '#8E8E93' }}>
                Add Sauce
              </button>
            </div>
          </div>
        </>
      )}

      {/* Add Drink Modal */}
      {addItemModal === 'drink' && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setAddItemModal(null)} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md z-50 rounded-2xl overflow-hidden" style={{ background: 'white', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
              <h3 className="font-bold text-lg">Add New Drink</h3>
              <button onClick={() => setAddItemModal(null)} className="p-2 rounded-xl bg-gray-100"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Image upload */}
              <div>
                <label className="block text-sm font-semibold mb-2">Photo</label>
                <label className="flex flex-col items-center justify-center w-full h-32 rounded-xl cursor-pointer"
                  style={{ border: '2px dashed rgba(0,0,0,0.15)', background: newDrink.image ? 'transparent' : 'rgba(0,0,0,0.02)' }}>
                  {newDrink.image
                    ? <img src={newDrink.image} className="w-full h-full object-cover rounded-xl" />
                    : <><div className="text-3xl mb-1">📷</div><span className="text-sm text-gray-400">Tap to upload photo</span></>}
                  <input type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) uploadImage(f, url => setNewDrink(p => ({ ...p, image: url }))); }} />
                </label>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Name</label>
                <input value={newDrink.name} onChange={e => setNewDrink(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Mango Juice" className="w-full px-4 py-3 rounded-xl outline-none" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">Sizes & Prices</label>
                {newDrink.sizes.map((sz, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input value={sz.size} onChange={e => setNewDrink(p => ({ ...p, sizes: p.sizes.map((s, si) => si === i ? { ...s, size: e.target.value } : s) }))} placeholder="Size name" className="flex-1 px-3 py-2 rounded-xl outline-none text-sm" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
                    <input type="number" value={sz.price} onChange={e => setNewDrink(p => ({ ...p, sizes: p.sizes.map((s, si) => si === i ? { ...s, price: e.target.value } : s) }))} placeholder="₱" className="w-20 px-3 py-2 rounded-xl outline-none text-sm" style={{ border: '1.5px solid rgba(0,0,0,0.1)', background: 'rgba(0,0,0,0.02)' }} />
                    {newDrink.sizes.length > 1 && <button onClick={() => setNewDrink(p => ({ ...p, sizes: p.sizes.filter((_, si) => si !== i) }))} className="p-2 rounded-xl" style={{ background: 'rgba(255,59,48,0.08)', color: '#FF3B30' }}><X className="w-4 h-4" /></button>}
                  </div>
                ))}
                <button onClick={() => setNewDrink(p => ({ ...p, sizes: [...p.sizes, { size: '', price: '' }] }))}
                  className="text-sm font-semibold px-3 py-2 rounded-xl flex items-center gap-1"
                  style={{ background: 'rgba(0,122,255,0.08)', color: '#007AFF' }}>
                  <Plus className="w-3.5 h-3.5" /> Add Size
                </button>
              </div>
              <button
                disabled={!newDrink.name || newDrink.sizes.some(s => !s.size || !s.price)}
                onClick={() => {
                  const drink: Drink = { id: 'd' + Date.now(), name: newDrink.name, image: newDrink.image || 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=300&fit=crop', sizes: newDrink.sizes.map(s => ({ size: s.size, price: parseFloat(s.price as string) || 0 })), available: true };
                  persistMenuDrinks([...menuDrinks, drink]);
                  setAddItemModal(null);
                }}
                className="w-full py-3 rounded-xl font-semibold text-sm"
                style={{ background: newDrink.name && newDrink.sizes.every(s => s.size && s.price) ? '#007AFF' : 'rgba(0,0,0,0.08)', color: newDrink.name && newDrink.sizes.every(s => s.size && s.price) ? 'white' : '#8E8E93' }}>
                Add Drink
              </button>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <>
          <div className="fixed inset-0 z-50" style={{ background: 'rgba(0,0,0,0.5)' }} />
          <div className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-sm z-50 rounded-2xl p-6 text-center" style={{ background: 'white', boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(255,59,48,0.1)' }}>
              <Trash2 className="w-7 h-7" style={{ color: '#FF3B30' }} />
            </div>
            <h3 className="font-bold text-lg mb-2">Delete Order?</h3>
            <p className="text-sm mb-6 text-gray-400">This will permanently remove the order.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-3 rounded-xl font-semibold text-sm bg-gray-100">Cancel</button>
              <button onClick={() => deleteOrder(deleteConfirmId)} className="flex-1 py-3 rounded-xl font-semibold text-sm text-white" style={{ background: '#FF3B30' }}>Delete</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
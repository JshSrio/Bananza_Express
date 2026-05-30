import { useEffect, useState } from 'react';
import { X, MapPin, Clock, Phone, User, Navigation } from 'lucide-react';
import { Order } from '../App';

interface SimpleMapTrackingProps {
  order: Order;
  onClose: () => void;
}

export default function SimpleMapTracking({ order, onClose }: SimpleMapTrackingProps) {
  const [progress, setProgress] = useState(0);
  const [currentStatus, setCurrentStatus] = useState(order.status);
  const [eta, setEta] = useState(45);
  const [driverInfo] = useState({
    name: 'Juan dela Cruz',
    phone: '+63 912 345 6789',
    vehicle: 'Motorcycle',
    plate: 'ABC 1234'
  });

  // Simulate delivery progress
  useEffect(() => {
    if (currentStatus === 'delivered') return;

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 1;

      if (currentProgress >= 100) {
        clearInterval(interval);
        setCurrentStatus('delivered');
        setEta(0);
        setProgress(100);
        return;
      }

      setProgress(currentProgress);

      // Update ETA
      const remainingTime = Math.max(0, 45 - Math.floor(currentProgress * 0.45));
      setEta(remainingTime);

      // Update status based on progress
      if (currentProgress > 20 && currentStatus === 'pending') {
        setCurrentStatus('preparing');
      } else if (currentProgress > 40 && currentStatus === 'preparing') {
        setCurrentStatus('out-for-delivery');
      }
    }, 500);

    return () => clearInterval(interval);
  }, [currentStatus]);

  const getStatusInfo = () => {
    switch (currentStatus) {
      case 'pending':
        return { text: 'Order Received', color: 'text-red-600', bg: 'bg-red-50' };
      case 'preparing':
        return { text: 'Preparing Your Order', color: 'text-orange-600', bg: 'bg-orange-50' };
      case 'out-for-delivery':
        return { text: 'On the Way', color: 'text-blue-600', bg: 'bg-blue-50' };
      case 'delivered':
        return { text: 'Delivered', color: 'text-green-600', bg: 'bg-green-50' };
      default:
        return { text: 'Processing', color: 'text-gray-600', bg: 'bg-gray-50' };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />

      {/* Tracking Modal */}
      <div className="fixed inset-4 sm:inset-8 bg-background rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="glass border-b border-border/50 p-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight">Track Your Order</h2>
            <p className="text-sm text-muted-foreground font-mono">{order.orderNumber}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted/50 rounded-xl transition-all ios-button"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Map Container */}
        <div className="flex-1 relative bg-gradient-to-br from-blue-50 to-blue-100 overflow-hidden">
          {/* Simple Route Visualization */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">
            {/* Background grid pattern */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,122,255,0.1)" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="400" height="300" fill="url(#grid)" />

            {/* Route line */}
            <line
              x1="80"
              y1="150"
              x2="320"
              y2="150"
              stroke="#007AFF"
              strokeWidth="4"
              strokeDasharray="8,4"
              opacity="0.3"
            />

            {/* Restaurant marker (start) */}
            <g transform="translate(80, 150)">
              <circle r="20" fill="#007AFF" />
              <circle r="16" fill="white" />
              <text x="0" y="6" textAnchor="middle" fontSize="20" fill="#007AFF">🏪</text>
            </g>
            <text x="80" y="190" textAnchor="middle" fontSize="12" fill="#666" fontWeight="600">Restaurant</text>

            {/* Destination marker (end) */}
            <g transform="translate(320, 150)">
              <circle r="20" fill="#FF3B30" />
              <circle r="16" fill="white" />
              <text x="0" y="6" textAnchor="middle" fontSize="20" fill="#FF3B30">🏠</text>
            </g>
            <text x="320" y="190" textAnchor="middle" fontSize="12" fill="#666" fontWeight="600">Your Location</text>

            {/* Driver marker (moving) */}
            <g transform={`translate(${80 + (240 * progress / 100)}, 150)`} className="transition-transform duration-500">
              {/* Pulsing circle */}
              <circle r="30" fill="#34C759" opacity="0.2" className="animate-ping" />
              <circle r="18" fill="#34C759" />
              <circle r="14" fill="white" />
              {/* Driver icon */}
              <Navigation
                x="-6"
                y="-6"
                width="12"
                height="12"
                fill="#34C759"
                className="transform rotate-90"
              />
            </g>

            {/* Progress indicator */}
            <line
              x1="80"
              y1="150"
              x2={80 + (240 * progress / 100)}
              y2="150"
              stroke="#34C759"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>

          {/* Floating Status Card */}
          <div className="absolute top-4 left-4 right-4 ios-card smooth-shadow-lg p-4 z-10">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${statusInfo.bg} ${statusInfo.color} mb-3`}>
              <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <span className="font-semibold text-sm">{statusInfo.text}</span>
            </div>

            {currentStatus !== 'delivered' && (
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">ETA: {eta} minutes</span>
              </div>
            )}

            {currentStatus === 'delivered' && (
              <div className="text-sm text-green-600 font-medium">
                Your order has been delivered. Enjoy your meal!
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="absolute bottom-20 left-4 right-4 ios-card p-4 z-10">
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="font-semibold">Delivery Progress</span>
              <span className="font-mono font-semibold text-primary">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Driver Info Card */}
          {currentStatus === 'out-for-delivery' && (
            <div className="absolute bottom-4 left-4 right-4 ios-card smooth-shadow-lg p-4 z-10">
              <p className="font-semibold mb-3 text-sm">Your Delivery Rider</p>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{driverInfo.name}</p>
                  <p className="text-xs text-muted-foreground">{driverInfo.vehicle} • {driverInfo.plate}</p>
                </div>
                <a
                  href={`tel:${driverInfo.phone}`}
                  className="p-3 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-all ios-button"
                >
                  <Phone className="w-5 h-5" />
                </a>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3" />
                <span>Delivering to: {order.deliveryAddress}, {order.city}</span>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Footer */}
        <div className="glass border-t border-border/50 p-4">
          <div className="flex items-center justify-between text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Total Amount</p>
              <p className="font-mono text-xl font-bold">₱{order.total.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground mb-1">Payment</p>
              <p className="font-medium">{order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

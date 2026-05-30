import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { X, MapPin, Clock, Phone, User } from 'lucide-react';
import { Order } from '../App';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface LeafletTrackingProps {
  order: Order;
  onClose: () => void;
}

interface DriverLocation {
  lat: number;
  lng: number;
}

// Fix Leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom marker icons using Data URLs
const driverIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill="#007AFF" stroke="white" stroke-width="3"/>
      <circle cx="20" cy="20" r="6" fill="white"/>
    </svg>
  `),
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

const destinationIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <path d="M20 5 C15 5 10 9 10 15 C10 23 20 35 20 35 C20 35 30 23 30 15 C30 9 25 5 20 5 Z" fill="#FF3B30" stroke="white" stroke-width="2"/>
      <circle cx="20" cy="15" r="5" fill="white"/>
    </svg>
  `),
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

// Component to fit map bounds
function MapBoundsFitter({ restaurantLocation, customerLocation }: { restaurantLocation: [number, number], customerLocation: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    const bounds = L.latLngBounds([restaurantLocation, customerLocation]);
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [map, restaurantLocation, customerLocation]);

  return null;
}

export default function LeafletTracking({ order, onClose }: LeafletTrackingProps) {
  // Restaurant location (Manila coordinates)
  const restaurantLocation: [number, number] = [14.5995, 120.9842];

  // Simulate customer location
  const customerLocation: [number, number] = [14.6091, 120.9823];

  const [driverLocation, setDriverLocation] = useState<[number, number]>(restaurantLocation);
  const [currentStatus, setCurrentStatus] = useState(order.status);
  const [eta, setEta] = useState(45); // minutes
  const [driverInfo] = useState({
    name: 'Juan dela Cruz',
    phone: '+63 912 345 6789',
    vehicle: 'Motorcycle',
    plate: 'ABC 1234'
  });

  // Simulate driver movement
  useEffect(() => {
    if (currentStatus === 'delivered') return;

    let progress = 0;
    const steps = 100;
    const interval = setInterval(() => {
      progress += 1;

      if (progress >= steps) {
        clearInterval(interval);
        setCurrentStatus('delivered');
        setEta(0);
        return;
      }

      // Calculate position along the route
      const lat = restaurantLocation[0] + (customerLocation[0] - restaurantLocation[0]) * (progress / steps);
      const lng = restaurantLocation[1] + (customerLocation[1] - restaurantLocation[1]) * (progress / steps);

      setDriverLocation([lat, lng]);

      // Update ETA
      const remainingTime = Math.max(0, 45 - Math.floor((progress / steps) * 45));
      setEta(remainingTime);

      // Update status based on progress
      if (progress > 20 && currentStatus === 'pending') {
        setCurrentStatus('preparing');
      } else if (progress > 40 && currentStatus === 'preparing') {
        setCurrentStatus('out-for-delivery');
      }
    }, 500); // Update every 500ms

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

  // Route line coordinates
  const routeLine: [number, number][] = [restaurantLocation, customerLocation];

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

        {/* Map Container */}
        <div className="flex-1 relative">
          <MapContainer
            center={[14.6043, 120.9916]}
            zoom={14}
            style={{ height: '100%', width: '100%' }}
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapBoundsFitter restaurantLocation={restaurantLocation} customerLocation={customerLocation} />
            <Polyline
              positions={routeLine}
              color="#007AFF"
              weight={4}
              opacity={0.8}
            />
            <Marker
              key="driver-marker"
              position={driverLocation}
              icon={driverIcon}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-semibold">{driverInfo.name}</p>
                  <p className="text-xs text-gray-600">{driverInfo.vehicle}</p>
                </div>
              </Popup>
            </Marker>
            <Marker
              key="destination-marker"
              position={customerLocation}
              icon={destinationIcon}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-semibold">Delivery Location</p>
                  <p className="text-xs text-gray-600">{order.deliveryAddress}</p>
                </div>
              </Popup>
            </Marker>
          </MapContainer>

          {/* Floating Status Card */}
          <div className="absolute top-4 left-4 right-4 ios-card smooth-shadow-lg p-4">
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

          {/* Driver Info Card */}
          {currentStatus === 'out-for-delivery' && (
            <div className="absolute bottom-4 left-4 right-4 ios-card smooth-shadow-lg p-4">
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

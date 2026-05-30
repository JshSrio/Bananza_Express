import { useEffect, useRef, useState } from 'react';
import { X, MapPin, Clock, Phone, User } from 'lucide-react';
import { Order } from '../App';

interface DeliveryTrackingProps {
  order: Order;
  onClose: () => void;
}

interface DriverLocation {
  lat: number;
  lng: number;
}

export default function DeliveryTracking({ order, onClose }: DeliveryTrackingProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [driverMarker, setDriverMarker] = useState<google.maps.Marker | null>(null);
  const [destinationMarker, setDestinationMarker] = useState<google.maps.Marker | null>(null);
  const [routePath, setRoutePath] = useState<google.maps.Polyline | null>(null);
  const [currentStatus, setCurrentStatus] = useState(order.status);
  const [eta, setEta] = useState(45); // minutes
  const [driverInfo] = useState({
    name: 'Juan dela Cruz',
    phone: '+63 912 345 6789',
    vehicle: 'Motorcycle',
    plate: 'ABC 1234'
  });

  // Restaurant location (default Manila coordinates)
  const restaurantLocation = { lat: 14.5995, lng: 120.9842 };

  // Simulate customer location (you can geocode the actual address later)
  const customerLocation = { lat: 14.6091, lng: 120.9823 };

  // Initialize Google Map
  useEffect(() => {
    if (!mapRef.current || map) return;

    // Check if Google Maps is loaded
    if (typeof google === 'undefined') {
      // Google Maps not loaded - fallback UI will be shown
      return;
    }

    try {
      const newMap = new google.maps.Map(mapRef.current, {
        center: restaurantLocation,
        zoom: 14,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ],
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });

      setMap(newMap);
    } catch (error) {
      console.error('Error initializing Google Maps:', error);
    }
  }, []);

  // Add markers and route
  useEffect(() => {
    if (!map || typeof google === 'undefined') return;

    try {
      // Destination marker (customer)
      const destMarker = new google.maps.Marker({
        position: customerLocation,
        map: map,
        title: 'Delivery Location',
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#FF3B30',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
      });
      setDestinationMarker(destMarker);

      // Driver marker
      const drvMarker = new google.maps.Marker({
        position: restaurantLocation,
        map: map,
        title: 'Delivery Driver',
        icon: {
          path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
          fillColor: '#007AFF',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 1.5,
          anchor: new google.maps.Point(12, 24),
        },
      });
      setDriverMarker(drvMarker);

      // Draw route line
      const path = new google.maps.Polyline({
        path: [restaurantLocation, customerLocation],
        geodesic: true,
        strokeColor: '#007AFF',
        strokeOpacity: 0.8,
        strokeWeight: 4,
        map: map,
      });
      setRoutePath(path);

      // Fit bounds to show both markers
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(restaurantLocation);
      bounds.extend(customerLocation);
      map.fitBounds(bounds);

      return () => {
        destMarker.setMap(null);
        drvMarker.setMap(null);
        path.setMap(null);
      };
    } catch (error) {
      console.error('Error adding markers to map:', error);
    }
  }, [map]);

  // Simulate delivery progress (works with or without Google Maps)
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

      // Update driver marker position if Google Maps is available
      if (driverMarker && typeof google !== 'undefined') {
        const lat = restaurantLocation.lat + (customerLocation.lat - restaurantLocation.lat) * (progress / steps);
        const lng = restaurantLocation.lng + (customerLocation.lng - restaurantLocation.lng) * (progress / steps);
        driverMarker.setPosition({ lat, lng });
      }

      // Update ETA (always update, even without map)
      const remainingTime = Math.max(0, 45 - Math.floor((progress / steps) * 45));
      setEta(remainingTime);

      // Update status based on progress (always update, even without map)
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
          <div ref={mapRef} className="w-full h-full bg-muted" >
            {!map && (
              <div className="w-full h-full flex items-center justify-center flex-col gap-4 p-8 text-center">
                <MapPin className="w-16 h-16 text-primary" />
                <div>
                  <h3 className="font-display text-xl font-bold mb-2">Live Tracking</h3>
                  <p className="text-muted-foreground mb-4">
                    To enable live map tracking, please add your Google Maps API key.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    See <code className="bg-muted px-2 py-1 rounded">GOOGLE_MAPS_SETUP.md</code> for instructions.
                  </p>
                </div>
                <div className="mt-4 p-4 bg-background rounded-lg border border-border max-w-sm">
                  <p className="text-sm font-semibold mb-2">Current Status</p>
                  <div className="text-left space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-600"></div>
                      <span>Order confirmed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${currentStatus !== 'pending' ? 'bg-green-600' : 'bg-muted-foreground'}`}></div>
                      <span>Preparing your order</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${currentStatus === 'out-for-delivery' || currentStatus === 'delivered' ? 'bg-green-600' : 'bg-muted-foreground'}`}></div>
                      <span>Out for delivery</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${currentStatus === 'delivered' ? 'bg-green-600' : 'bg-muted-foreground'}`}></div>
                      <span>Delivered</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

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
                ✅ Your order has been delivered. Enjoy your meal!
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

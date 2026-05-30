import { useEffect, useRef, useState } from 'react';
import { X, MapPin, Clock, Phone, User, Navigation } from 'lucide-react';
import { Order } from '../App';

interface RealMapTrackingProps {
  order: Order;
  onClose: () => void;
}

interface DriverLocation {
  lat: number;
  lng: number;
  timestamp: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
}

export default function RealMapTracking({ order, onClose }: RealMapTrackingProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [driverMarker, setDriverMarker] = useState<google.maps.Marker | null>(null);
  const [destinationMarker, setDestinationMarker] = useState<google.maps.Marker | null>(null);
  const [routePath, setRoutePath] = useState<google.maps.Polyline | null>(null);
  const [currentStatus, setCurrentStatus] = useState(order.status);
  const [eta, setEta] = useState(45);
  const [currentLocation, setCurrentLocation] = useState<DriverLocation | null>(null);
  const [driverInfo] = useState({
    name: 'Juan dela Cruz',
    phone: '+63 912 345 6789',
    vehicle: 'Motorcycle',
    plate: 'ABC 1234'
  });

  // Real Manila coordinates
  const restaurantLocation = { lat: 14.5995, lng: 120.9842 }; // Malate, Manila
  const customerLocation = { lat: 14.6091, lng: 120.9823 }; // Ermita, Manila

  // Initialize Google Map
  useEffect(() => {
    if (!mapRef.current || map) return;

    if (typeof google === 'undefined') {
      return;
    }

    try {
      const newMap = new google.maps.Map(mapRef.current, {
        center: { lat: 14.6043, lng: 120.9833 },
        zoom: 15,
        mapTypeId: 'roadmap',
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: true,
        fullscreenControl: true,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'on' }]
          }
        ],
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
        title: order.deliveryAddress,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: '#FF3B30',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3,
        },
        animation: google.maps.Animation.DROP,
      });

      const destInfoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <strong style="color: #FF3B30;">Delivery Location</strong><br/>
            <span style="font-size: 12px;">${order.deliveryAddress}</span><br/>
            <span style="font-size: 11px; color: #666;">${order.city}</span>
          </div>
        `
      });

      destMarker.addListener('click', () => {
        destInfoWindow.open(map, destMarker);
      });

      setDestinationMarker(destMarker);

      // Driver marker
      const drvMarker = new google.maps.Marker({
        position: restaurantLocation,
        map: map,
        title: `${driverInfo.name} - ${driverInfo.vehicle}`,
        icon: {
          path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
          fillColor: '#34C759',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 2,
          anchor: new google.maps.Point(12, 24),
        },
        animation: google.maps.Animation.DROP,
      });

      const driverInfoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <strong style="color: #34C759;">Your Delivery Rider</strong><br/>
            <span style="font-size: 12px;">${driverInfo.name}</span><br/>
            <span style="font-size: 11px; color: #666;">${driverInfo.vehicle} • ${driverInfo.plate}</span>
          </div>
        `
      });

      drvMarker.addListener('click', () => {
        driverInfoWindow.open(map, drvMarker);
      });

      setDriverMarker(drvMarker);

      // Draw route line
      const path = new google.maps.Polyline({
        path: [restaurantLocation, customerLocation],
        geodesic: true,
        strokeColor: '#007AFF',
        strokeOpacity: 0.6,
        strokeWeight: 4,
        map: map,
      });
      setRoutePath(path);

      // Fit bounds to show both markers
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(restaurantLocation);
      bounds.extend(customerLocation);
      map.fitBounds(bounds);

      // Add some padding
      setTimeout(() => {
        map.setZoom(map.getZoom()! - 0.5);
      }, 100);

      return () => {
        destMarker.setMap(null);
        drvMarker.setMap(null);
        path.setMap(null);
      };
    } catch (error) {
      console.error('Error adding markers to map:', error);
    }
  }, [map]);

  // Simulate realistic GPS tracking (in production, this would be real GPS data)
  useEffect(() => {
    if (!driverMarker || currentStatus === 'delivered' || typeof google === 'undefined') return;

    let progress = 0;
    const steps = 100;

    // Calculate realistic route points with slight variations (simulating real GPS)
    const getRealisticLocation = (progress: number): DriverLocation => {
      const t = progress / steps;

      // Base linear interpolation
      let lat = restaurantLocation.lat + (customerLocation.lat - restaurantLocation.lat) * t;
      let lng = restaurantLocation.lng + (customerLocation.lng - restaurantLocation.lng) * t;

      // Add slight random variations to simulate real GPS movement
      const variation = 0.00008; // About 8-10 meters
      lat += (Math.random() - 0.5) * variation;
      lng += (Math.random() - 0.5) * variation;

      // Calculate heading (direction of travel)
      const heading = Math.atan2(
        customerLocation.lng - restaurantLocation.lng,
        customerLocation.lat - restaurantLocation.lat
      ) * (180 / Math.PI);

      // Simulate speed in km/h (motorcycle in Manila traffic)
      const speed = 15 + Math.random() * 10; // 15-25 km/h

      return {
        lat,
        lng,
        timestamp: Date.now(),
        accuracy: 5 + Math.random() * 10, // GPS accuracy in meters
        heading: heading,
        speed: speed
      };
    };

    const interval = setInterval(() => {
      progress += 1;

      if (progress >= steps) {
        clearInterval(interval);
        setCurrentStatus('delivered');
        setEta(0);
        return;
      }

      // Get realistic GPS location
      const location = getRealisticLocation(progress);
      setCurrentLocation(location);

      // Update driver marker position
      driverMarker.setPosition({ lat: location.lat, lng: location.lng });

      // Update route to show completed path
      if (routePath) {
        const completedPath = new google.maps.Polyline({
          path: [restaurantLocation, { lat: location.lat, lng: location.lng }],
          geodesic: true,
          strokeColor: '#34C759',
          strokeOpacity: 1,
          strokeWeight: 5,
          map: map,
        });
      }

      // Update ETA based on progress and speed
      const remainingDistance = (1 - t) * 2.5; // Approximate 2.5 km total
      const estimatedTime = location.speed > 0 ? (remainingDistance / location.speed) * 60 : 45;
      setEta(Math.max(1, Math.round(estimatedTime)));

      // Update status based on progress
      if (progress > 20 && currentStatus === 'pending') {
        setCurrentStatus('preparing');
      } else if (progress > 40 && currentStatus === 'preparing') {
        setCurrentStatus('out-for-delivery');
      }
    }, 500); // Update every 500ms (simulating real-time GPS updates)

    return () => clearInterval(interval);
  }, [driverMarker, currentStatus]);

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
            <h2 className="font-display text-xl font-bold tracking-tight">Live GPS Tracking</h2>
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
          <div ref={mapRef} className="w-full h-full bg-muted">
            {!map && (
              <div className="w-full h-full flex items-center justify-center flex-col gap-4 p-8 text-center">
                <Navigation className="w-16 h-16 text-primary animate-pulse" />
                <div>
                  <h3 className="font-display text-xl font-bold mb-2">Real-Time GPS Tracking</h3>
                  <p className="text-muted-foreground mb-4">
                    Loading interactive map with live rider location...
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Add Google Maps API key to enable live tracking.
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    See <code className="bg-muted px-2 py-1 rounded">GOOGLE_MAPS_SETUP.md</code>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Floating Status Card */}
          <div className="absolute top-4 left-4 right-4 ios-card smooth-shadow-lg p-4 z-10">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${statusInfo.bg} ${statusInfo.color} mb-3`}>
              <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <span className="font-semibold text-sm">{statusInfo.text}</span>
            </div>

            {currentStatus !== 'delivered' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">ETA: {eta} minutes</span>
                </div>
                {currentLocation && (
                  <div className="text-xs text-muted-foreground space-y-1">
                    <div className="flex items-center gap-2">
                      <Navigation className="w-3 h-3" />
                      <span>GPS: {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}</span>
                    </div>
                    {currentLocation.accuracy && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3 h-3" />
                        <span>Accuracy: ±{currentLocation.accuracy.toFixed(0)}m</span>
                      </div>
                    )}
                    {currentLocation.speed && (
                      <div className="flex items-center gap-2">
                        <span>Speed: {currentLocation.speed.toFixed(1)} km/h</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {currentStatus === 'delivered' && (
              <div className="text-sm text-green-600 font-medium">
                Your order has been delivered. Enjoy your meal!
              </div>
            )}
          </div>

          {/* Driver Info Card */}
          {currentStatus === 'out-for-delivery' && map && (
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

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";

interface Restaurant {
  lat: number;
  lng: number;
  name: string;
  rating: number;
  city: string;
}

interface Props {
  restaurants: Restaurant[];
}

export function RestaurantMap({ restaurants }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || restaurants.length === 0) return;

    // Clear previous map
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    // Find center
    const avgLat = restaurants.reduce((sum, r) => sum + r.lat, 0) / restaurants.length;
    const avgLng = restaurants.reduce((sum, r) => sum + r.lng, 0) / restaurants.length;

    // Create map
    const map = L.map(mapRef.current).setView([avgLat, avgLng], 4);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Add markers with clustering (simple approach - limit markers shown)
    const displayRestaurants = restaurants.slice(0, 200);

    displayRestaurants.forEach((r) => {
      const color = r.rating >= 4 ? "#22c55e" : r.rating >= 3 ? "#f59e0b" : r.rating >= 2 ? "#ef4444" : "#6b7280";
      
      const icon = L.divIcon({
        html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
        className: "custom-marker",
        iconSize: [12, 12],
      });

      L.marker([r.lat, r.lng], { icon })
        .bindPopup(`
          <div style="font-family: system-ui; min-width: 150px;">
            <strong style="font-size: 14px;">${r.name}</strong><br/>
            <span style="color: #666;">📍 ${r.city}</span><br/>
            <span style="color: ${color}; font-weight: 600;">⭐ ${r.rating.toFixed(1)}</span>
          </div>
        `)
        .addTo(map);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [restaurants]);

  if (restaurants.length === 0) {
    return (
      <div className="glass-card rounded-xl p-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          Restaurant Locations Map
        </h3>
        <div className="h-[400px] flex items-center justify-center text-muted-foreground">
          No location data available (latitude/longitude missing)
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-xl p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <MapPin className="w-5 h-5 text-primary" />
        Restaurant Locations ({restaurants.length} shown)
      </h3>
      <div ref={mapRef} className="h-[400px] rounded-lg overflow-hidden" />
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-xs text-muted-foreground">Excellent (4+)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500" />
          <span className="text-xs text-muted-foreground">Good (3-4)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-xs text-muted-foreground">Average (2-3)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gray-500" />
          <span className="text-xs text-muted-foreground">Poor (&lt;2)</span>
        </div>
      </div>
    </div>
  );
}
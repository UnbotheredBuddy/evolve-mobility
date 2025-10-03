import { useEffect, useRef } from "react";

interface MapComponentProps {
  pickupLocation?: string;
  dropLocation?: string;
  showRoute?: boolean;
  showDriverLocation?: boolean;
  driverLatitude?: number;
  driverLongitude?: number;
  showSwapStations?: boolean;
  swapStations?: Array<{
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    availableSlots: number;
    totalSlots: number;
  }>;
}

export default function MapComponent({
  pickupLocation,
  dropLocation,
  showRoute = false,
  showDriverLocation = false,
  driverLatitude,
  driverLongitude,
  showSwapStations = false,
  swapStations = []
}: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  // Mock map implementation using SVG
  // In a real app, this would integrate with Google Maps, Mapbox, or similar
  return (
    <div 
      ref={mapRef}
      className="w-full h-full bg-gradient-to-b from-slate-100 to-slate-200 relative overflow-hidden"
      data-testid="map-container"
    >
      {/* Mock road network */}
      <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
        {/* Horizontal roads */}
        <line x1="0" y1="20%" x2="100%" y2="20%" stroke="#666" strokeWidth="2"/>
        <line x1="0" y1="40%" x2="100%" y2="40%" stroke="#666" strokeWidth="2"/>
        <line x1="0" y1="60%" x2="100%" y2="60%" stroke="#666" strokeWidth="2"/>
        <line x1="0" y1="80%" x2="100%" y2="80%" stroke="#666" strokeWidth="2"/>
        
        {/* Vertical roads */}
        <line x1="20%" y1="0" x2="20%" y2="100%" stroke="#666" strokeWidth="2"/>
        <line x1="40%" y1="0" x2="40%" y2="100%" stroke="#666" strokeWidth="2"/>
        <line x1="60%" y1="0" x2="60%" y2="100%" stroke="#666" strokeWidth="2"/>
        <line x1="80%" y1="0" x2="80%" y2="100%" stroke="#666" strokeWidth="2"/>
        
        {/* Route path when showing route */}
        {showRoute && (
          <path 
            d="M 30% 35% Q 50% 40%, 65% 55%" 
            fill="none" 
            stroke="hsl(142 76% 36%)" 
            strokeWidth="3" 
            strokeDasharray="8,4"
            data-testid="route-path"
          />
        )}
      </svg>

      {/* Pickup marker */}
      {pickupLocation && (
        <div 
          className="absolute w-4 h-4 bg-primary rounded-full border-3 border-white shadow-lg z-10"
          style={{ top: "35%", left: "30%" }}
          data-testid="pickup-marker"
        >
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-primary text-white px-2 py-1 rounded text-xs font-medium">
            Pickup
          </div>
        </div>
      )}

      {/* Drop marker */}
      {dropLocation && (
        <div 
          className="absolute w-4 h-4 bg-accent rounded-full border-3 border-white shadow-lg z-10"
          style={{ top: "55%", left: "65%" }}
          data-testid="drop-marker"
        >
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-medium">
            Drop
          </div>
        </div>
      )}

      {/* Driver location marker */}
      {showDriverLocation && driverLatitude && driverLongitude && (
        <div 
          className="absolute z-20"
          style={{ 
            top: `${25 + (driverLatitude - 28.6) * 1000}%`, 
            left: `${20 + (driverLongitude - 77.2) * 1000}%` 
          }}
          data-testid="driver-marker"
        >
          <div className="relative">
            <div className="w-10 h-10 bg-primary rounded-full border-4 border-white shadow-xl flex items-center justify-center animate-pulse">
              🚗
            </div>
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap bg-foreground text-white px-3 py-1 rounded-lg text-xs font-medium">
              Driver arriving
            </div>
          </div>
        </div>
      )}

      {/* Current location marker (user) */}
      <div 
        className="absolute w-6 h-6 bg-blue-500 rounded-full border-3 border-white shadow-lg animate-pulse z-10"
        style={{ top: "45%", left: "50%" }}
        data-testid="user-location-marker"
      ></div>

      {/* Swap station markers */}
      {showSwapStations && swapStations.map((station) => {
        const isAvailable = station.availableSlots > 0;
        return (
          <div
            key={station.id}
            className="absolute z-10 cursor-pointer group"
            style={{ 
              top: `${Math.random() * 60 + 20}%`, 
              left: `${Math.random() * 60 + 20}%` 
            }}
            data-testid={`swap-station-${station.id}`}
          >
            <div className={`w-10 h-10 ${isAvailable ? 'bg-primary' : 'bg-muted-foreground'} rounded-full border-3 border-white shadow-xl flex items-center justify-center`}>
              ⚡
            </div>
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 whitespace-nowrap bg-foreground text-white px-3 py-2 rounded-lg text-xs opacity-0 group-hover:opacity-100 transition-opacity">
              <p className="font-medium">{station.name}</p>
              <p className="text-xs opacity-75">
                {station.availableSlots}/{station.totalSlots} slots
              </p>
            </div>
          </div>
        );
      })}

      {/* Map controls overlay */}
      <div className="absolute bottom-4 right-4 flex flex-col space-y-2 z-10">
        <button 
          className="w-10 h-10 bg-white rounded-lg shadow-lg flex items-center justify-center text-foreground hover:bg-muted"
          data-testid="map-zoom-in"
        >
          +
        </button>
        <button 
          className="w-10 h-10 bg-white rounded-lg shadow-lg flex items-center justify-center text-foreground hover:bg-muted"
          data-testid="map-zoom-out"
        >
          -
        </button>
      </div>
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import MapComponent from "@/components/map-component";
import DriverNavigation from "@/components/driver-navigation";
import { ArrowLeft, Filter, Battery, Star, Navigation, Clock } from "lucide-react";

interface SwapStation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance: string;
  estimatedTime: string;
  availableSlots: number;
  totalSlots: number;
  rating: number;
  swapTime: string;
  isAvailable: boolean;
}

export default function BatterySwap() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedStation, setSelectedStation] = useState<SwapStation | null>(null);
  
  // Query swap stations
  const { data: swapStations = [] } = useQuery({
    queryKey: ["/api/swap-stations"],
  });

  // Mock data for development
  const mockStations: SwapStation[] = [
    {
      id: "station-1",
      name: "Connaught Place Swap Hub",
      address: "Block A, CP, New Delhi",
      latitude: 28.6315,
      longitude: 77.2167,
      distance: "1.2 km",
      estimatedTime: "5 mins",
      availableSlots: 6,
      totalSlots: 10,
      rating: 4.6,
      swapTime: "~3 min",
      isAvailable: true
    },
    {
      id: "station-2",
      name: "Nehru Place Energy Hub",
      address: "Near Metro, Nehru Place",
      latitude: 28.5494,
      longitude: 77.2500,
      distance: "3.5 km",
      estimatedTime: "12 mins",
      availableSlots: 2,
      totalSlots: 8,
      rating: 4.8,
      swapTime: "~4 min",
      isAvailable: true
    },
    {
      id: "station-3",
      name: "Lajpat Nagar Station",
      address: "Central Market, Lajpat Nagar",
      latitude: 28.5679,
      longitude: 77.2431,
      distance: "5.1 km",
      estimatedTime: "18 mins",
      availableSlots: 0,
      totalSlots: 6,
      rating: 4.5,
      swapTime: "~3 min",
      isAvailable: false
    }
  ];

  // Current battery level (in real app, get from vehicle data)
  const currentBattery = 32;
  const rangeLeft = Math.floor(currentBattery * 0.5); // Rough calculation

  const handleBookSlot = (stationId: string) => {
    const station = mockStations.find(s => s.id === stationId);
    if (!station) return;

    toast({
      title: "Slot Booked",
      description: `Slot reserved at ${station.name}. Please arrive within 15 minutes.`,
    });
  };

  const handleGetDirections = (station: SwapStation) => {
    // In real app, integrate with maps for navigation
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;
    window.open(mapsUrl, '_blank');
  };

  const getStatusColor = (availableSlots: number, totalSlots: number) => {
    const ratio = availableSlots / totalSlots;
    if (ratio > 0.5) return "text-primary";
    if (ratio > 0) return "text-accent";
    return "text-destructive";
  };

  const getBatteryColor = () => {
    if (currentBattery > 50) return "from-primary to-accent";
    if (currentBattery > 20) return "from-amber-500 to-orange-500";
    return "from-destructive to-orange-500";
  };

  return (
    <div className="relative h-screen bg-background pb-20">
      {/* Map Container */}
      <div className="absolute inset-0">
        <MapComponent 
          showSwapStations={true}
          swapStations={mockStations}
        />
      </div>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-4 z-10">
        <div className="flex items-center justify-between">
          <Button 
            variant="secondary"
            size="icon"
            className="w-12 h-12 rounded-full shadow-lg"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Button
            variant="secondary"
            className="px-4 py-2 rounded-full shadow-lg text-sm font-medium"
            data-testid="button-filter"
          >
            <Filter className="w-4 h-4 text-primary mr-2" />
            Filter
          </Button>
        </div>
      </div>

      {/* Current Battery Status Card */}
      <div className="absolute top-20 left-4 right-4 z-10">
        <div className={`bg-gradient-to-r ${getBatteryColor()} text-white rounded-2xl p-4 shadow-2xl`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90 mb-1">Current Battery</p>
              <p className="text-3xl font-bold" data-testid="text-current-battery">
                {currentBattery}%
              </p>
              <p className="text-xs opacity-75">~{rangeLeft} km range left</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Battery className="w-8 h-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Swap Stations List */}
      <div className="absolute bottom-0 left-0 right-0 bg-card rounded-t-3xl shadow-2xl z-20 max-h-[45vh] overflow-y-auto">
        <div className="p-6">
          <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4"></div>
          <h3 className="text-xl font-bold text-foreground mb-4">Nearby Swap Stations</h3>

          <div className="space-y-3">
            {mockStations.map((station) => (
              <Card 
                key={station.id} 
                className={`transition-colors ${
                  station.isAvailable 
                    ? station.availableSlots > 5 
                      ? "border-primary bg-primary/5" 
                      : "border-border"
                    : "opacity-60"
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-bold text-foreground mb-1" data-testid={`text-station-${station.id}-name`}>
                        {station.name}
                      </h4>
                      <p className="text-sm text-muted-foreground" data-testid={`text-station-${station.id}-address`}>
                        {station.address}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground" data-testid={`text-station-${station.id}-distance`}>
                        {station.distance}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {station.estimatedTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Available Slots</p>
                        <p className={`text-lg font-bold ${getStatusColor(station.availableSlots, station.totalSlots)}`} 
                           data-testid={`text-station-${station.id}-slots`}>
                          {station.availableSlots}/{station.totalSlots}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Swap Time</p>
                        <p className="text-lg font-bold text-foreground">{station.swapTime}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="font-medium text-sm" data-testid={`text-station-${station.id}-rating`}>
                        {station.rating}
                      </span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleGetDirections(station)}
                      data-testid={`button-directions-${station.id}`}
                    >
                      <Navigation className="w-4 h-4 mr-1" />
                      Directions
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      disabled={!station.isAvailable || station.availableSlots === 0}
                      onClick={() => handleBookSlot(station.id)}
                      data-testid={`button-book-${station.id}`}
                    >
                      {station.availableSlots === 0 ? "Full" : "Book Slot"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <DriverNavigation currentPage="battery" />
    </div>
  );
}

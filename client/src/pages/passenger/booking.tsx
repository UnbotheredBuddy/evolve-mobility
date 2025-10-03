import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import MapComponent from "@/components/map-component";
import { Menu, Bell, Leaf, X, Plus, MapPin, Wallet } from "lucide-react";

interface RideRequest {
  pickupLocation: string;
  dropLocation: string;
  pickupLatitude?: number;
  pickupLongitude?: number;
  dropLatitude?: number;
  dropLongitude?: number;
  distance?: string;
}

interface RideType {
  id: string;
  name: string;
  icon: string;
  waitTime: string;
  fare: number;
  distance: string;
  carbonSaved: string;
  available: boolean;
}

const rideTypes: RideType[] = [
  {
    id: "ev-auto",
    name: "EV Auto",
    icon: "⚡",
    waitTime: "2 min away",
    fare: 85,
    distance: "4.2 km",
    carbonSaved: "-2.5 kg CO₂",
    available: true
  },
  {
    id: "ev-cab",
    name: "EV Cab",
    icon: "🚗",
    waitTime: "5 min away",
    fare: 145,
    distance: "4.2 km",
    carbonSaved: "-3.8 kg CO₂",
    available: true
  }
];

export default function PassengerBooking() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [pickupLocation, setPickupLocation] = useState("Current Location");
  const [dropLocation, setDropLocation] = useState("");
  const [selectedRideType, setSelectedRideType] = useState<RideType>(rideTypes[0]);
  const [showRideOptions, setShowRideOptions] = useState(false);

  // Auto-show ride options when both locations are set
  useEffect(() => {
    if (pickupLocation && dropLocation && dropLocation !== "") {
      setShowRideOptions(true);
    }
  }, [pickupLocation, dropLocation]);

  const bookRideMutation = useMutation({
    mutationFn: async (rideData: RideRequest) => {
      const response = await apiRequest("POST", "/api/rides", {
        ...rideData,
        distance: "4.2",
        fare: selectedRideType.fare.toString()
      });
      return response.json();
    },
    onSuccess: (ride) => {
      toast({
        title: "Ride Booked!",
        description: "Your driver will arrive soon.",
      });
      setLocation(`/tracking/${ride.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Failed to book ride",
        variant: "destructive",
      });
    },
  });

  const handleBookRide = () => {
    if (!pickupLocation || !dropLocation) {
      toast({
        title: "Missing Information",
        description: "Please enter both pickup and drop locations",
        variant: "destructive",
      });
      return;
    }

    bookRideMutation.mutate({
      pickupLocation,
      dropLocation,
      pickupLatitude: 28.6139,
      pickupLongitude: 77.2090,
      dropLatitude: 28.6128,
      dropLongitude: 77.2295,
    });
  };

  return (
    <div className="relative h-screen bg-background">
      {/* Map Container */}
      <div className="absolute inset-0">
        <MapComponent 
          pickupLocation={pickupLocation}
          dropLocation={dropLocation}
          showRoute={showRideOptions}
        />
      </div>

      {/* Top Controls */}
      <div className="absolute top-0 left-0 right-0 p-4 z-10">
        <div className="flex items-center justify-between">
          <Button 
            variant="secondary" 
            size="icon" 
            className="w-12 h-12 rounded-full shadow-lg"
            onClick={() => setLocation("/")}
            data-testid="button-menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex space-x-2">
            <Button 
              variant="secondary" 
              size="icon" 
              className="w-12 h-12 rounded-full shadow-lg bg-primary/10"
              data-testid="button-eco-badge"
            >
              <Leaf className="h-5 w-5 text-primary" />
            </Button>
            <Button 
              variant="secondary" 
              size="icon" 
              className="w-12 h-12 rounded-full shadow-lg"
              data-testid="button-notifications"
            >
              <Bell className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Location Search Card */}
      <div className="absolute top-20 left-4 right-4 z-10">
        <Card className="shadow-2xl">
          <CardContent className="p-4">
            {/* Pickup Location */}
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-3 h-3 rounded-full bg-primary"></div>
              <Input
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="Pickup location"
                className="border-0 p-2 font-medium focus-visible:ring-0"
                data-testid="input-pickup"
              />
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Divider with dots */}
            <div className="flex items-center space-x-3 mb-3">
              <div className="flex flex-col items-center space-y-1">
                <div className="w-1 h-1 rounded-full bg-muted-foreground"></div>
                <div className="w-1 h-1 rounded-full bg-muted-foreground"></div>
                <div className="w-1 h-1 rounded-full bg-muted-foreground"></div>
              </div>
              <div className="h-px flex-1 bg-border"></div>
            </div>

            {/* Drop Location */}
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 rounded-full bg-accent"></div>
              <Input
                value={dropLocation}
                onChange={(e) => setDropLocation(e.target.value)}
                placeholder="Where to?"
                className="border-0 p-2 font-medium focus-visible:ring-0"
                data-testid="input-destination"
              />
              <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ride Options Bottom Sheet */}
      {showRideOptions && (
        <div className="absolute bottom-0 left-0 right-0 bg-card rounded-t-3xl shadow-2xl z-20 max-h-[50vh] overflow-y-auto">
          <div className="p-6">
            {/* Handle */}
            <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-6"></div>

            {/* Ride Type Selection */}
            <h3 className="text-xl font-bold text-foreground mb-4">Choose a ride</h3>
            
            {rideTypes.map((rideType) => (
              <div
                key={rideType.id}
                className={`flex items-center justify-between p-4 rounded-xl mb-3 cursor-pointer transition-colors ${
                  selectedRideType.id === rideType.id
                    ? "bg-primary/5 border-2 border-primary"
                    : "border border-border hover:bg-muted/30"
                }`}
                onClick={() => setSelectedRideType(rideType)}
                data-testid={`option-ride-${rideType.id}`}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center text-xl">
                    {rideType.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{rideType.name}</h4>
                    <div className="flex items-center space-x-2 text-xs">
                      <span className="text-muted-foreground">{rideType.waitTime}</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-primary font-medium flex items-center">
                        <Leaf className="w-3 h-3 mr-1" />
                        {rideType.carbonSaved}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-foreground">₹{rideType.fare}</p>
                  <p className="text-xs text-muted-foreground">{rideType.distance}</p>
                </div>
              </div>
            ))}

            {/* Payment Method */}
            <div className="bg-muted/50 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Wallet className="w-5 h-5 text-primary" />
                  <span className="font-medium text-foreground">Cash</span>
                </div>
                <Button variant="ghost" className="text-primary font-medium text-sm h-auto p-0">
                  Change
                </Button>
              </div>
            </div>

            {/* Book Ride Button */}
            <Button
              onClick={handleBookRide}
              disabled={bookRideMutation.isPending}
              className="w-full py-4 text-lg font-semibold shadow-lg"
              data-testid="button-book-ride"
            >
              {bookRideMutation.isPending
                ? "Booking..."
                : `Book ${selectedRideType.name} - ₹${selectedRideType.fare}`
              }
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

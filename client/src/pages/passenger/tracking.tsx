import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";
import MapComponent from "@/components/map-component";
import { Phone, Share, X, Star, Car } from "lucide-react";

interface DriverInfo {
  id: string;
  name: string;
  rating: number;
  totalTrips: number;
  phone: string;
  profileImage: string;
}

interface VehicleInfo {
  model: string;
  registrationNumber: string;
  color: string;
}

interface RideDetails {
  id: string;
  status: string;
  pickupLocation: string;
  dropLocation: string;
  fare: number;
  distance: number;
  driver?: DriverInfo;
  vehicle?: VehicleInfo;
  estimatedArrival?: number;
}

export default function PassengerTracking() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [estimatedTime, setEstimatedTime] = useState(2);
  
  const rideId = params.rideId;

  // WebSocket for real-time updates
  const { lastMessage, sendMessage } = useWebSocket();

  // Query ride details
  const { data: ride, isLoading } = useQuery<any>({
    queryKey: ["/api/rides", rideId],
    enabled: !!rideId,
  });

  // Handle WebSocket messages
  useEffect(() => {
    if (lastMessage) {
      try {
        const message = JSON.parse(lastMessage.data);
        if (message.type === 'ride_status_update' && message.data.id === rideId) {
          if (message.data.status === 'completed') {
            setLocation(`/trip-complete/${rideId}`);
          }
        } else if (message.type === 'driver_location_update') {
          // Update estimated arrival time based on driver location
          setEstimatedTime(message.data.estimatedTime || 2);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    }
  }, [lastMessage, rideId, setLocation]);

  // Mock driver data (in real app, this would come from the API)
  const mockDriver: DriverInfo = {
    id: "driver-123",
    name: "Rajesh Kumar",
    rating: 4.8,
    totalTrips: 2450,
    phone: "+91 98765 43210",
    profileImage: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop"
  };

  const mockVehicle: VehicleInfo = {
    model: "EV Auto",
    registrationNumber: "DL 1A 1234",
    color: "Green"
  };

  const handleCancelRide = () => {
    toast({
      title: "Ride Cancelled",
      description: "Your ride has been cancelled. No charges applied.",
    });
    setLocation("/");
  };

  const handleCallDriver = () => {
    window.open(`tel:${mockDriver.phone}`);
  };

  const handleShareTrip = () => {
    if (navigator.share) {
      navigator.share({
        title: "Live Trip Tracking",
        text: `I'm on my way to ${ride?.dropLocation}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link Copied",
        description: "Trip tracking link copied to clipboard",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="relative h-screen">
      {/* Map with tracking */}
      <div className="absolute inset-0">
        <MapComponent 
          pickupLocation={ride?.pickupLocation || "Current Location"}
          dropLocation={ride?.dropLocation || "Destination"}
          showRoute={true}
          showDriverLocation={true}
          driverLatitude={28.6129}
          driverLongitude={77.2088}
        />
      </div>

      {/* Top Status Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 z-10">
        <div className="bg-primary text-primary-foreground rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Driver is {estimatedTime} min away</p>
              <p className="text-2xl font-bold">
                {estimatedTime <= 1 ? "Arriving Now" : "Arriving Soon"}
              </p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full animate-pulse flex items-center justify-center">
              <span className="text-2xl font-bold">{estimatedTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Driver Info Card */}
      <div className="absolute bottom-0 left-0 right-0 bg-card rounded-t-3xl shadow-2xl z-20 p-6">
        {/* Driver Profile */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <img 
              src={mockDriver.profileImage} 
              alt="Driver profile" 
              className="w-16 h-16 rounded-full object-cover"
              data-testid="img-driver-profile"
            />
            <div>
              <h3 className="text-lg font-bold text-foreground" data-testid="text-driver-name">
                {mockDriver.name}
              </h3>
              <div className="flex items-center space-x-2">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="ml-1 text-sm font-medium" data-testid="text-driver-rating">
                    {mockDriver.rating}
                  </span>
                </div>
                <span className="text-muted-foreground">•</span>
                <span className="text-sm text-muted-foreground" data-testid="text-driver-trips">
                  {mockDriver.totalTrips.toLocaleString()} trips
                </span>
              </div>
            </div>
          </div>
          <Button 
            size="icon"
            variant="outline"
            className="w-12 h-12 rounded-full"
            onClick={handleCallDriver}
            data-testid="button-call-driver"
          >
            <Phone className="w-5 h-5" />
          </Button>
        </div>

        {/* Vehicle Info */}
        <div className="bg-muted/50 rounded-xl p-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Vehicle</p>
              <p className="font-semibold text-foreground" data-testid="text-vehicle-info">
                {mockVehicle.model} - {mockVehicle.registrationNumber}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                Live
              </Badge>
            </div>
          </div>
        </div>

        {/* Trip Details */}
        <div className="space-y-3 mb-4">
          <div className="flex items-start space-x-3">
            <div className="w-3 h-3 rounded-full bg-primary mt-1"></div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Pickup</p>
              <p className="font-medium text-foreground" data-testid="text-pickup-location">
                {ride?.pickupLocation || "Connaught Place, Delhi"}
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-3 h-3 rounded-full bg-accent mt-1"></div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Drop</p>
              <p className="font-medium text-foreground" data-testid="text-drop-location">
                {ride?.dropLocation || "India Gate, Delhi"}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={handleShareTrip}
            data-testid="button-share-trip"
          >
            <Share className="w-4 h-4 mr-2" />
            Share Trip
          </Button>
          <Button 
            variant="destructive" 
            className="flex-1"
            onClick={handleCancelRide}
            data-testid="button-cancel-ride"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel Ride
          </Button>
        </div>
      </div>
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";
import DriverNavigation from "@/components/driver-navigation";
import RideRequestCard from "@/components/ride-request-card";
import { Menu, Bell, Battery, TrendingUp, FileText, Star } from "lucide-react";

interface DashboardStats {
  todayTrips: number;
  todayEarnings: number;
  rating: number;
  batteryLevel: number;
}

interface RideRequest {
  id: string;
  passengerName: string;
  passengerRating: number;
  passengerImage: string;
  pickupLocation: string;
  dropLocation: string;
  fare: number;
  distance: string;
  estimatedTime: string;
}

export default function DriverDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(true);
  
  // WebSocket for real-time ride requests
  const { lastMessage, sendMessage } = useWebSocket();

  // Query driver stats
  const { data: stats } = useQuery({
    queryKey: ["/api/driver/stats"],
  });

  // Query pending ride requests
  const { data: rideRequests = [] } = useQuery({
    queryKey: ["/api/rides/pending"],
  });

  // Query driver's vehicle
  const { data: vehicle } = useQuery({
    queryKey: ["/api/vehicles/mine"],
  });

  // Mock data for development
  const dashboardStats: DashboardStats = {
    todayTrips: 12,
    todayEarnings: 1240,
    rating: 4.8,
    batteryLevel: 68
  };

  const mockRideRequests: RideRequest[] = [
    {
      id: "req-1",
      passengerName: "Priya Sharma",
      passengerRating: 4.9,
      passengerImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop",
      pickupLocation: "Rajiv Chowk Metro",
      dropLocation: "Hauz Khas Village",
      fare: 95,
      distance: "1.2 km away",
      estimatedTime: "3 min"
    },
    {
      id: "req-2",
      passengerName: "Amit Verma",
      passengerRating: 4.7,
      passengerImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop",
      pickupLocation: "Saket Metro",
      dropLocation: "Select City Walk",
      fare: 120,
      distance: "2.5 km away",
      estimatedTime: "8 min"
    }
  ];

  const handleAvailabilityToggle = (online: boolean) => {
    setIsOnline(online);
    toast({
      title: online ? "You're Online" : "You're Offline",
      description: online ? "You'll receive ride requests" : "You won't receive ride requests",
    });
  };

  const handleAcceptRide = (rideId: string) => {
    toast({
      title: "Ride Accepted",
      description: "Navigate to pickup location",
    });
    setLocation(`/tracking/${rideId}`);
  };

  const handleRejectRide = (rideId: string) => {
    toast({
      title: "Ride Rejected",
      description: "Looking for your next ride...",
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-secondary p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-10 h-10 bg-white/20 rounded-full text-white hover:bg-white/30"
              onClick={() => setLocation("/")}
              data-testid="button-menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="icon" 
                className="w-10 h-10 bg-white/20 rounded-full text-white hover:bg-white/30"
                data-testid="button-notifications"
              >
                <Bell className="h-5 w-5" />
              </Button>
              <img 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop" 
                alt="Driver profile" 
                className="w-10 h-10 rounded-full border-2 border-white"
                data-testid="img-driver-avatar"
              />
            </div>
          </div>
          <h1 className="text-2xl font-bold mb-1">
            Welcome, <span data-testid="text-driver-name">{user?.firstName || "Driver"}!</span>
          </h1>
          <p className="opacity-90">You're online and ready to earn</p>
        </div>

        {/* Status Toggle */}
        <div className="p-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground text-lg">Availability Status</h3>
                  <p className="text-sm text-muted-foreground">
                    {isOnline ? "You're accepting rides" : "You're offline"}
                  </p>
                </div>
                <Switch
                  checked={isOnline}
                  onCheckedChange={handleAvailabilityToggle}
                  data-testid="switch-availability"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="px-4 pb-4">
          <div className="grid grid-cols-3 gap-3">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-primary" data-testid="text-today-trips">
                  {dashboardStats.todayTrips}
                </p>
                <p className="text-xs text-muted-foreground">Today's Trips</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-accent" data-testid="text-today-earnings">
                  ₹{dashboardStats.todayEarnings.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Today's Earning</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-foreground" data-testid="text-driver-rating">
                  {dashboardStats.rating}
                </p>
                <p className="text-xs text-muted-foreground flex items-center justify-center">
                  <Star className="w-3 h-3 text-yellow-400 mr-1 fill-current" />
                  Rating
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Battery Status */}
        <div className="px-4 pb-4">
          <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <Battery className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Battery Status</h3>
                  <p className="text-sm text-muted-foreground">Good for 45 km</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary" data-testid="text-battery-level">
                  {dashboardStats.batteryLevel}%
                </p>
              </div>
            </div>
            <div className="w-full bg-muted/50 rounded-full h-3 mb-2">
              <div 
                className="bg-gradient-to-r from-primary to-accent h-3 rounded-full transition-all" 
                style={{ width: `${dashboardStats.batteryLevel}%` }}
              ></div>
            </div>
            <Button 
              onClick={() => setLocation("/battery-swap")}
              className="w-full mt-2"
              variant={dashboardStats.batteryLevel < 30 ? "default" : "outline"}
              data-testid="button-find-swap"
            >
              Find Swap Station
            </Button>
          </div>
        </div>

        {/* Incoming Ride Requests */}
        <div className="px-4 pb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-foreground">Ride Requests</h2>
            <Badge variant="secondary" data-testid="text-requests-count">
              {mockRideRequests.length} nearby
            </Badge>
          </div>

          <div className="space-y-3">
            {mockRideRequests.map((request) => (
              <RideRequestCard
                key={request.id}
                request={request}
                onAccept={handleAcceptRide}
                onReject={handleRejectRide}
              />
            ))}
          </div>

          {mockRideRequests.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No ride requests at the moment</p>
                <p className="text-sm text-muted-foreground mt-1">Stay online to receive requests</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Quick Actions */}
        <div className="px-4 pb-4">
          <h2 className="text-lg font-bold text-foreground mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2"
              onClick={() => setLocation("/earnings")}
              data-testid="button-earnings"
            >
              <TrendingUp className="w-6 h-6 text-accent" />
              <div className="text-center">
                <p className="font-medium text-foreground text-sm">Earnings</p>
                <p className="text-xs text-muted-foreground">View reports</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2"
              onClick={() => setLocation("/lease")}
              data-testid="button-lease"
            >
              <FileText className="w-6 h-6 text-primary" />
              <div className="text-center">
                <p className="font-medium text-foreground text-sm">Lease</p>
                <p className="text-xs text-muted-foreground">Manage payments</p>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <DriverNavigation currentPage="dashboard" />
    </div>
  );
}

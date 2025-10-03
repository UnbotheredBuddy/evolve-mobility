import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Check, Leaf, Star, Receipt } from "lucide-react";

export default function TripComplete() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  
  const rideId = params.rideId;

  // Query ride details
  const { data: ride } = useQuery({
    queryKey: ["/api/rides", rideId],
    enabled: !!rideId,
  });

  // Mock trip data (in real app, this would come from the API)
  const tripData = {
    distance: "4.2 km",
    duration: "18 mins",
    fare: 85,
    carbonSaved: "2.5 kg"
  };

  const handleRating = (starRating: number) => {
    setRating(starRating);
    // In real app, send rating to API
    toast({
      title: "Thank you!",
      description: `You rated your driver ${starRating} stars`,
    });
  };

  const handleDone = () => {
    setLocation("/");
  };

  const handleViewReceipt = () => {
    toast({
      title: "Receipt",
      description: "Receipt has been sent to your email",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-6 min-h-screen flex flex-col justify-between">
        {/* Success Animation Area */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mb-6 shadow-xl">
            <Check className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Trip Completed!</h1>
          <p className="text-muted-foreground mb-8">Hope you had a great ride</p>

          {/* Eco Impact Card */}
          <div className="bg-gradient-to-br from-primary to-accent rounded-2xl p-6 w-full mb-8">
            <div className="flex items-center justify-between text-white">
              <div>
                <p className="text-sm opacity-90 mb-1">Carbon Saved</p>
                <p className="text-4xl font-bold" data-testid="text-carbon-saved">
                  {tripData.carbonSaved}
                </p>
                <p className="text-xs opacity-75 mt-1">CO₂ emissions avoided</p>
              </div>
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <Leaf className="w-12 h-12" />
              </div>
            </div>
          </div>

          {/* Trip Summary */}
          <Card className="w-full mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-muted-foreground">Distance</span>
                <span className="font-semibold text-foreground" data-testid="text-distance">
                  {tripData.distance}
                </span>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-semibold text-foreground" data-testid="text-duration">
                  {tripData.duration}
                </span>
              </div>
              <div className="h-px bg-border my-4"></div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-medium text-foreground">Total Fare</span>
                <span className="text-2xl font-bold text-primary" data-testid="text-fare">
                  ₹{tripData.fare}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Rating Section */}
          <div className="w-full">
            <h3 className="text-lg font-semibold text-foreground text-center mb-4">
              Rate your driver
            </h3>
            <div className="flex justify-center space-x-3 mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <Button
                  key={star}
                  variant="ghost"
                  size="icon"
                  className="w-12 h-12"
                  onClick={() => handleRating(star)}
                  data-testid={`button-rating-${star}`}
                >
                  <Star 
                    className={`w-8 h-8 transition-colors ${
                      star <= rating 
                        ? "text-yellow-400 fill-yellow-400" 
                        : "text-muted-foreground hover:text-yellow-400"
                    }`} 
                  />
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-3">
          <Button 
            onClick={handleDone}
            className="w-full py-4 text-lg font-semibold shadow-lg"
            data-testid="button-done"
          >
            Done
          </Button>
          <Button 
            variant="outline"
            onClick={handleViewReceipt}
            className="w-full py-4 font-medium"
            data-testid="button-view-receipt"
          >
            <Receipt className="w-4 h-4 mr-2" />
            View Receipt
          </Button>
        </div>
      </div>
    </div>
  );
}

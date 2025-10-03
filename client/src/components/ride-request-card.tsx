import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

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

interface RideRequestCardProps {
  request: RideRequest;
  onAccept: (rideId: string) => void;
  onReject: (rideId: string) => void;
  isPriority?: boolean;
}

export default function RideRequestCard({ 
  request, 
  onAccept, 
  onReject, 
  isPriority = false 
}: RideRequestCardProps) {
  return (
    <Card 
      className={`transition-all ${
        isPriority 
          ? "border-2 border-primary bg-primary/5 shadow-md" 
          : "border border-border"
      }`}
      data-testid={`ride-request-${request.id}`}
    >
      <CardContent className="p-4">
        {/* Passenger Info & Fare */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <img 
              src={request.passengerImage} 
              alt={request.passengerName} 
              className="w-12 h-12 rounded-full"
              data-testid={`img-passenger-${request.id}`}
            />
            <div>
              <h4 className="font-semibold text-foreground" data-testid={`text-passenger-name-${request.id}`}>
                {request.passengerName}
              </h4>
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <Star className="w-3 h-3 text-yellow-400 fill-current" />
                <span data-testid={`text-passenger-rating-${request.id}`}>
                  {request.passengerRating}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary" data-testid={`text-fare-${request.id}`}>
              ₹{request.fare}
            </p>
            <p className="text-xs text-muted-foreground" data-testid={`text-distance-${request.id}`}>
              {request.distance}
            </p>
          </div>
        </div>

        {/* Trip Details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-start space-x-2">
            <div className="w-3 h-3 rounded-full bg-primary mt-1"></div>
            <p className="text-sm text-foreground flex-1" data-testid={`text-pickup-${request.id}`}>
              {request.pickupLocation}
            </p>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-3 h-3 rounded-full bg-accent mt-1"></div>
            <p className="text-sm text-foreground flex-1" data-testid={`text-drop-${request.id}`}>
              {request.dropLocation}
            </p>
          </div>
        </div>

        {/* Estimated Time */}
        {request.estimatedTime && (
          <div className="flex items-center justify-center mb-4">
            <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium">
              ETA: {request.estimatedTime}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Button
            variant="outline"
            className="flex-1 text-destructive border-destructive/20 hover:bg-destructive/10"
            onClick={() => onReject(request.id)}
            data-testid={`button-reject-${request.id}`}
          >
            Reject
          </Button>
          <Button
            className="flex-1"
            onClick={() => onAccept(request.id)}
            data-testid={`button-accept-${request.id}`}
          >
            Accept
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

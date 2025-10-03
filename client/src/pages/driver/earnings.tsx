import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DriverNavigation from "@/components/driver-navigation";
import { ArrowLeft, TrendingUp, Route, Clock, Leaf, Download } from "lucide-react";

interface EarningsData {
  total: number;
  totalTrips: number;
  hours: number;
  avgTrip: number;
  carbonSaved: number;
}

interface DailyEarning {
  day: string;
  amount: number;
  trips: number;
}

interface RecentTrip {
  id: string;
  passengerName: string;
  passengerImage: string;
  time: string;
  route: string;
  fare: number;
  distance: string;
  carbonSaved: string;
}

export default function DriverEarnings() {
  const [, setLocation] = useLocation();
  const [selectedPeriod, setSelectedPeriod] = useState("week");

  // Query earnings data
  const { data: earnings } = useQuery({
    queryKey: ["/api/earnings", selectedPeriod],
  });

  // Mock data for development
  const earningsData: EarningsData = {
    total: 8450,
    totalTrips: 64,
    hours: 42.5,
    avgTrip: 132,
    carbonSaved: 142
  };

  const dailyEarnings: DailyEarning[] = [
    { day: "Mon", amount: 980, trips: 8 },
    { day: "Tue", amount: 1150, trips: 9 },
    { day: "Wed", amount: 1340, trips: 11 },
    { day: "Thu", amount: 1450, trips: 12 },
    { day: "Fri", amount: 1620, trips: 13 },
    { day: "Sat", amount: 1510, trips: 11 },
    { day: "Sun", amount: 400, trips: 3 }
  ];

  const recentTrips: RecentTrip[] = [
    {
      id: "trip-1",
      passengerName: "Neha Kapoor",
      passengerImage: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop",
      time: "Today, 3:45 PM",
      route: "CP → Saket",
      fare: 135,
      distance: "6.2 km",
      carbonSaved: "-3.1 kg CO₂"
    },
    {
      id: "trip-2",
      passengerName: "Arjun Mehta",
      passengerImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop",
      time: "Today, 2:20 PM",
      route: "INA → Khan Market",
      fare: 95,
      distance: "4.1 km",
      carbonSaved: "-2.0 kg CO₂"
    },
    {
      id: "trip-3",
      passengerName: "Sarah Ahmed",
      passengerImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=50&h=50&fit=crop",
      time: "Today, 1:15 PM",
      route: "Hauz Khas → GGN",
      fare: 185,
      distance: "12.8 km",
      carbonSaved: "-6.4 kg CO₂"
    }
  ];

  const maxEarning = Math.max(...dailyEarnings.map(d => d.amount));

  const handleWithdraw = () => {
    // In real app, implement withdrawal logic
    console.log("Withdraw earnings");
  };

  const handleDownloadReport = () => {
    // In real app, generate and download report
    console.log("Download report");
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-accent to-primary p-6 text-white">
          <div className="flex items-center mb-6">
            <Button
              variant="ghost"
              size="icon"
              className="mr-4 w-10 h-10 bg-white/20 rounded-full text-white hover:bg-white/30"
              onClick={() => setLocation("/")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Earnings</h1>
              <p className="text-sm opacity-90">Track your income and performance</p>
            </div>
          </div>

          {/* Time Period Selector */}
          <Tabs value={selectedPeriod} onValueChange={setSelectedPeriod} className="mb-6">
            <TabsList className="bg-white/20">
              <TabsTrigger value="today" className="text-white data-[state=active]:bg-white data-[state=active]:text-primary">
                Today
              </TabsTrigger>
              <TabsTrigger value="week" className="text-white data-[state=active]:bg-white data-[state=active]:text-accent">
                This Week
              </TabsTrigger>
              <TabsTrigger value="month" className="text-white data-[state=active]:bg-white data-[state=active]:text-primary">
                This Month
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Total Earnings Card */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <p className="text-white/80 text-sm mb-2">Total Earnings (This Week)</p>
            <p className="text-5xl font-bold mb-3" data-testid="text-total-earnings">
              ₹{earningsData.total.toLocaleString()}
            </p>
            <Badge className="bg-white/20 text-white hover:bg-white/30">
              +18% from last week
            </Badge>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="p-4">
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Route className="w-5 h-5 text-primary" />
                  <span className="text-xs text-muted-foreground">Total</span>
                </div>
                <p className="text-2xl font-bold text-foreground" data-testid="text-total-trips">
                  {earningsData.totalTrips}
                </p>
                <p className="text-xs text-muted-foreground">Trips Completed</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Clock className="w-5 h-5 text-accent" />
                  <span className="text-xs text-muted-foreground">Total</span>
                </div>
                <p className="text-2xl font-bold text-foreground" data-testid="text-hours-online">
                  {earningsData.hours}
                </p>
                <p className="text-xs text-muted-foreground">Hours Online</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <span className="text-xs text-muted-foreground">Average</span>
                </div>
                <p className="text-2xl font-bold text-foreground" data-testid="text-avg-per-trip">
                  ₹{earningsData.avgTrip}
                </p>
                <p className="text-xs text-muted-foreground">Per Trip</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Leaf className="w-5 h-5 text-primary" />
                  <span className="text-xs text-muted-foreground">Total</span>
                </div>
                <p className="text-2xl font-bold text-primary" data-testid="text-carbon-saved">
                  {earningsData.carbonSaved} kg
                </p>
                <p className="text-xs text-muted-foreground">CO₂ Saved</p>
              </CardContent>
            </Card>
          </div>

          {/* Daily Breakdown Chart */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-foreground">Daily Breakdown</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadReport}
                data-testid="button-download-report"
              >
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
            </div>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-end justify-between h-40 mb-3">
                  {dailyEarnings.map((earning) => (
                    <div key={earning.day} className="flex flex-col items-center flex-1">
                      <div 
                        className={`w-full rounded-t transition-all ${
                          earning.amount === maxEarning 
                            ? "bg-primary" 
                            : earning.amount > maxEarning * 0.7 
                              ? "bg-primary/60" 
                              : "bg-primary/20"
                        }`}
                        style={{ 
                          height: `${(earning.amount / maxEarning) * 100}%`,
                          minHeight: "20%"
                        }}
                      ></div>
                      <p className="text-xs text-muted-foreground mt-2">{earning.day}</p>
                      <p className="text-xs font-medium">₹{earning.amount}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Trips */}
          <div className="mb-6">
            <h2 className="text-lg font-bold text-foreground mb-3">Recent Trips</h2>
            
            <div className="space-y-3">
              {recentTrips.map((trip) => (
                <Card key={trip.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={trip.passengerImage} 
                          alt={trip.passengerName} 
                          className="w-10 h-10 rounded-full"
                          data-testid={`img-passenger-${trip.id}`}
                        />
                        <div>
                          <h4 className="font-medium text-foreground" data-testid={`text-passenger-${trip.id}`}>
                            {trip.passengerName}
                          </h4>
                          <p className="text-xs text-muted-foreground" data-testid={`text-time-${trip.id}`}>
                            {trip.time}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary" data-testid={`text-fare-${trip.id}`}>
                          ₹{trip.fare}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid={`text-distance-${trip.id}`}>
                          {trip.distance}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground" data-testid={`text-route-${trip.id}`}>
                        {trip.route}
                      </span>
                      <div className="flex items-center space-x-1 text-primary">
                        <Leaf className="w-3 h-3" />
                        <span data-testid={`text-eco-${trip.id}`}>{trip.carbonSaved}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Withdrawal Button */}
          <Button
            onClick={handleWithdraw}
            className="w-full py-4 text-lg font-semibold shadow-lg"
            data-testid="button-withdraw"
          >
            Withdraw Earnings
          </Button>
        </div>
      </div>

      {/* Bottom Navigation */}
      <DriverNavigation currentPage="earnings" />
    </div>
  );
}

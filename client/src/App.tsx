import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider } from "@/contexts/user-context";
import { useAuth } from "@/hooks/useAuth";

// Pages
import Onboarding from "@/pages/onboarding";
import Login from "@/pages/login";
import Register from "@/pages/register";
import KYCForm from "@/pages/kyc-form";
import PassengerBooking from "@/pages/passenger/booking";
import PassengerTracking from "@/pages/passenger/tracking";
import TripComplete from "@/pages/passenger/trip-complete";
import DriverDashboard from "@/pages/driver/dashboard";
import BatterySwap from "@/pages/driver/battery-swap";
import DriverEarnings from "@/pages/driver/earnings";
import LeaseManagement from "@/pages/driver/lease";
import AdminDashboard from "@/pages/admin/dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-secondary">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />

      {!isAuthenticated ? (
        <Route path="/" component={Onboarding} />
      ) : (
        <>
          {/* KYC Form - shown if user hasn't completed KYC */}
          {user?.kycStatus === 'pending' && (
            <Route path="/" component={KYCForm} />
          )}

          {/* Role-based routing */}
          {user?.role === 'passenger' && user?.kycStatus === 'approved' && (
            <>
              <Route path="/" component={PassengerBooking} />
              <Route path="/tracking/:rideId" component={PassengerTracking} />
              <Route path="/trip-complete/:rideId" component={TripComplete} />
            </>
          )}

          {user?.role === 'driver' && user?.kycStatus === 'approved' && (
            <>
              <Route path="/" component={DriverDashboard} />
              <Route path="/battery-swap" component={BatterySwap} />
              <Route path="/earnings" component={DriverEarnings} />
              <Route path="/lease" component={LeaseManagement} />
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <Route path="/" component={AdminDashboard} />
              <Route path="/admin" component={AdminDashboard} />
            </>
          )}

          {/* Fallback for approved users without proper role */}
          {user?.kycStatus === 'approved' && !user?.role && (
            <Route path="/" component={Onboarding} />
          )}
        </>
      )}

      {/* 404 fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}

export default App;

import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Car, User, Zap } from "lucide-react";

export default function Onboarding() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-secondary p-6">
        <div className="text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Welcome back!</h2>
          <p className="mb-6">Please complete your profile to continue.</p>
          <Link href="/kyc">
            <Button variant="secondary">Complete Profile</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-primary to-secondary p-6">
      {/* Logo Area */}
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-white rounded-3xl flex items-center justify-center shadow-2xl">
            <Zap className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">EVoltRide</h1>
          <p className="text-white/80 text-lg">Eco-Friendly Mobility</p>
        </div>
      </div>

      {/* Role Selection Cards */}
      <div className="space-y-4 mb-8">
        <h2 className="text-2xl font-semibold text-white text-center mb-6">Join the electric movement — your journey begins here.</h2>
        
        {/* Passenger Card */}
        {/* <Link href="/register?role=passenger">
          <div 
            className="w-full bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
            data-testid="button-select-passenger"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-xl font-semibold text-foreground">I am a Passenger</h3>
                <p className="text-muted-foreground text-sm">Book eco-friendly rides</p>
              </div>
              <div className="text-muted-foreground">→</div>
            </div>
          </div>
        </Link> */}

        {/* Driver Card */}
        {/* <Link href="/register?role=driver">
          <div 
            className="w-full bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
            data-testid="button-select-driver"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-accent/20 rounded-xl flex items-center justify-center">
                <Car className="w-8 h-8 text-accent" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-xl font-semibold text-foreground">I am a Driver</h3>
                <p className="text-muted-foreground text-sm">Earn with EV rides</p>
              </div>
              <div className="text-muted-foreground">→</div>
            </div>
          </div>
        </Link> */}
      </div>

      {/* Login/Signup Links */}
      <div className="text-center space-y-3 pb-6">
        <div className="flex space-x-4 justify-center">
          <Link href="/login">
            <Button
              variant="secondary"
              className="font-medium px-16 py-6 text-xl"
              data-testid="button-login"
            >
              Sign In
            </Button>
          </Link>
          <Link href="/register">
            <Button
              variant="outline"
              className="text-green border-white hover:bg-white hover:text-primary font-medium px-16 py-6 text-xl"
              data-testid="button-register"
            >
              Sign Up
            </Button>
          </Link>
        </div>
        <div className="text-white/60 text-xs">
          By continuing, you agree to our Terms & Privacy Policy
        </div>
      </div>
    </div>
  );
}

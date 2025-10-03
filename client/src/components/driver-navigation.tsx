import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Home, Battery, Wallet, Headphones, FileText } from "lucide-react";

interface DriverNavigationProps {
  currentPage: string;
}

export default function DriverNavigation({ currentPage }: DriverNavigationProps) {
  const [, setLocation] = useLocation();

  const navItems = [
    { id: "dashboard", label: "Home", icon: Home, path: "/" },
    { id: "battery", label: "Battery", icon: Battery, path: "/battery-swap" },
    { id: "earnings", label: "Earnings", icon: Wallet, path: "/earnings" },
    { id: "lease", label: "Lease", icon: FileText, path: "/lease" },
    { id: "support", label: "Support", icon: Headphones, path: "#" }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-30">
      <div className="flex items-center justify-around py-3 max-w-7xl mx-auto">
        {navItems.map((item) => (
          <Button
            key={item.id}
            variant="ghost"
            className={`flex flex-col items-center space-y-1 px-4 py-2 h-auto ${
              currentPage === item.id 
                ? "text-primary" 
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => item.path !== "#" && setLocation(item.path)}
            data-testid={`nav-${item.id}`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-xs font-medium">{item.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

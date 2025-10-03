import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart3, 
  Car, 
  Users, 
  IndianRupee, 
  Leaf, 
  Bell, 
  Download,
  CheckCircle,
  X,
  Settings,
  TrendingUp,
  Battery,
  FileText,
  Activity
} from "lucide-react";

interface AdminStats {
  activeDrivers: number;
  dailyTrips: number;
  revenue: string;
  carbonSaved: string;
}

interface FleetStats {
  active: number;
  idle: number;
  charging: number;
}

interface PendingDriver {
  id: string;
  name: string;
  applicationDate: string;
  profileImage: string;
}

interface Transaction {
  id: string;
  driverName: string;
  type: string;
  amount: number;
  status: string;
  date: string;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState("today");

  // Query admin stats
  const { data: adminStats } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  // Mock data for development
  const stats: AdminStats = {
    activeDrivers: 1248,
    dailyTrips: 8542,
    revenue: "12.4L",
    carbonSaved: "24.8T"
  };

  const fleetStats: FleetStats = {
    active: 842,
    idle: 156,
    charging: 250
  };

  const pendingDrivers: PendingDriver[] = [
    {
      id: "driver-1",
      name: "Vikram Singh",
      applicationDate: "Applied 2 days ago",
      profileImage: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=60&h=60&fit=crop"
    },
    {
      id: "driver-2", 
      name: "Suresh Kumar",
      applicationDate: "Applied 1 day ago",
      profileImage: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=60&h=60&fit=crop"
    },
    {
      id: "driver-3",
      name: "Mohammed Aslam",
      applicationDate: "Applied 3 hours ago",
      profileImage: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=60&h=60&fit=crop"
    }
  ];

  const transactions: Transaction[] = [
    {
      id: "txn-1",
      driverName: "Rajesh Kumar",
      type: "Lease Payment",
      amount: 16500,
      status: "success",
      date: "20 Feb, 2024"
    },
    {
      id: "txn-2",
      driverName: "Priya Sharma", 
      type: "Earnings Payout",
      amount: 8450,
      status: "success",
      date: "20 Feb, 2024"
    },
    {
      id: "txn-3",
      driverName: "Amit Verma",
      type: "Battery Swap",
      amount: 160,
      status: "pending",
      date: "19 Feb, 2024"
    }
  ];

  const handleApproveDriver = (driverId: string) => {
    toast({
      title: "Driver Approved",
      description: "Driver has been approved and can start earning",
    });
  };

  const handleRejectDriver = (driverId: string) => {
    toast({
      title: "Driver Rejected",
      description: "Driver application has been rejected",
      variant: "destructive",
    });
  };

  const handleExportReport = () => {
    toast({
      title: "Report Generated",
      description: "Dashboard report has been downloaded",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return <Badge className="bg-green-100 text-green-700">Success</Badge>;
      case "pending":
        return <Badge className="bg-amber-100 text-amber-700">Pending</Badge>;
      case "failed":
        return <Badge className="bg-red-100 text-red-700">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-card border-r border-border min-h-screen p-6 hidden md:block">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-foreground">EVoltRide</h2>
              <p className="text-xs text-muted-foreground">Admin Panel</p>
            </div>
          </div>

          <nav className="space-y-2">
            <Button 
              variant="secondary" 
              className="w-full justify-start bg-primary/10 text-primary hover:bg-primary/20"
              data-testid="nav-overview"
            >
              <BarChart3 className="w-4 h-4 mr-3" />
              Overview
            </Button>
            <Button variant="ghost" className="w-full justify-start" data-testid="nav-fleet">
              <Car className="w-4 h-4 mr-3" />
              Fleet Management
            </Button>
            <Button variant="ghost" className="w-full justify-start" data-testid="nav-drivers">
              <Users className="w-4 h-4 mr-3" />
              Driver Onboarding
            </Button>
            <Button variant="ghost" className="w-full justify-start" data-testid="nav-payments">
              <IndianRupee className="w-4 h-4 mr-3" />
              Payments
            </Button>
            <Button variant="ghost" className="w-full justify-start" data-testid="nav-stations">
              <Battery className="w-4 h-4 mr-3" />
              Swap Stations
            </Button>
            <Button variant="ghost" className="w-full justify-start" data-testid="nav-analytics">
              <TrendingUp className="w-4 h-4 mr-3" />
              Analytics
            </Button>
            <Button variant="ghost" className="w-full justify-start" data-testid="nav-settings">
              <Settings className="w-4 h-4 mr-3" />
              Settings
            </Button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Top Bar */}
          <div className="bg-card border-b border-border p-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
                <p className="text-sm text-muted-foreground">Real-time fleet and operations monitoring</p>
              </div>
              <div className="flex items-center space-x-4">
                <Button 
                  variant="outline"
                  onClick={handleExportReport}
                  data-testid="button-export-report"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
                <Button variant="ghost" size="icon" data-testid="button-notifications">
                  <Bell className="w-5 h-5" />
                </Button>
                <img 
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80&h=80&fit=crop" 
                  alt="Admin profile" 
                  className="w-10 h-10 rounded-full"
                  data-testid="img-admin-avatar"
                />
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Car className="w-6 h-6 text-primary" />
                    </div>
                    <Badge className="bg-green-100 text-green-700">+12%</Badge>
                  </div>
                  <p className="text-3xl font-bold text-foreground mb-1" data-testid="text-active-drivers">
                    {stats.activeDrivers.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">Active Drivers</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                      <Activity className="w-6 h-6 text-accent" />
                    </div>
                    <Badge className="bg-green-100 text-green-700">+8%</Badge>
                  </div>
                  <p className="text-3xl font-bold text-foreground mb-1" data-testid="text-daily-trips">
                    {stats.dailyTrips.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">Daily Trips</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <IndianRupee className="w-6 h-6 text-primary" />
                    </div>
                    <Badge className="bg-green-100 text-green-700">+15%</Badge>
                  </div>
                  <p className="text-3xl font-bold text-foreground mb-1" data-testid="text-revenue">
                    ₹{stats.revenue}
                  </p>
                  <p className="text-sm text-muted-foreground">Daily Revenue</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Leaf className="w-6 h-6 text-primary" />
                    </div>
                    <Badge className="bg-green-100 text-green-700">Growing</Badge>
                  </div>
                  <p className="text-3xl font-bold text-primary mb-1" data-testid="text-carbon-saved">
                    {stats.carbonSaved}
                  </p>
                  <p className="text-sm text-muted-foreground">CO₂ Saved (Monthly)</p>
                </CardContent>
              </Card>
            </div>

            {/* Fleet Status & Pending Approvals */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Fleet Map */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-foreground mb-4">Live Fleet Tracking</h2>
                  <div className="bg-muted/20 rounded-lg h-64 mb-4 relative overflow-hidden">
                    {/* Mock map with vehicle markers */}
                    <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
                      <line x1="0" y1="100" x2="100%" y2="100" stroke="#666" strokeWidth="1"/>
                      <line x1="0" y1="200" x2="100%" y2="200" stroke="#666" strokeWidth="1"/>
                      <line x1="150" y1="0" x2="150" y2="100%" stroke="#666" strokeWidth="1"/>
                      <line x1="300" y1="0" x2="300" y2="100%" stroke="#666" strokeWidth="1"/>
                    </svg>
                    
                    {/* Vehicle markers */}
                    <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                    <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                    <div className="absolute top-3/4 left-3/4 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                    <div className="absolute top-1/3 left-2/3 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                    <div className="absolute top-2/3 left-1/3 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary" data-testid="text-fleet-active">
                        {fleetStats.active}
                      </p>
                      <p className="text-xs text-muted-foreground">Active</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-amber-500" data-testid="text-fleet-idle">
                        {fleetStats.idle}
                      </p>
                      <p className="text-xs text-muted-foreground">Idle</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-muted-foreground" data-testid="text-fleet-charging">
                        {fleetStats.charging}
                      </p>
                      <p className="text-xs text-muted-foreground">Charging</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Pending Driver Approvals */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-foreground">Pending Approvals</h2>
                    <Badge className="bg-amber-100 text-amber-700" data-testid="badge-pending-count">
                      {pendingDrivers.length} Pending
                    </Badge>
                  </div>
                  
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {pendingDrivers.map((driver) => (
                      <div key={driver.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={driver.profileImage} 
                            alt={driver.name} 
                            className="w-10 h-10 rounded-full"
                            data-testid={`img-driver-${driver.id}`}
                          />
                          <div>
                            <p className="font-medium text-foreground" data-testid={`text-driver-name-${driver.id}`}>
                              {driver.name}
                            </p>
                            <p className="text-xs text-muted-foreground" data-testid={`text-driver-date-${driver.id}`}>
                              {driver.applicationDate}
                            </p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm"
                            variant="outline"
                            className="w-8 h-8 p-0 text-destructive hover:bg-destructive/10"
                            onClick={() => handleRejectDriver(driver.id)}
                            data-testid={`button-reject-${driver.id}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            className="w-8 h-8 p-0 text-primary hover:bg-primary/10"
                            onClick={() => handleApproveDriver(driver.id)}
                            data-testid={`button-approve-${driver.id}`}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button 
                    variant="outline"
                    className="w-full mt-4"
                    data-testid="button-view-all-applications"
                  >
                    View All Applications →
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Recent Transactions */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-foreground">Recent Transactions</h2>
                  <Button variant="ghost" className="text-primary font-medium" data-testid="button-view-all-transactions">
                    View All →
                  </Button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Transaction ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Driver</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((txn) => (
                        <tr key={txn.id} className="border-b border-border hover:bg-muted/30">
                          <td className="py-3 px-4 text-sm font-mono" data-testid={`text-txn-id-${txn.id}`}>
                            #{txn.id.toUpperCase()}
                          </td>
                          <td className="py-3 px-4 text-sm" data-testid={`text-txn-driver-${txn.id}`}>
                            {txn.driverName}
                          </td>
                          <td className="py-3 px-4 text-sm" data-testid={`text-txn-type-${txn.id}`}>
                            {txn.type}
                          </td>
                          <td className="py-3 px-4 text-sm font-semibold" data-testid={`text-txn-amount-${txn.id}`}>
                            ₹{txn.amount.toLocaleString()}
                          </td>
                          <td className="py-3 px-4" data-testid={`badge-txn-status-${txn.id}`}>
                            {getStatusBadge(txn.status)}
                          </td>
                          <td className="py-3 px-4 text-sm text-muted-foreground" data-testid={`text-txn-date-${txn.id}`}>
                            {txn.date}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

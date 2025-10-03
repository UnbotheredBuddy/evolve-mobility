import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import DriverNavigation from "@/components/driver-navigation";
import { ArrowLeft, Car, CreditCard, University, Headphones, CheckCircle, Clock, AlertCircle } from "lucide-react";

interface LeaseInfo {
  vehicleModel: string;
  contractId: string;
  startDate: string;
  duration: string;
  status: string;
}

interface PaymentSummary {
  monthlyAmount: number;
  swapCost: number;
  insurance: number;
  maintenance: number;
  totalDue: number;
  dueDate: string;
}

interface PaymentHistory {
  id: string;
  month: string;
  date: string;
  amount: number;
  status: string;
}

export default function LeaseManagement() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query lease payments
  const { data: leasePayments = [], isLoading } = useQuery({
    queryKey: ["/api/lease-payments"],
  });

  // Payment mutation
  const paymentMutation = useMutation({
    mutationFn: async (amount: number) => {
      const response = await apiRequest("POST", "/api/payments", {
        amount: amount.toString(),
        paymentType: "lease",
        paymentMethod: "upi"
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment Successful",
        description: "Your lease payment has been processed",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/lease-payments"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to process payment",
        variant: "destructive",
      });
    },
  });

  // Mock data for development (in real app, this would come from API)
  const leaseInfo: LeaseInfo = {
    vehicleModel: "Mahindra Treo EV",
    contractId: "EV-2024-00542",
    startDate: "Jan 15, 2024",
    duration: "36 months",
    status: "Active"
  };

  const paymentSummary: PaymentSummary = {
    monthlyAmount: 12000,
    swapCost: 3200,
    insurance: 800,
    maintenance: 500,
    totalDue: 16500,
    dueDate: "25th Feb, 2024"
  };

  const paymentHistory: PaymentHistory[] = [
    {
      id: "payment-1",
      month: "January 2024",
      date: "Paid on 25 Jan, 2024",
      amount: 16500,
      status: "paid"
    },
    {
      id: "payment-2",
      month: "December 2023",
      date: "Paid on 24 Dec, 2023",
      amount: 16200,
      status: "paid"
    },
    {
      id: "payment-3",
      month: "November 2023",
      date: "Paid on 25 Nov, 2023",
      amount: 16000,
      status: "paid"
    }
  ];

  const handlePayNow = () => {
    paymentMutation.mutate(paymentSummary.totalDue);
  };

  const getDaysUntilDue = () => {
    const dueDate = new Date("2024-02-25");
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-secondary to-primary p-6 text-white">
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
              <h1 className="text-2xl font-bold">Lease Management</h1>
              <p className="text-sm opacity-90">EV Subscription & Payments</p>
            </div>
          </div>

          {/* Lease Status Card */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white/80 text-sm mb-1">Active Lease</p>
                <p className="text-2xl font-bold" data-testid="text-vehicle-model">
                  {leaseInfo.vehicleModel}
                </p>
                <p className="text-sm opacity-75" data-testid="text-contract-id">
                  Contract: {leaseInfo.contractId}
                </p>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Car className="w-8 h-8" />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div>
                <p className="text-xs opacity-75">Start Date</p>
                <p className="font-medium" data-testid="text-start-date">{leaseInfo.startDate}</p>
              </div>
              <div className="w-px h-8 bg-white/30"></div>
              <div>
                <p className="text-xs opacity-75">Duration</p>
                <p className="font-medium" data-testid="text-duration">{leaseInfo.duration}</p>
              </div>
              <div className="w-px h-8 bg-white/30"></div>
              <div>
                <p className="text-xs opacity-75">Status</p>
                <p className="font-medium flex items-center">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                  {leaseInfo.status}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="p-4">
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-foreground mb-4">Payment Summary</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Monthly Lease</span>
                  <span className="font-semibold text-foreground" data-testid="text-monthly-lease">
                    ₹{paymentSummary.monthlyAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Battery Swap (20 swaps)</span>
                  <span className="font-semibold text-foreground" data-testid="text-swap-cost">
                    ₹{paymentSummary.swapCost.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Insurance</span>
                  <span className="font-semibold text-foreground" data-testid="text-insurance">
                    ₹{paymentSummary.insurance.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Maintenance</span>
                  <span className="font-semibold text-foreground" data-testid="text-maintenance">
                    ₹{paymentSummary.maintenance.toLocaleString()}
                  </span>
                </div>
                
                <div className="h-px bg-border my-4"></div>
                
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-foreground">Total Due</span>
                  <span className="text-2xl font-bold text-primary" data-testid="text-total-due">
                    ₹{paymentSummary.totalDue.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Due Date Alert */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-4">
                <div className="flex items-center space-x-3">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="font-medium text-amber-900">Payment Due Soon</p>
                    <p className="text-sm text-amber-700" data-testid="text-due-date">
                      Due on {paymentSummary.dueDate} ({getDaysUntilDue()} days left)
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="text-lg font-bold text-foreground mb-4">Payment Method</h2>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-primary/5 border-2 border-primary rounded-xl cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <University className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">Auto-Debit (UPI)</p>
                      <p className="text-xs text-muted-foreground" data-testid="text-upi-id">
                        {user?.upiId || "rajesh@paytm"}
                      </p>
                    </div>
                  </div>
                  <CheckCircle className="w-5 h-5 text-primary" />
                </div>

                <div className="flex items-center justify-between p-4 border border-border rounded-xl cursor-pointer hover:bg-muted/30">
                  <div className="flex items-center space-x-3">
                    <CreditCard className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-foreground">Debit/Credit Card</p>
                      <p className="text-xs text-muted-foreground">Add new card</p>
                    </div>
                  </div>
                  <div className="text-muted-foreground">→</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment History */}
          <div className="mb-6">
            <h2 className="text-lg font-bold text-foreground mb-3">Payment History</h2>
            
            <div className="space-y-3">
              {paymentHistory.map((payment) => (
                <Card key={payment.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-medium text-foreground" data-testid={`text-payment-month-${payment.id}`}>
                          {payment.month}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid={`text-payment-date-${payment.id}`}>
                          {payment.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground" data-testid={`text-payment-amount-${payment.id}`}>
                          ₹{payment.amount.toLocaleString()}
                        </p>
                        <Badge 
                          variant="secondary" 
                          className="bg-green-100 text-green-700"
                          data-testid={`badge-payment-status-${payment.id}`}
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Paid
                        </Badge>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      className="text-xs text-primary font-medium h-auto p-0"
                      data-testid={`button-receipt-${payment.id}`}
                    >
                      View Receipt →
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Pay Now Button */}
          <Button
            onClick={handlePayNow}
            disabled={paymentMutation.isPending}
            className="w-full py-4 text-lg font-semibold shadow-lg"
            data-testid="button-pay-now"
          >
            {paymentMutation.isPending 
              ? "Processing..." 
              : `Pay ₹${paymentSummary.totalDue.toLocaleString()} Now`
            }
          </Button>

          {/* Contact Support */}
          <div className="mt-4 text-center">
            <Button 
              variant="ghost"
              className="text-primary font-medium text-sm h-auto p-2"
              data-testid="button-contact-support"
            >
              <Headphones className="w-4 h-4 mr-2" />
              Contact Lease Support
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <DriverNavigation currentPage="lease" />
    </div>
  );
}

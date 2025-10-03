import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Phone, User, Mail, CreditCard, IdCard, Car, FileText } from "lucide-react";

const kycSchema = z.object({
  role: z.enum(["passenger", "driver"]),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  upiId: z.string().optional(),
  aadhaar: z.string().optional(),
  licenseNumber: z.string().optional(),
  registrationNumber: z.string().optional(),
  leaseContractNumber: z.string().optional(),
  agreeTerms: z.boolean().refine((val) => val === true, "You must agree to terms")
});

type KYCFormData = z.infer<typeof kycSchema>;

export default function KYCForm() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState<"passenger" | "driver" | null>(null);

  const form = useForm<KYCFormData>({
    resolver: zodResolver(kycSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      upiId: user?.upiId || "",
      agreeTerms: false,
    },
  });

  const kycMutation = useMutation({
    mutationFn: async (data: KYCFormData) => {
      const response = await apiRequest("POST", "/api/kyc/update", {
        ...data,
        kycStatus: "approved" // Auto-approve for demo
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "KYC completed successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to complete KYC",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: KYCFormData) => {
    kycMutation.mutate(data);
  };

  const handleRoleSelect = (role: "passenger" | "driver") => {
    setSelectedRole(role);
    form.setValue("role", role);
    setStep(2);
  };

  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-secondary p-6 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Choose Your Role</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="outline"
              className="w-full h-20 flex items-center space-x-4"
              onClick={() => handleRoleSelect("passenger")}
              data-testid="button-role-passenger"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-medium">Passenger</div>
                <div className="text-sm text-muted-foreground">Book eco-friendly rides</div>
              </div>
            </Button>
            
            <Button
              variant="outline"
              className="w-full h-20 flex items-center space-x-4"
              onClick={() => handleRoleSelect("driver")}
              data-testid="button-role-driver"
            >
              <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
                <Car className="w-6 h-6 text-accent" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-medium">Driver</div>
                <div className="text-sm text-muted-foreground">Earn with EV rides</div>
              </div>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isDriver = selectedRole === "driver";
  const currentStep = 2;
  const totalSteps = 2;
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setStep(1)}
            className="mr-4"
            data-testid="button-back"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isDriver ? "Driver Registration" : "Passenger Registration"}
            </h1>
            <p className="text-muted-foreground text-sm">Complete your KYC to start</p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Step {currentStep} of {totalSteps}</span>
            <span className="text-sm text-muted-foreground">
              {isDriver ? "Driver Details" : "Personal Details"}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Form */}
        <Card>
          <CardContent className="p-6">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Phone Number */}
              <div>
                <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                  <Phone className="w-4 h-4 text-primary mr-2" />
                  Phone Number
                </Label>
                <div className="flex space-x-3">
                  <Input disabled value="+91" className="w-20" />
                  <Input
                    {...form.register("phone")}
                    placeholder="9876543210"
                    className="flex-1"
                    data-testid="input-phone"
                  />
                </div>
                {form.formState.errors.phone && (
                  <p className="text-destructive text-sm mt-1">{form.formState.errors.phone.message}</p>
                )}
              </div>

              {/* Name */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                    <User className="w-4 h-4 text-primary mr-2" />
                    First Name
                  </Label>
                  <Input
                    {...form.register("firstName")}
                    placeholder="Enter first name"
                    data-testid="input-first-name"
                  />
                  {form.formState.errors.firstName && (
                    <p className="text-destructive text-sm mt-1">{form.formState.errors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-medium text-foreground mb-2 block">
                    Last Name
                  </Label>
                  <Input
                    {...form.register("lastName")}
                    placeholder="Enter last name"
                    data-testid="input-last-name"
                  />
                  {form.formState.errors.lastName && (
                    <p className="text-destructive text-sm mt-1">{form.formState.errors.lastName.message}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                  <Mail className="w-4 h-4 text-primary mr-2" />
                  Email Address
                </Label>
                <Input
                  {...form.register("email")}
                  type="email"
                  placeholder="your.email@example.com"
                  data-testid="input-email"
                />
                {form.formState.errors.email && (
                  <p className="text-destructive text-sm mt-1">{form.formState.errors.email.message}</p>
                )}
              </div>

              {/* UPI ID */}
              <div>
                <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                  <CreditCard className="w-4 h-4 text-primary mr-2" />
                  UPI ID {!isDriver && "(Optional)"}
                </Label>
                <Input
                  {...form.register("upiId")}
                  placeholder="yourname@upi"
                  data-testid="input-upi"
                />
                <p className="text-xs text-muted-foreground mt-1">For faster payments</p>
              </div>

              {/* Driver-specific fields */}
              {isDriver && (
                <>
                  <div>
                    <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                      <IdCard className="w-4 h-4 text-primary mr-2" />
                      Aadhaar Number
                    </Label>
                    <Input
                      {...form.register("aadhaar")}
                      placeholder="XXXX XXXX XXXX"
                      maxLength={14}
                      data-testid="input-aadhaar"
                    />
                  </div>

                  <div>
                    <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                      <IdCard className="w-4 h-4 text-primary mr-2" />
                      Driving License Number
                    </Label>
                    <Input
                      {...form.register("licenseNumber")}
                      placeholder="DL-XXXXXXXXXX"
                      data-testid="input-license"
                    />
                  </div>

                  <div>
                    <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                      <Car className="w-4 h-4 text-primary mr-2" />
                      Auto Registration Number (RC)
                    </Label>
                    <Input
                      {...form.register("registrationNumber")}
                      placeholder="XX-00-XX-0000"
                      data-testid="input-registration"
                    />
                  </div>

                  <div>
                    <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                      <FileText className="w-4 h-4 text-primary mr-2" />
                      EV Lease Contract Number
                    </Label>
                    <Input
                      {...form.register("leaseContractNumber")}
                      placeholder="EV-LEASE-XXXXX"
                      data-testid="input-lease-contract"
                    />
                  </div>
                </>
              )}

              {/* Terms Checkbox */}
              <div className="flex items-start space-x-3">
                <Checkbox
                  checked={form.watch("agreeTerms")}
                  onCheckedChange={(checked) => form.setValue("agreeTerms", checked as boolean)}
                  data-testid="checkbox-terms"
                />
                <Label className="text-sm text-muted-foreground">
                  I agree to the <span className="text-primary">Terms of Service</span> and{" "}
                  <span className="text-primary">Privacy Policy</span>
                </Label>
              </div>
              {form.formState.errors.agreeTerms && (
                <p className="text-destructive text-sm">{form.formState.errors.agreeTerms.message}</p>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={kycMutation.isPending}
                data-testid="button-submit-kyc"
              >
                {kycMutation.isPending ? "Submitting..." : "Complete Registration"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

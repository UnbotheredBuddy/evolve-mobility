import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Mail, Lock, User, Phone } from "lucide-react";
import { Link } from "wouter";

const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  role: z.enum(["passenger", "driver"]),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get role from URL query parameter
  const urlParams = new URLSearchParams(search);
  const roleFromUrl = urlParams.get("role") as "passenger" | "driver" | null;

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: roleFromUrl || "passenger",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterFormData) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: (data) => {
      // Store JWT token
      localStorage.setItem("auth_token", data.token);
      toast({
        title: "Success",
        description: "Account created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Registration failed",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary p-6 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="mr-2">
                <ArrowLeft className="h-6 w-6" />
              </Button>
            </Link>
            <CardTitle>Sign Up</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                <Mail className="w-4 h-4 text-primary mr-2" />
                Email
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

            <div>
              <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                <Lock className="w-4 h-4 text-primary mr-2" />
                Password
              </Label>
              <Input
                {...form.register("password")}
                type="password"
                placeholder="Create a password"
                data-testid="input-password"
              />
              {form.formState.errors.password && (
                <p className="text-destructive text-sm mt-1">{form.formState.errors.password.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center text-sm font-medium text-foreground mb-2">
                  <User className="w-4 h-4 text-primary mr-2" />
                  First Name
                </Label>
                <Input
                  {...form.register("firstName")}
                  placeholder="First name"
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
                  placeholder="Last name"
                  data-testid="input-last-name"
                />
                {form.formState.errors.lastName && (
                  <p className="text-destructive text-sm mt-1">{form.formState.errors.lastName.message}</p>
                )}
              </div>
            </div>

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

            <div>
              <Label className="text-sm font-medium text-foreground mb-2 block">
                I am a
              </Label>
              <RadioGroup
                value={form.watch("role")}
                onValueChange={(value) => form.setValue("role", value as "passenger" | "driver")}
                className="flex space-x-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="passenger" id="passenger" />
                  <Label htmlFor="passenger">Passenger</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="driver" id="driver" />
                  <Label htmlFor="driver">Driver</Label>
                </div>
              </RadioGroup>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={registerMutation.isPending}
              data-testid="button-register"
            >
              {registerMutation.isPending ? "Creating account..." : "Sign Up"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

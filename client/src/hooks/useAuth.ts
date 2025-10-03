import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";

export function useAuth() {
  const token = localStorage.getItem("auth_token");

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: !!token, // Only fetch if token exists
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}

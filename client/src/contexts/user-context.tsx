import { createContext, useContext, ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { User } from "@shared/schema";

interface UserContextType {
  user: User | undefined;
  isAuthenticated: boolean;
  isLoading: boolean;
  isPassenger: boolean;
  isDriver: boolean;
  isAdmin: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  const isPassenger = user?.role === "passenger";
  const isDriver = user?.role === "driver";
  const isAdmin = user?.role === "admin";

  const contextValue: UserContextType = {
    user,
    isAuthenticated,
    isLoading,
    isPassenger,
    isDriver,
    isAdmin,
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}

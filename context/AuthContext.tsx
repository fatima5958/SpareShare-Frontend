"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";

interface IUser {
  id: string;
  _id?: string;
  fullName: string;
  email: string;
  phone: string;
  role: "contributor" | "receiver" | "admin";
  profileImage?: string;
  address?: string;
  city?: string;
  location?: {
    coordinates: number[];
  };
  isVerified: boolean;
  rating: number;
}

interface AuthContextType {
  user: IUser | null;
  loading: boolean;
  login: (credentials: any) => Promise<void>;
  register: (userData: any) => Promise<any>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  verifyEmail: (email: string, code: string) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const refreshProfile = async () => {
    try {
      const response = await apiClient.get("/users/profile");
      if (response.success && response.data.user) {
        setUser(response.data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Auto-restore profile state on mount
  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (credentials: any) => {
    setLoading(true);
    try {
      const response = await apiClient.post("/auth/login", credentials);
      if (response.success && response.data.user) {
        setUser(response.data.user);
        
        // Save access token to sessionStorage for Socket.IO handshake authentication
        if (typeof window !== "undefined" && response.data.accessToken) {
          sessionStorage.setItem("accessToken", response.data.accessToken);
        }
        
        // Contextual routing redirection based on roles
        const role = response.data.user.role;
        setLoading(false);
        if (role === "admin") {
          router.push("/admin/dashboard");
        } else if (role === "contributor") {
          router.push("/contributor/dashboard");
        } else {
          router.push("/receiver/dashboard");
        }
      } else {
        setLoading(false);
      }
    } catch (error: any) {
      setLoading(false);
      throw error;
    }
  };

  const register = async (userData: any) => {
    setLoading(true);
    try {
      const response = await apiClient.post("/auth/register", userData);
      if (response.success && response.data.user && !response.data.verificationRequired) {
        setUser(response.data.user);
        
        if (typeof window !== "undefined" && response.data.accessToken) {
          sessionStorage.setItem("accessToken", response.data.accessToken);
        }

        setLoading(false);
        router.push(response.data.user.role === "contributor" ? "/contributor/dashboard" : "/receiver/dashboard");
      } else {
        setLoading(false);
      }
      return response;
    } catch (error: any) {
      setLoading(false);
      throw error;
    }
  };

  const verifyEmail = async (email: string, code: string) => {
    setLoading(true);
    try {
      const response = await apiClient.post("/auth/verify-email", { email, code });
      if (response.success && response.data.user) {
        setUser(response.data.user);
        
        if (typeof window !== "undefined" && response.data.accessToken) {
          sessionStorage.setItem("accessToken", response.data.accessToken);
        }
        
        const role = response.data.user.role;
        setLoading(false);
        if (role === "admin") {
          router.push("/admin/dashboard");
        } else if (role === "contributor") {
          router.push("/contributor/dashboard");
        } else {
          router.push("/receiver/dashboard");
        }
      } else {
        setLoading(false);
      }
    } catch (error: any) {
      setLoading(false);
      throw error;
    }
  };

  const resendVerification = async (email: string) => {
    try {
      await apiClient.post("/auth/resend-verification", { email });
    } catch (error: any) {
      throw error;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await apiClient.post("/auth/logout", {});
    } catch (error) {
      console.error("Logout failed silently:", error);
    } finally {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("accessToken");
      }
      setUser(null);
      setLoading(false);
      router.push("/login");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshProfile, verifyEmail, resendVerification }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be utilized strictly inside an AuthProvider");
  }
  return context;
};

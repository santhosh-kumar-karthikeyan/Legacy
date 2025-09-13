import { useState, useEffect } from "react";
import { apiService } from "../services/api";
import { AuthContext } from "./AuthContextProvider";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

    const checkAuthStatus = async () => {
    try {
      const response = await apiService.get("/api/v1/user/load");
      if (response.success && response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      const response = await apiService.post(
        "/api/v1/user/signin",
        credentials
      );
      if (response.success) {
        await checkAuthStatus(); // Refresh user data
        return { success: true, message: "Login successful!" };
      } else {
        return { success: false, message: response.message || "Login failed" };
      }
    } catch {
      return {
        success: false,
        message: "An error occurred. Please try again.",
      };
    }
  };

    const logout = async () => {
    try {
      // Call backend signout endpoint to clear server-side session/cookies
      await apiService.get("/api/v1/user/signout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear all client-side auth data using the API service method
      apiService.clearAuth();

      // Reset auth state
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);

      console.log("User logged out successfully");
    }
  };

  const signup = async (userData) => {
    try {
      const response = await apiService.post("/api/v1/user/signup", userData);
      if (response.success) {
        return {
          success: true,
          message:
            "Signup successful! Please check your email to verify your account.",
        };
      } else {
        return { success: false, message: response.message || "Signup failed" };
      }
    } catch {
      return {
        success: false,
        message: "An error occurred. Please try again.",
      };
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    signup,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

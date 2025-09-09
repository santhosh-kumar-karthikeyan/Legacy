import { useState, useEffect } from "react";
import { authAPI } from "../services/api";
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
      console.log("Checking auth status...");
      const response = await authAPI.loadUser();
      console.log("Auth response:", response);
      if (response.success) {
        console.log("User loaded:", response.user);
        setUser(response.user);
        setIsAuthenticated(true);
      } else {
        console.log("Auth check failed:", response);
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.log("Auth check error:", error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      const response = await authAPI.signin(credentials);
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
      await authAPI.signout();
      setUser(null);
      setIsAuthenticated(false);
      return { success: true, message: "Logged out successfully" };
    } catch {
      return { success: false, message: "Error logging out" };
    }
  };

  const signup = async (userData) => {
    try {
      const response = await authAPI.signup(userData);
      return {
        success: response.success,
        message:
          response.message ||
          (response.success ? "Signup successful!" : "Signup failed"),
      };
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

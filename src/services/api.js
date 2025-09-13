/**
 * Consolidated API Service
 *
 * This file exports all API services in a centralized manner to prevent import/export errors.
 *
 * Available exports:
 * - apiService (default): Main API service instance
 * - authAPI: Authentication operations (signin, signout, signup, loadUser)
 * - registrationAPI: Event registration operations
 * - teamAPI: Team management operations
 * - paymentAPI: Payment processing operations
 * - eventsAPI: Public events operations
 * - analyticsAPI: Analytics and statistics
 * - userAPI: User profile and settings
 * - adminAPI: Administrative operations (re-exported from adminAPI.js)
 */

// Configure API base URL based on environment
let API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? "https://legacy-backend-kgk4.onrender.com"
    : "http://localhost:8080"); // Use backend server in dev

// Only add protocol in production if missing
if (API_BASE_URL && !API_BASE_URL.startsWith("http") && import.meta.env.PROD) {
  API_BASE_URL = `https://${API_BASE_URL}`;
}

console.log("🔗 API_BASE_URL configured as:", API_BASE_URL);

// class ApiService {
//   async post(endpoint, data) {
//     const response = await fetch(`${API_BASE_URL}${endpoint}`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       credentials: "include",
//       body: JSON.stringify(data),
//     });
//     return response.json();
//   }

//   async get(endpoint) {
//     const response = await fetch(`${API_BASE_URL}${endpoint}`, {
//       method: "GET",
//       credentials: "include",
//     });
//     const contentType = response.headers.get("content-type");
//     if (!response.ok) {
//       let errorText = await response.text();
//       // If response is HTML, show generic error
//       if (contentType && contentType.includes("text/html")) {
//         throw new Error(`Server error: ${response.status}`);
//       }
//       try {
//         const errorJson = JSON.parse(errorText);
//         throw new Error(errorJson.message || `Error: ${response.status}`);
//       } catch {
//         throw new Error(errorText || `Error: ${response.status}`);
//       }
//     }
//     if (contentType && contentType.includes("application/json")) {
//       return response.json();
//     } else {
//       throw new Error("Invalid response format");
//     }
//   }
// }

class ApiService {
  // Get token from localStorage
  getToken() {
    return localStorage.getItem("token");
  }

  // Set token in localStorage
  setToken(token) {
    if (token) {
      localStorage.setItem("token", token);
      console.log(
        "Token stored in localStorage:",
        token.substring(0, 20) + "..."
      );
    } else {
      localStorage.removeItem("token");
      console.log("Token removed from localStorage");
    }
  }

  // Clear all authentication data
  clearAuth() {
    // Clear localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Clear all cookies with multiple configurations
    document.cookie.split(";").forEach(function (c) {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    // Also try to clear specific auth cookies with different domain/path combinations
    const authCookies = ["token", "auth", "session", "connect.sid"];
    authCookies.forEach((cookieName) => {
      // Clear for current domain
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      // Clear for parent domain if exists
      if (window.location.hostname.includes(".")) {
        const domain = window.location.hostname.split(".").slice(-2).join(".");
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${domain};`;
      }
    });

    console.log("All authentication data cleared");
  }

  // Get headers with token if available
  getHeaders() {
    const headers = {
      "Content-Type": "application/json",
    };

    const token = this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      console.log("Adding Bearer token to headers");
    }

    return headers;
  }

  async post(endpoint, data) {
    console.log("[ApiService.post] Fetching:", `${API_BASE_URL}${endpoint}`);
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
      console.log("[ApiService.post] Status:", response.status);

      // Check if response has content
      const text = await response.text();
      if (!text || text.trim() === "") {
        console.error("[ApiService.post] Empty response received");
        return {
          success: false,
          message: "Empty response from server",
        };
      }

      try {
        const result = JSON.parse(text);
        console.log("[ApiService.post] Response:", result);
        return result;
      } catch (parseErr) {
        console.error("[ApiService.post] Error parsing response:", parseErr);
        console.error("[ApiService.post] Response text:", text);
        return {
          success: false,
          message: "An error occurred. Please try again.",
        };
      }
    } catch (networkErr) {
      console.error("[ApiService.post] Network error:", networkErr);
      return {
        success: false,
        message: "Network error. Please check your connection.",
      };
    }
  }

  async get(endpoint) {
    console.log("[ApiService.get] Fetching:", `${API_BASE_URL}${endpoint}`);
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "GET",
        credentials: "include",
      });
      console.log("[ApiService.get] Status:", response.status);

      // Handle 401 (Unauthorized) as expected behavior, not an error
      if (response.status === 401) {
        console.log("[ApiService.get] Unauthorized (expected for non-logged-in users)");
        return {
          success: false,
          message: "Unauthorized",
        };
      }

      // Check if response has content
      const text = await response.text();
      if (!text || text.trim() === "") {
        console.error("[ApiService.get] Empty response received");
        return {
          success: false,
          message: "Empty response from server",
        };
      }

      try {
        const result = JSON.parse(text);
        console.log("[ApiService.get] Response:", result);
        return result;
      } catch (parseErr) {
        console.error("[ApiService.get] Error parsing response:", parseErr);
        console.error("[ApiService.get] Response text:", text);

        // Check if we're getting HTML instead of JSON (wrong URL)
        if (text.includes("<!DOCTYPE html>")) {
          console.error(
            "❌ Received HTML instead of JSON - Backend URL is likely wrong!"
          );
          console.error("Current API_BASE_URL:", API_BASE_URL);
          console.error(
            "Expected: Railway backend URL should return JSON, not HTML"
          );
          return {
            success: false,
            message:
              "Backend URL error - receiving HTML instead of JSON. Check Railway URL.",
          };
        }

        return {
          success: false,
          message: "An error occurred. Please try again.",
        };
      }
    } catch (networkErr) {
      console.error("[ApiService.get] Network error:", networkErr);
      return {
        success: false,
        message: "Network error. Please check your connection.",
      };
    }
  }

  async put(endpoint, data) {
    console.log("[ApiService.put] Fetching:", `${API_BASE_URL}${endpoint}`);
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
      console.log("[ApiService.put] Status:", response.status);

      // Check if response has content
      const text = await response.text();
      if (!text || text.trim() === "") {
        console.error("[ApiService.put] Empty response received");
        return {
          success: false,
          message: "Empty response from server",
        };
      }

      try {
        const result = JSON.parse(text);
        console.log("[ApiService.put] Response:", result);
        return result;
      } catch (parseErr) {
        console.error("[ApiService.put] Error parsing response:", parseErr);
        console.error("[ApiService.put] Response text:", text);
        return {
          success: false,
          message: "An error occurred. Please try again.",
        };
      }
    } catch (networkErr) {
      console.error("[ApiService.put] Network error:", networkErr);
      return {
        success: false,
        message: "Network error. Please check your connection.",
      };
    }
  }

  async delete(endpoint) {
    console.log("[ApiService.delete] Fetching:", `${API_BASE_URL}${endpoint}`);
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "DELETE",
        credentials: "include",
      });

      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        let errorText = await response.text();
        if (contentType && contentType.includes("text/html")) {
          throw new Error(`Server error: ${response.status}`);
        }
        try {
          const errorJson = JSON.parse(errorText);
          throw new Error(errorJson.message || `Error: ${response.status}`);
        } catch {
          throw new Error(errorText || `Error: ${response.status}`);
        }
      }
      if (contentType && contentType.includes("application/json")) {
        return response.json();
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("API DELETE Error:", error);
      throw error;
    }
  }

  clearToken() {
    this.setToken(null);
  }

  isAuthenticated() {
    return !!this.getToken();
  }
}

// Create the service instance
const apiServiceInstance = new ApiService();

// Export both as named exports for backwards compatibility
export const apiService = apiServiceInstance;
export const authAPI = {
  signin: (credentials) =>
    apiServiceInstance.post("/api/v1/user/signin", credentials),
  signout: () => apiServiceInstance.get("/api/v1/user/signout"),
  loadUser: () => apiServiceInstance.get("/api/v1/user/load"),
  signup: (userData) =>
    apiServiceInstance.post("/api/v1/user/signup", userData),
};

// Registration API
export const registrationAPI = {
  registerSolo: (eventId) =>
    apiServiceInstance.post("/api/v1/registration/solo", { eventId }),
  registerGroup: (eventId, teamName) =>
    apiServiceInstance.post("/api/v1/registration/group", {
      eventId,
      teamName,
    }),
  registerEventWithParticipants: (eventId, teamName, participants) =>
    apiServiceInstance.post("/api/v1/registration/direct", {
      eventId,
      teamName,
      participants,
    }),
  getUserRegistrations: () =>
    apiServiceInstance.get("/api/v1/registration/user"),
  getCollegeRegistrations: () =>
    apiServiceInstance.get("/api/v1/registration/college"),
  checkEventAvailability: (eventId) =>
    apiServiceInstance.get(`/api/v1/registration/check/${eventId}`),
};

// Team API
export const teamAPI = {
  createTeam: (eventId, teamName) =>
    apiServiceInstance.post("/api/v1/teams/create", { eventId, teamName }),
  createTeamWithDirectMembers: (eventId, teamName, members) =>
    apiServiceInstance.post("/api/v1/teams/create-direct", {
      eventId,
      teamName,
      members,
    }),
  registerTeam: (teamId) =>
    apiServiceInstance.post("/api/v1/teams/register", { teamId }),
  getUserTeams: () => apiServiceInstance.get("/api/v1/teams/my-teams"),
  getTeam: (teamId) => apiServiceInstance.get(`/api/v1/teams/${teamId}`),
  searchUsers: (query) =>
    apiServiceInstance.get(
      `/api/v1/teams/search-users?q=${encodeURIComponent(query)}`
    ),
};

// Payment API
export const paymentAPI = {
  createOrder: (amount, currency = "INR") =>
    apiServiceInstance.post("/api/v1/payment/order", { amount, currency }),
  verifyPayment: (paymentData) =>
    apiServiceInstance.post("/api/v1/payment/verify", paymentData),
  getPaymentHistory: () => apiServiceInstance.get("/api/v1/payment/history"),
};

// Events API
export const eventsAPI = {
  getAllEvents: () => apiServiceInstance.get("/api/v1/events"),
  getEvent: (eventId) => apiServiceInstance.get(`/api/v1/events/${eventId}`),
  getEventDetails: (eventId) =>
    apiServiceInstance.get(`/api/v1/events/${eventId}/details`),
};

// Analytics API
export const analyticsAPI = {
  getRegistrationStats: () =>
    apiServiceInstance.get("/api/v1/analytics/registrations"),
  getEventStats: () => apiServiceInstance.get("/api/v1/analytics/events"),
  getCollegeStats: () => apiServiceInstance.get("/api/v1/analytics/colleges"),
};

// User API
export const userAPI = {
  changePassword: (currentPassword, newPassword) =>
    apiServiceInstance.put("/api/v1/user/password/change", {
      currentPassword,
      newPassword,
    }),
  getProfile: () => apiServiceInstance.get("/api/v1/user/load"),
  getRegistrations: () => apiServiceInstance.get("/api/v1/user/registrations"),
  updateProfile: (profileData) =>
    apiServiceInstance.put("/api/v1/user/profile", profileData),
  getCollegeUsers: () => apiServiceInstance.get("/api/v1/user/college-users"),
};

// Admin API - import from separate file to avoid duplication
export { adminAPI } from "./adminAPI.js";

// Default export for backwards compatibility
export default apiServiceInstance;

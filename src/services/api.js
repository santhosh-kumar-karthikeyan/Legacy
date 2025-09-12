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
      console.log("[ApiService.delete] Status:", response.status);

      // Check if response has content
      const text = await response.text();
      if (!text || text.trim() === "") {
        console.error("[ApiService.delete] Empty response received");
        return {
          success: false,
          message: "Empty response from server",
        };
      }

      try {
        const result = JSON.parse(text);
        console.log("[ApiService.delete] Response:", result);
        return result;
      } catch (parseErr) {
        console.error("[ApiService.delete] Error parsing response:", parseErr);
        console.error("[ApiService.delete] Response text:", text);
        return {
          success: false,
          message: "An error occurred. Please try again.",
        };
      }
    } catch (networkErr) {
      console.error("[ApiService.delete] Network error:", networkErr);
      return {
        success: false,
        message: "Network error. Please check your connection.",
      };
    }
  }
}

export const apiService = new ApiService();

export const authAPI = {
  signup: (userData) => apiService.post("/api/v1/user/signup", userData),
  signin: (credentials) => apiService.post("/api/v1/user/signin", credentials),
  signout: () => apiService.get("/api/v1/user/signout"),
  verifyEmail: (token) => apiService.get(`/api/v1/user/verify/${token}`),
  forgotPassword: (email) =>
    apiService.post("/api/v1/user/password/forgot", { email }),
  resetPassword: (token, password) =>
    apiService.post(`/api/v1/user/password/reset/${token}`, { password }),
  loadUser: () => apiService.get("/api/v1/user/load"),
};

export const registrationAPI = {
  registerSolo: (eventId) => apiService.post("/api/v1/solo", { eventId }),
  registerGroup: (eventId, teamData) =>
    apiService.post("/api/v1/group", { eventId, ...teamData }),
  getUserRegistrations: () => apiService.get("/api/v1/user/registrations"),
};

export const teamAPI = {
  createTeam: (eventId, teamName) =>
    apiService.post("/api/v1/teams/create", { eventId, teamName }),
  inviteToTeam: (teamId, userIds) =>
    apiService.post("/api/v1/teams/invite", { teamId, userIds }),
  respondToInvite: (inviteId, response) =>
    apiService.post(`/api/v1/teams/invite/${inviteId}/respond`, { response }),
  cancelInvite: (inviteId) =>
    apiService.delete(`/api/v1/teams/invite/${inviteId}`),
  registerTeam: (teamId) =>
    apiService.post("/api/v1/teams/register", { teamId }),
  getUserTeams: () => apiService.get("/api/v1/teams/my-teams"),
  getTeam: (teamId) => apiService.get(`/api/v1/teams/${teamId}`),
};

export const notificationAPI = {
  getNotifications: () => apiService.get("/api/v1/teams/notifications"),
  markAsRead: (inviteId) =>
    apiService.put(`/api/v1/teams/notifications/${inviteId}/read`),
};

export const userAPI = {
  searchUsers: (query) =>
    apiService.get(`/api/v1/users/search?q=${encodeURIComponent(query)}`),
  getAllUsers: () => apiService.get("/api/v1/user/all"),
};
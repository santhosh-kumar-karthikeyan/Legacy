import { apiService } from "./api";

export const adminAPI = {
  // Dashboard
  getDashboardStats: () => apiService.get("/api/v1/admin/dashboard/stats"),
  getEventsWithRegistrations: () =>
    apiService.get("/api/v1/admin/dashboard/events-registrations"),
  // alias for clarity: same endpoint returns detailed events with participant summaries
  getEventSummaries: () =>
    apiService.get("/api/v1/admin/dashboard/events-registrations"),
  getClubAdminStats: () => apiService.get("/api/v1/admin/dashboard/club-stats"),
  getDeptStats: () => apiService.get("/api/v1/admin/dashboard/dept-stats"),
  getDepartmentStats: () =>
    apiService.get("/api/v1/admin/dashboard/dept-stats"),

  // Events
  getAllEvents: () => apiService.get("/api/v1/admin/events"),
  getPublicEvents: () => apiService.get("/api/v1/events"), // Public events endpoint for invites
  createEvent: (eventData) =>
    apiService.post("/api/v1/admin/events", eventData),
  updateEvent: (id, eventData) =>
    apiService.put(`/api/v1/admin/events/${id}`, eventData),
  deleteEvent: (id) => apiService.delete(`/api/v1/admin/events/${id}`),
  getEventDetails: (id) => apiService.get(`/api/v1/admin/events/${id}`),
  getEventWithRegistrations: (id) =>
    apiService.get(`/api/v1/admin/events/${id}/with-registrations`),

  // Users
  getAllUsers: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/api/v1/admin/users?${queryString}`);
  },
  getAdminsByClub: () => apiService.get("/api/v1/admin/users/admins-by-club"),
  getAllAdmins: (search = "") => {
    const queryString = search ? `?search=${encodeURIComponent(search)}` : "";
    return apiService.get(`/api/v1/admin/users/all-admins${queryString}`);
  },
  updateUserRole: (id, role) =>
    apiService.put(`/api/v1/admin/users/${id}/role`, { role }),

  // Admin Invites - Updated to use new endpoints
  sendAdminInvite: (inviteData) =>
    apiService.post("/api/v1/admin/invite", inviteData),
  getAllInvites: () => apiService.get("/api/v1/admin/invites"),
  cancelInvite: (inviteId) =>
    apiService.delete(`/api/v1/admin/invite/${inviteId}`),
  getInviteDetails: (token) => apiService.get(`/api/v1/admin/invite/${token}`),
  completeAdminSignup: (token, userData) =>
    apiService.post(`/api/v1/admin/signup/${token}`, userData),

  // Legacy methods (keeping for backward compatibility)
  generateAdminInvite: (email) =>
    apiService.post("/api/v1/admin/invite/generate", { email }),
  sendAdminInviteEmail: (email, inviteUrl) =>
    apiService.post("/api/v1/admin/invite/send-email", { email, inviteUrl }),
  getPendingInvites: () => apiService.get("/api/v1/admin/invite/pending"),
  acceptAdminInvite: (token, userData) =>
    apiService.post(`/api/v1/admin/signup/${token}`, userData),

  // Attendance
  updateAttendance: ({ eventId, attendance }) =>
    apiService.put(`/api/v1/admin/events/${eventId}/attendance`, {
      attendance,
    }),
  updateWinners: ({ eventId, winners }) =>
    apiService.put(`/api/v1/admin/events/${eventId}/winners`, { winners }),
};

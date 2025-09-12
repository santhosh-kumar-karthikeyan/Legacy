import { apiService } from "../services/api";

const teamAPI = {
  // Create a team
  createTeam: async (eventId, teamName) => {
    return await apiService.post("/teams/create", { eventId, teamName });
  },

  // Create team with direct member registration
  createTeamWithDirectMembers: async (eventId, teamName, members) => {
    return await apiService.post("/teams/create-direct", { eventId, teamName, members });
  },

  // Create team with direct member registration
  createTeamWithDirectMembers: async (eventId, teamName, members) => {
    return await apiService.post("/teams/create-direct", { 
      eventId, 
      teamName, 
      members 
    });
  },

  // Invite users to team
  inviteToTeam: async (teamId, userIds) => {
    return await apiService.post("/teams/invite", { teamId, userIds });
  },

  // Respond to invite
  respondToInvite: async (token, response) => {
    return await apiService.post(`/teams/invite/${token}/respond`, {
      response,
    });
  },

  // Register team for event
  registerTeam: async (teamId) => {
    return await apiService.post("/teams/register", { teamId });
  },

  // Get user's teams
  getUserTeams: async () => {
    return await apiService.get("/teams/my-teams");
  },

  // Get team details
  getTeam: async (teamId) => {
    return await apiService.get(`/teams/${teamId}`);
  },

  // Search users by email or name
  searchUsers: async (query) => {
    return await apiService.get(`/users/search?q=${encodeURIComponent(query)}`);
  },

  // Get invite details by token
  getInviteDetails: async (token) => {
    return await apiService.get(`/teams/invite/${token}`);
  },

  // Cancel a pending invite
  cancelInvite: async (inviteId) => {
    return await apiService.delete(`/teams/invite/${inviteId}`);
  },
};

export default teamAPI;

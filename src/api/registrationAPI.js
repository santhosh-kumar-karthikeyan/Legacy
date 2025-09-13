import { apiService } from "../services/api";

const registrationAPI = {
  // Register for solo events
  registerSoloEvent: async (eventId) => {
    return await apiService.post("/api/v1/registration/solo", { eventId });
  },

  // Register for group events  
  registerGroupEvent: async (eventId, teamName) => {
    return await apiService.post("/api/v1/registration/group", { eventId, teamName });
  },

  // Register event with direct participants (new functionality)
  registerEventWithParticipants: async (eventId, teamName, participants) => {
    return await apiService.post("/api/v1/registration/direct", {
      eventId,
      teamName,
      participants
    });
  }
};

export default registrationAPI;

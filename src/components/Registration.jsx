import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { apiService } from "../services/api";
import TeamManagement from "./TeamManagement";

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-md w-full mx-4 p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex space-x-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50">
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
            {isLoading ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

const TeamFormationModal = ({ isOpen, onClose, event, onTeamCreated }) => {
  const [teamName, setTeamName] = useState("");
  const [inviteEmails, setInviteEmails] = useState([""]);
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  const handleAddEmailField = () => {
    if (inviteEmails.length < event.maxTeamSize - 1) {
      setInviteEmails([...inviteEmails, ""]);
    }
  };

  const handleRemoveEmailField = (index) => {
    if (inviteEmails.length > 1) {
      setInviteEmails(inviteEmails.filter((_, i) => i !== index));
    }
  };

  const handleEmailChange = (index, value) => {
    const newEmails = [...inviteEmails];
    newEmails[index] = value;
    setInviteEmails(newEmails);
  };

  const handleCreateTeam = async () => {
    if (!teamName.trim()) {
      showToast("Please enter a team name", "error");
      return;
    }

    setIsLoading(true);
    try {
      // Create team
      const teamResponse = await teamAPI.createTeam(event._id, teamName.trim());
      const team = teamResponse.data.team;

      // Send invites for non-empty emails
      const validEmails = inviteEmails.filter((email) => email.trim());
      if (validEmails.length > 0) {
        await teamAPI.inviteToTeam(team._id, validEmails);
        showToast(
          `Team created! Invites sent to ${validEmails.length} members.`,
          "success"
        );
      } else {
        showToast("Team created successfully!", "success");
      }

      onTeamCreated(team);
      onClose();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to create team",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-md w-full mx-4 p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Create Team for {event.name}
        </h3>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Team Name *
          </label>
          <input
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter team name"
            maxLength={50}
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Invite Team Members (Optional)
          </label>
          <p className="text-xs text-gray-500 mb-3">
            Team size: {event.minTeamSize}-{event.maxTeamSize} members. You can
            invite up to {event.maxTeamSize - 1} more members.
          </p>

          {inviteEmails.map((email, index) => (
            <div key={index} className="flex items-center space-x-2 mb-2">
              <input
                type="email"
                value={email}
                onChange={(e) => handleEmailChange(index, e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter email address"
              />
              {inviteEmails.length > 1 && (
                <button
                  onClick={() => handleRemoveEmailField(index)}
                  className="p-2 text-red-600 hover:text-red-800">
                  ✕
                </button>
              )}
            </div>
          ))}

          {inviteEmails.length < event.maxTeamSize - 1 && (
            <button
              onClick={handleAddEmailField}
              className="text-sm text-blue-600 hover:text-blue-800">
              + Add another member
            </button>
          )}
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50">
            Cancel
          </button>
          <button
            onClick={handleCreateTeam}
            disabled={isLoading}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
            {isLoading ? "Creating..." : "Create Team"}
          </button>
        </div>
      </div>
    </div>
  );
};

const TeamManagementModal = ({
  isOpen,
  onClose,
  team,
  event,
  onTeamUpdated,
}) => {
  const [inviteEmails, setInviteEmails] = useState([""]);
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  const handleInviteMembers = async () => {
    const validEmails = inviteEmails.filter((email) => email.trim());
    if (validEmails.length === 0) {
      showToast("Please enter at least one email address", "error");
      return;
    }

    setIsLoading(true);
    try {
      await teamAPI.inviteToTeam(team._id, validEmails);
      showToast(`Invites sent to ${validEmails.length} members`, "success");
      setInviteEmails([""]);
      onTeamUpdated();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to send invites",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const acceptedMembers =
    team.members?.filter((m) => m.status === "accepted") || [];
  const pendingMembers =
    team.members?.filter((m) => m.status === "pending") || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-lg w-full mx-4 p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Manage Team: {team.teamName}
        </h3>

        {/* Current Members */}
        <div className="mb-6">
          <h4 className="font-medium text-gray-800 mb-2">
            Team Members ({acceptedMembers.length}/{event.maxTeamSize})
          </h4>
          {acceptedMembers.map((member, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2 bg-green-50 rounded mb-1">
              <span className="text-sm">
                {member.userId?.name || member.userId?.email}
              </span>
              {team.leader.toString() === member.userId?._id && (
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  Leader
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Pending Invites */}
        {pendingMembers.length > 0 && (
          <div className="mb-6">
            <h4 className="font-medium text-gray-800 mb-2">Pending Invites</h4>
            {pendingMembers.map((member, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-yellow-50 rounded mb-1">
                <span className="text-sm">
                  {member.userId?.name || member.userId?.email}
                </span>
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                  Pending
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Invite More Members */}
        {!team.isRegistered && acceptedMembers.length < event.maxTeamSize && (
          <div className="mb-6">
            <h4 className="font-medium text-gray-800 mb-2">
              Invite More Members
            </h4>
            {inviteEmails.map((email, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    const newEmails = [...inviteEmails];
                    newEmails[index] = e.target.value;
                    setInviteEmails(newEmails);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter email address"
                />
              </div>
            ))}
            <button
              onClick={handleInviteMembers}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
              {isLoading ? "Sending..." : "Send Invites"}
            </button>
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const Registration = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [userTeam, setUserTeam] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showSoloConfirm, setShowSoloConfirm] = useState(false);
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [showTeamManagement, setShowTeamManagement] = useState(false);
  const [showRegisterTeamConfirm, setShowRegisterTeamConfirm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchEventAndTeamData();
  }, [eventId, user, navigate]);

  const fetchEventAndTeamData = useCallback(async () => {
    try {
      setLoading(true);

      // Fetch event details
      const eventResponse = await apiService.get(`/api/v1/events/${eventId}`);
      if (!eventResponse.success || !eventResponse.event) {
        throw new Error("Failed to fetch event details");
      }
      setEvent(eventResponse.event);

      // Check if user is already registered
      const registered = eventResponse.event.applications?.some(
        (app) => app.userId === user._id
      );
      setIsRegistered(registered);

      // For group events, check if user has a team
      if (eventResponse.event.event_type === "group") {
        try {
          const teamsResponse = await teamAPI.getUserTeams();
          const eventTeam = teamsResponse.data.teams.find(
            (team) => team.eventId._id === eventId
          );
          setUserTeam(eventTeam);
        } catch {
          console.log("No teams found");
        }
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to load event",
        "error"
      );
      navigate("/");
    } finally {
      setLoading(false);
    }
  }, [eventId, user, showToast, navigate]);

  const handleSoloRegistration = async () => {
    setIsProcessing(true);
    try {
      const response = await registrationAPI.registerSolo(event._id);
      if (response.success) {
        showToast("Successfully registered for the event!", "success");
        setIsRegistered(true);
        setShowSoloConfirm(false);
        // Refresh event data to show updated registration
        await fetchEventAndTeamData();
      } else {
        throw new Error(response.message || "Registration failed");
      }
    } catch (error) {
      showToast(error.message || "Registration failed", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTeamRegistration = async () => {
    setIsProcessing(true);
    try {
      await teamAPI.registerTeam(userTeam._id);
      showToast("Team registered successfully!", "success");
      setIsRegistered(true);
      setShowRegisterTeamConfirm(false);
      await fetchEventAndTeamData(); // Refresh data
    } catch (error) {
      showToast(
        error.response?.data?.message || "Team registration failed",
        "error"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTeamCreated = (newTeam) => {
    setUserTeam(newTeam);
    fetchEventAndTeamData();
  };

  const handleTeamUpdated = () => {
    fetchEventAndTeamData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading event details...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-red-600">Event not found</div>
      </div>
    );
  }

  const seatsLeft = event.maxApplications - event.applications.length;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            {event.name}
          </h1>

          <div className="mb-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-700">Event Type:</span>
              <span className="capitalize text-gray-600">
                {event.event_type}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-700">Club:</span>
              <span className="text-gray-600">{event.clubInCharge}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-700">
                Seats Available:
              </span>
              <span className="text-gray-600">
                {seatsLeft} / {event.maxApplications}
              </span>
            </div>
            {event.event_type === "group" && (
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-700">Team Size:</span>
                <span className="text-gray-600">
                  {event.minTeamSize} - {event.maxTeamSize} members
                </span>
              </div>
            )}
          </div>

          {/* Registration Status */}
          {isRegistered ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
              <div className="text-green-800 font-medium">
                ✅ You are registered for this event!
              </div>
              {userTeam && (
                <div className="text-green-700 mt-2">
                  Team: {userTeam.teamName}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Solo Event Registration */}
              {event.event_type === "solo" && (
                <div className="text-center">
                  <button
                    onClick={() => setShowSoloConfirm(true)}
                    disabled={seatsLeft <= 0}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium">
                    {seatsLeft <= 0 ? "Event Full" : "Register Now"}
                  </button>
                </div>
              )}

              {/* Group Event Registration */}
              {event.event_type === "group" && (
                <div className="space-y-4">
                  {!userTeam ? (
                    <div className="text-center">
                      <p className="text-gray-600 mb-4">
                        This is a group event. You need to create or join a team
                        to register.
                      </p>
                      <button
                        onClick={() => setShowTeamForm(true)}
                        disabled={seatsLeft <= 0}
                        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium">
                        {seatsLeft <= 0 ? "Event Full" : "Create Team"}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="font-medium text-blue-900 mb-2">
                          Your Team: {userTeam.teamName}
                        </div>
                        <div className="text-blue-700 text-sm">
                          Members:{" "}
                          {userTeam.members?.filter(
                            (m) => m.status === "accepted"
                          ).length || 0}{" "}
                          / {event.maxTeamSize}
                        </div>
                      </div>

                      <div className="flex space-x-3">
                        <button
                          onClick={() => setShowTeamManagement(true)}
                          className="flex-1 bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 font-medium">
                          Manage Team
                        </button>
                        {!userTeam.isRegistered && (
                          <button
                            onClick={() => setShowRegisterTeamConfirm(true)}
                            disabled={seatsLeft <= 0}
                            className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium">
                            {seatsLeft <= 0 ? "Event Full" : "Register Team"}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          <div className="mt-8 pt-6 border-t">
            <button
              onClick={() => navigate("/events")}
              className="text-blue-600 hover:text-blue-800 font-medium">
              ← Back to Events
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ConfirmationModal
        isOpen={showSoloConfirm}
        onClose={() => setShowSoloConfirm(false)}
        onConfirm={handleSoloRegistration}
        title="Confirm Registration"
        message={`Are you sure you want to register for "${event.name}"? You will not be able to unregister after confirming.`}
        confirmText="Register"
        isLoading={isProcessing}
      />

      <TeamFormationModal
        isOpen={showTeamForm}
        onClose={() => setShowTeamForm(false)}
        event={event}
        onTeamCreated={handleTeamCreated}
      />

      {userTeam && (
        <TeamManagementModal
          isOpen={showTeamManagement}
          onClose={() => setShowTeamManagement(false)}
          team={userTeam}
          event={event}
          onTeamUpdated={handleTeamUpdated}
        />
      )}

      <ConfirmationModal
        isOpen={showRegisterTeamConfirm}
        onClose={() => setShowRegisterTeamConfirm(false)}
        onConfirm={handleTeamRegistration}
        title="Register Team"
        message={`Are you sure you want to register team "${userTeam?.teamName}" for "${event.name}"? All team members will be registered and unable to leave the team after confirming.`}
        confirmText="Register Team"
        isLoading={isProcessing}
      />
    </div>
  );
};

export default Registration;

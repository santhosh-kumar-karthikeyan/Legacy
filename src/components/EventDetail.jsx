import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Award,
  ArrowLeft,
  UserPlus,
  Send,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { apiService, registrationAPI } from "../services/api";
import LiveFestivalBackground from "./LiveFestivalBackground";
import CoordinatorsSection from "./CoordinatorsSection";

export default function EventDetail() {
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, []);
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [userTeams, setUserTeams] = useState([]);
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState(null);
  const [actionType, setActionType] = useState(""); // 'delete' | 'leave' | 'register' | 'solo'
  const [addMembersTeamId, setAddMembersTeamId] = useState(null);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [confirmEventName, setConfirmEventName] = useState("");
  const [registrationModalError, setRegistrationModalError] = useState("");

  // Fetch event details
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await apiService.get(`/api/v1/events/${eventId}`);

        if (response && response.success) {
          const eventData = response.event || response.data;
          const mappedEvent = {
            ...eventData,
            title: eventData.name,
            registration_type: eventData.event_type,
            organizing_club:
              eventData.clubInCharge || eventData.organizing_club || "General",
            event_date: eventData.event_date || eventData.createdAt,
            registration_deadline:
              eventData.registration_deadline || eventData.applicationDeadline,
            max_participants:
              eventData.max_participants || eventData.maxApplications,
          };

          setEvent(mappedEvent);
        } else {
          setError("Event not found");
        }
      } catch (error) {
        console.error("Error fetching event:", error);
        setError("Failed to load event details");
      } finally {
        setLoading(false);
      }
    };

    if (eventId) fetchEvent();
  }, [eventId]);

  // Fetch user teams for this event
  useEffect(() => {
    const fetchUserTeams = async () => {
      if (!event || !user) return;

      try {
        setIsLoadingTeams(true);
        const response = await apiService.get(`/api/v1/teams/event/${eventId}`);

        if (response && response.success) {
          setUserTeams(response.teams || []);
        }
      } catch (error) {
        console.error("Error fetching user teams:", error);
      } finally {
        setIsLoadingTeams(false);
      }
    };

    fetchUserTeams();
  }, [event, user, eventId]);

  // Check if user is registered
  const isUserRegistered = () => {
    if (!user || !event || !event.applications) return false;
    return event.applications.some((app) => app.userId === user._id);
  };

  // Handle solo registration
  const handleSoloRegistration = () => {
    setActionType("solo");
    setShowRegistrationModal(true);
    setConfirmEventName("");
    setRegistrationModalError("");
  };

  // Confirm and proceed with registration
  const confirmRegistration = async () => {
    if (confirmEventName.trim() !== event.title.trim()) {
      setRegistrationModalError(
        "Event name doesn't match. Please type the exact event name."
      );
      return;
    }

    if (!user) {
      setShowRegistrationModal(false);
      navigate("/auth/signin");
      return;
    }

    setIsRegistering(true);
    setShowRegistrationModal(false);

    try {
      const response = await registrationAPI.registerSolo(event._id);
      if (response.success) {
        showToast(`Successfully registered for ${event.title}!`, "success");
        window.location.reload();
      } else {
        showToast(response.message || "Registration failed", "error");
      }
    } catch (error) {
      console.error("Registration error:", error);
      showToast("Registration failed. Please try again.", "error");
    } finally {
      setIsRegistering(false);
    }
  };

  // Team flow helpers
  const handleTeamFormation = () => {
    if (!user) {
      navigate("/auth/signin");
      return;
    }

    if (userTeams.length > 0) {
      showToast(
        "You already have a team for this event. Please discard your current team to form a new one.",
        "error"
      );
      return;
    }
    setShowTeamForm(true);
  };

  const searchUsers = async (query) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setIsSearching(true);
      const response = await apiService.get(
        `/api/v1/users/search?q=${encodeURIComponent(query)}`
      );

      if (response && response.success) {
        const selectedUserIds = selectedUsers.map((u) => u._id);
        const filteredUsers = (response.users || []).filter(
          (u) => !selectedUserIds.includes(u._id)
        );
        setSearchResults(filteredUsers);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const addUserToTeam = (user) => {
    if (!selectedUsers.find((u) => u._id === user._id)) {
      setSelectedUsers([...selectedUsers, user]);
      if (searchQuery) searchUsers(searchQuery);
      else setSearchResults([]);
    }
  };

  const removeUserFromTeam = (userId) => {
    setSelectedUsers(selectedUsers.filter((u) => u._id !== userId));
    if (searchQuery) searchUsers(searchQuery);
  };

  const createTeamAndInvite = async () => {
    if (!teamName.trim()) {
      showToast("Please enter a team name", "error");
      return;
    }
    if (selectedUsers.length === 0) {
      showToast("Please invite at least one member to your team", "error");
      return;
    }

    setIsCreatingTeam(true);
    try {
      const userIds = selectedUsers.map((u) => u._id);
      const response = await apiService.post(
        "/api/v1/teams/create-with-invites",
        {
          eventId: event._id,
          teamName: teamName.trim(),
          userIds,
        }
      );

      if (response && response.success) {
        showToast(`Team "${teamName}" created successfully!`, "success");
        if (response.invites?.sent?.length > 0) {
          showToast(
            `Invites sent to ${response.invites.sent.length} users`,
            "success"
          );
        }
        if (response.invites?.errors?.length > 0) {
          response.invites.errors.forEach((err) => showToast(err, "error"));
        }

        setShowTeamForm(false);
        setTeamName("");
        setSelectedUsers([]);
        setSearchQuery("");
        setSearchResults([]);

        const teamsResponse = await apiService.get(
          `/api/v1/teams/event/${eventId}`
        );
        if (teamsResponse && teamsResponse.success) {
          setUserTeams(teamsResponse.teams || []);
        }
      } else {
        showToast(response.message || "Failed to create team", "error");
      }
    } catch (error) {
      console.error("Team creation error:", error);
      showToast("Failed to create team. Please try again.", "error");
    } finally {
      setIsCreatingTeam(false);
    }
  };

  const addMembersToTeam = async () => {
    if (!addMembersTeamId) return;
    if (selectedUsers.length === 0) {
      showToast("Please select at least one member to invite", "error");
      return;
    }

    setIsCreatingTeam(true);
    try {
      const userIds = selectedUsers.map((u) => u._id);
      const response = await apiService.post(
        `/api/v1/teams/${addMembersTeamId}/add-members`,
        { userIds }
      );

      if (response && response.success) {
        showToast("Members invited successfully!", "success");
        if (response.invites?.sent?.length > 0) {
          showToast(
            `Invites sent to ${response.invites.sent.length} users`,
            "success"
          );
        }
        if (response.invites?.errors?.length > 0) {
          response.invites.errors.forEach((err) => showToast(err, "error"));
        }

        setAddMembersTeamId(null);
        setSelectedUsers([]);
        setSearchQuery("");
        setSearchResults([]);

        const teamsResponse = await apiService.get(
          `/api/v1/teams/event/${eventId}`
        );
        if (teamsResponse && teamsResponse.success) {
          setUserTeams(teamsResponse.teams || []);
        }
      } else {
        showToast(response.message || "Failed to invite members", "error");
      }
    } catch (error) {
      console.error("Add members error:", error);
      showToast("Failed to invite members. Please try again.", "error");
    } finally {
      setIsCreatingTeam(false);
    }
  };

  const registerTeam = (teamId) => {
    setTeamToDelete(teamId);
    setActionType("register");
    setShowRegistrationModal(true);
    setConfirmEventName("");
    setRegistrationModalError("");
  };

  const confirmTeamRegistration = async (teamId) => {
    if (confirmEventName.trim() !== event.title.trim()) {
      setRegistrationModalError(
        "Event name doesn't match. Please type the exact event name."
      );
      return;
    }

    setIsRegistering(true);
    setShowRegistrationModal(false);

    try {
      const response = await apiService.post("/api/v1/teams/register", {
        teamId,
      });

      if (response && response.success) {
        showToast("Team registered successfully!", "success");
        const teamsResponse = await apiService.get(
          `/api/v1/teams/event/${eventId}`
        );
        if (teamsResponse && teamsResponse.success) {
          setUserTeams(teamsResponse.teams || []);
        }
        navigate("/my-registrations");
      } else {
        showToast(response.message || "Failed to register team", "error");
      }
    } catch (error) {
      console.error("Team registration error:", error);
      showToast("Failed to register team. Please try again.", "error");
    } finally {
      setIsRegistering(false);
    }
  };

  const deleteTeam = async (teamId) => {
    setTeamToDelete(teamId);
    setActionType("delete");
    setShowConfirmModal(true);
  };

  const confirmDeleteTeam = async () => {
    if (!teamToDelete) return;

    try {
      let response;
      if (actionType === "delete") {
        response = await apiService.delete(`/api/v1/teams/${teamToDelete}`);
      } else if (actionType === "leave") {
        response = await apiService.post(`/api/v1/teams/${teamToDelete}/leave`);
      }

      if (response && response.success) {
        const message =
          actionType === "delete"
            ? "Team discarded successfully!"
            : "Left team successfully!";
        showToast(message, "success");

        const teamsResponse = await apiService.get(
          `/api/v1/teams/event/${eventId}`
        );
        if (teamsResponse && teamsResponse.success) {
          setUserTeams(teamsResponse.teams || []);
        }
      } else {
        const message =
          actionType === "delete"
            ? response.message || "Failed to discard team"
            : response.message || "Failed to leave team";
        showToast(message, "error");
      }
    } catch (error) {
      console.error(`${actionType} team error:`, error);
      showToast(
        actionType === "delete"
          ? "Failed to discard team. Please try again."
          : "Failed to leave team. Please try again.",
        "error"
      );
    } finally {
      setShowConfirmModal(false);
      setTeamToDelete(null);
      setActionType("");
    }
  };

  const cancelDeleteTeam = () => {
    setShowConfirmModal(false);
    setTeamToDelete(null);
    setActionType("");
  };

  const leaveTeam = async (teamId) => {
    setTeamToDelete(teamId);
    setActionType("leave");
    setShowConfirmModal(true);
  };

  // ESC handling
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        if (showRegistrationModal) {
          setShowRegistrationModal(false);
          setActionType("");
          setTeamToDelete(null);
        } else if (showConfirmModal) {
          cancelDeleteTeam();
        }
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [showConfirmModal, showRegistrationModal]);

  // ---------- LOADING ----------
  if (loading) {
    return (
      <main
        className={`relative min-h-screen transition-all duration-300 ${
          theme === "dark" ? "bg-black/40" : "bg-gray-50/60"
        }`}
      >
        {/* Live wallpaper */}
        <LiveFestivalBackground
          theme={theme === "dark" ? "dark" : "light"}
          intensity={1}
        />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div
              className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mb-4 mx-auto ${
                theme === "dark" ? "border-gray-600" : "border-gray-300"
              }`}
            ></div>
            <p
              className={`text-lg ${
                theme === "dark" ? "text-gray-300" : "text-gray-600"
              }`}
            >
              Loading event details...
            </p>
          </div>
        </div>
      </main>
    );
  }

  // ---------- ERROR ----------
  if (error || !event) {
    return (
      <main
        className={`relative min-h-screen transition-all duration-300 ${
          theme === "dark" ? "bg-black/40" : "bg-gray-50/60"
        }`}
      >
        <LiveFestivalBackground
          theme={theme === "dark" ? "dark" : "light"}
          intensity={1}
        />
        <div className="max-w-4xl mx-auto px-4 py-20">
          <div className="text-center">
            <XCircle
              className={`w-16 h-16 mx-auto mb-4 ${
                theme === "dark" ? "text-red-400" : "text-red-500"
              }`}
            />
            <h1
              className={`text-2xl font-bold mb-4 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              Event Not Found
            </h1>
            <p
              className={`text-lg mb-8 ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}
            >
              {error || "The event you're looking for doesn't exist."}
            </p>
            <button
              onClick={() => navigate("/")}
              className={`inline-flex items-center px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100"
                  : "bg-gray-900 text-white hover:bg-gray-800"
              }`}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Events
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ---------- MAIN ----------
  return (
    <main
      className={`relative min-h-screen transition-all duration-300 ${
        theme === "dark" ? "bg-black/40" : "bg-gray-50/60"
      }`}
    >
      {/* 🔮 Live festival wallpaper */}
      <LiveFestivalBackground
        theme={theme === "dark" ? "dark" : "light"}
        intensity={1}
      />

      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/")}
          className={`inline-flex items-center px-4 py-2 rounded-lg font-medium transition-all duration-200 mb-6 ${
            theme === "dark"
              ? "text-gray-300 hover:text-white hover:bg-gray-800/60"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/80"
          }`}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Events
        </button>

        {/* Event Header (glassy) */}
        <div
          className={`rounded-2xl p-8 border backdrop-blur-md mb-8 ${
            theme === "dark"
              ? "bg-gray-900/80 border-gray-800/50"
              : "bg-white/90 border-gray-200/50"
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <Award
                  className={`w-8 h-8 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    event.registration_type === "solo"
                      ? theme === "dark"
                        ? "bg-blue-900/20 text-blue-400"
                        : "bg-blue-100 text-blue-800"
                      : theme === "dark"
                      ? "bg-green-900/20 text-green-400"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {event.registration_type === "solo"
                    ? "Solo Event"
                    : "Team Event"}
                </span>
              </div>

              <h1
                className={`text-3xl md:text-4xl font-bold mb-4 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                {event.title}
              </h1>

              <p
                className={`text-lg leading-relaxed ${
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }`}
              >
                {event.description}
              </p>
            </div>

            {/* Registration Status */}
            <div className="lg:w-80">
              {event.maxApplications && (
                <div
                  className={`mb-4 p-4 rounded-xl border ${
                    theme === "dark"
                      ? "bg-gray-800/50 border-gray-700/50"
                      : "bg-gray-50/70 border-gray-200"
                  }`}
                >
                  <div className="flex justify-between text-sm mb-2">
                    <span
                      className={
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }
                    >
                      Registration Status
                    </span>
                    <span
                      className={
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }
                    >
                      {event.actualSeatsTaken || 0}/{event.maxApplications}
                    </span>
                  </div>
                  <div
                    className={`w-full h-2 rounded-full ${
                      theme === "dark" ? "bg-gray-700" : "bg-gray-200"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        (event.actualSeatsTaken || 0) >= event.maxApplications
                          ? "bg-red-500"
                          : (event.actualSeatsTaken || 0) /
                              event.maxApplications >
                            0.8
                          ? "bg-yellow-500"
                          : "bg-green-500"
                      }`}
                      style={{
                        width: `${Math.min(
                          ((event.actualSeatsTaken || 0) /
                            event.maxApplications) *
                            100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                  <p
                    className={`text-xs mt-2 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {event.availableSeats > 0
                      ? `${event.availableSeats} spots remaining`
                      : "Registration is full"}
                  </p>
                </div>
              )}

              {isUserRegistered() ? (
                <div
                  className={`p-4 rounded-xl border text-center ${
                    theme === "dark"
                      ? "bg-green-900/20 border-green-900/30 text-green-400"
                      : "bg-green-50 border-green-200 text-green-700"
                  }`}
                >
                  <CheckCircle className="w-6 h-6 mx-auto mb-2" />
                  <p className="font-medium">You're Registered!</p>
                </div>
              ) : event.maxApplications &&
                (event.actualSeatsTaken || 0) >= event.maxApplications ? (
                <div
                  className={`p-4 rounded-xl border text-center ${
                    theme === "dark"
                      ? "bg-red-900/20 border-red-900/30 text-red-400"
                      : "bg-red-50 border-red-200 text-red-700"
                  }`}
                >
                  <div className="w-6 h-6 mx-auto mb-2 rounded-full bg-red-500 flex items-center justify-center">
                    <span className="text-white text-sm">!</span>
                  </div>
                  <p className="font-medium">Registration Full</p>
                  <p className="text-sm mt-1 opacity-80">
                    All spots have been taken
                  </p>
                </div>
              ) : user ? (
                // Signed-in users: Show register button
                <div className="text-center">
                  <button
                    onClick={() => navigate('/event-registration')}
                    className={`inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                      theme === "dark"
                        ? "bg-blue-600 hover:bg-blue-700 text-white"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                  >
                    <UserPlus className="w-5 h-5 mr-2" />
                    Register for this Event
                  </button>
                </div>
              ) : (
                // Non-signed-in users: Show amber message
                <div
                  className={`p-4 rounded-xl border text-center ${
                    theme === "dark"
                      ? "bg-amber-900/20 border-amber-900/30 text-amber-400"
                      : "bg-amber-50 border-amber-200 text-amber-700"
                  }`}
                >
                  <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-amber-500" />
                  <p className="font-medium mb-2">Registration Notice</p>
                  <p className="text-sm mb-3 opacity-90">
                    If you wish to register, please become a coordinator or contact a coordinator for assistance.
                  </p>
                  <button
                    onClick={() => navigate('/coordinators')}
                    className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:underline ${
                      theme === "dark"
                        ? "text-amber-300 hover:text-amber-200"
                        : "text-amber-600 hover:text-amber-800"
                    }`}
                  >
                    View Coordinators →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Event Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Event Information */}
          <div
            className={`lg:col-span-2 rounded-2xl p-6 border backdrop-blur-md ${
              theme === "dark"
                ? "bg-gray-900/80 border-gray-800/50"
                : "bg-white/90 border-gray-200/50"
            }`}
          >
            <h2
              className={`text-xl font-semibold mb-6 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              Event Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar
                    className={`w-5 h-5 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        theme === "dark" ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      Event Date
                    </p>
                    <p
                      className={`font-medium ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {event.event_date
                        ? new Date(event.event_date).toLocaleDateString(
                            "en-US",
                            {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )
                        : "TBA"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock
                    className={`w-5 h-5 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        theme === "dark" ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      Registration Deadline
                    </p>
                    <p
                      className={`font-medium ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {event.registration_deadline
                        ? new Date(
                            event.registration_deadline
                          ).toLocaleDateString()
                        : "TBA"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {event.venue && (
                  <div className="flex items-center gap-3">
                    <MapPin
                      className={`w-5 h-5 ${
                        theme === "dark" ? "text-gray-400" : "text-gray-500"
                      }`}
                    />
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          theme === "dark" ? "text-gray-400" : "text-gray-600"
                        }`}
                      >
                        Venue
                      </p>
                      <p
                        className={`font-medium ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}
                      >
                        {event.venue}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <Users
                    className={`w-5 h-5 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        theme === "dark" ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      Max Participants
                    </p>
                    <p
                      className={`font-medium ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {event.max_participants || "Unlimited"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Organizer Information */}
          <div
            className={`rounded-2xl p-6 border backdrop-blur-md ${
              theme === "dark"
                ? "bg-gray-900/80 border-gray-800/50"
                : "bg-white/90 border-gray-200/50"
            }`}
          >
            <h2
              className={`text-xl font-semibold mb-6 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              Organizer Info
            </h2>

            <div className="space-y-4">
              <div>
                <p
                  className={`text-sm font-medium mb-1 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  Organizing Club
                </p>
                <p
                  className={`font-medium ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  {event.organizing_club}
                </p>
              </div>

              {event.coordinatorName && (
                <div>
                  <p
                    className={`text-sm font-medium mb-1 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    Coordinator
                  </p>
                  <p
                    className={`font-medium ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {event.coordinatorName}
                  </p>
                  {event.coordinatorDept && (
                    <p
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      {event.coordinatorDept}
                    </p>
                  )}
                </div>
              )}

              {event.registration_type === "group" && (
                <div>
                  <p
                    className={`text-sm font-medium mb-1 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    Team Size
                  </p>
                  <p
                    className={`font-medium ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {event.minTeamSize} - {event.maxTeamSize} members
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Event Rules Section */}
        {event.rules && event.rules.length > 0 && (
          <div className="mb-8">
            <div
              className={`rounded-2xl p-6 border backdrop-blur-md ${
                theme === "dark"
                  ? "bg-gray-900/80 border-gray-800/50"
                  : "bg-white/90 border-gray-200/50"
              }`}
            >
              <h2
                className={`text-xl font-semibold mb-6 flex items-center gap-3 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                <Award
                  className={`w-6 h-6 ${
                    theme === "dark" ? "text-blue-400" : "text-blue-600"
                  }`}
                />
                Event Rules & Guidelines
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {event.rules.map((rule, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${
                      theme === "dark"
                        ? "bg-gray-800/50 border-gray-700/50 hover:bg-gray-800/70"
                        : "bg-gray-50/70 border-gray-200/50 hover:bg-gray-50/90"
                    }`}
                  >
                    <div
                      className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        theme === "dark"
                          ? "bg-blue-900/30 text-blue-400"
                          : "bg-blue-100 text-blue-600"
                      }`}
                    >
                      {index + 1}
                    </div>
                    <p
                      className={`text-sm leading-relaxed ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      {rule}
                    </p>
                  </div>
                ))}
              </div>

              <div
                className={`mt-6 p-4 rounded-xl border ${
                  theme === "dark"
                    ? "bg-amber-900/20 border-amber-900/30"
                    : "bg-amber-50 border-amber-200"
                }`}
              >
                <p
                  className={`text-sm font-medium flex items-center gap-2 ${
                    theme === "dark" ? "text-amber-400" : "text-amber-700"
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  Important Notice
                </p>
                <p
                  className={`text-sm mt-2 ${
                    theme === "dark" ? "text-amber-300" : "text-amber-600"
                  }`}
                >
                  Please read all rules carefully before participating. The
                  organizers' and jury's decisions will be final and binding.
                </p>
              </div>
            </div>
          </div>
        )}

{/* Coordinators Preview (clickable) */}
<div className="mb-8">
  <CoordinatorsSection className="col-span-full"
    sample={
      event?.coordinators && event.coordinators.length
        ? event.coordinators
        : [
            // fallback preview. remove when API sends event.coordinators
            { _id: "c1", name: "Arun Kumar", college: "Mepco Schlenk Engg College", mobile: "9876543210" },
            { _id: "c2", name: "Divya Sharma", college: "PSG College of Technology", mobile: "9876501234" },
            { _id: "c3", name: "Rahul Iyer", college: "Thiagarajar College of Engineering", mobile: "9000011122" },
          ]
    }
  />
</div>
        {/* User Teams Section for Group Events */}
        {event.registration_type === "group" && user && (
          <div className="mb-8">
            <div
              className={`rounded-2xl p-6 border backdrop-blur-md ${
                theme === "dark"
                  ? "bg-gray-900/80 border-gray-800/50"
                  : "bg-white/90 border-gray-200/50"
              }`}
            >
              <h2
                className={`text-xl font-semibold mb-4 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Your Teams
              </h2>

              {isLoadingTeams ? (
                <div className="text-center py-4">
                  <div
                    className={`w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-2 ${
                      theme === "dark" ? "border-gray-600" : "border-gray-300"
                    }`}
                  ></div>
                  <p
                    className={`text-sm ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    Loading your teams...
                  </p>
                </div>
              ) : userTeams.length > 0 ? (
                <div className="space-y-4">
                  {userTeams.map((team) => (
                    <div
                      key={team._id}
                      className={`p-4 rounded-xl border ${
                        team.isRegistered
                          ? theme === "dark"
                            ? "bg-green-900/20 border-green-900/30"
                            : "bg-green-50 border-green-200"
                          : theme === "dark"
                          ? "bg-gray-800/50 border-gray-700"
                          : "bg-gray-50/70 border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3
                          className={`font-semibold ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}
                        >
                          {team.teamName}
                        </h3>

                        <div className="flex gap-2">
                          {team.isRegistered ? (
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium ${
                                theme === "dark"
                                  ? "bg-green-900/30 text-green-400"
                                  : "bg-green-100 text-green-700"
                              }`}
                            >
                              <CheckCircle className="w-4 h-4 inline mr-1" />
                              Registered
                            </span>
                          ) : (
                            <>
                              <button
                                onClick={() => registerTeam(team._id)}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                  theme === "dark"
                                    ? "bg-white text-black hover:bg-gray-100"
                                    : "bg-gray-900 text-white hover:bg-gray-800"
                                }`}
                              >
                                Register Team
                              </button>

                              {team.leader._id === user._id ? (
                                <>
                                  <button
                                    onClick={() =>
                                      setAddMembersTeamId(team._id)
                                    }
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                      theme === "dark"
                                        ? "bg-blue-900/20 text-blue-400 hover:bg-blue-900/30"
                                        : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                                    }`}
                                  >
                                    <UserPlus className="w-4 h-4 inline mr-1" />
                                    Add Members
                                  </button>
                                  <button
                                    onClick={() => deleteTeam(team._id)}
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                      theme === "dark"
                                        ? "bg-red-900/20 text-red-400 hover:bg-red-900/30"
                                        : "bg-red-50 text-red-600 hover:bg-red-100"
                                    }`}
                                  >
                                    <XCircle className="w-4 h-4 inline mr-1" />
                                    Discard Team
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => leaveTeam(team._id)}
                                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                    theme === "dark"
                                      ? "bg-orange-900/20 text-orange-400 hover:bg-orange-900/30"
                                      : "bg-orange-50 text-orange-600 hover:bg-orange-100"
                                  }`}
                                >
                                  <XCircle className="w-4 h-4 inline mr-1" />
                                  Leave Team
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <div
                        className={`text-sm ${
                          theme === "dark" ? "text-gray-400" : "text-gray-600"
                        }`}
                      >
                        <p className="mb-2">
                          <strong>Leader:</strong> {team.leader.name}
                        </p>

                        <p className="mb-2">
                          <strong>Members ({team.members.length}):</strong>
                        </p>

                        <ul className="list-disc list-inside ml-4 space-y-1">
                          {team.members.map((member) => (
                            <li key={member.userId._id}>
                              {member.userId.name}
                              {member.userId._id === team.leader._id &&
                                " (Leader)"}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p
                  className={`text-center py-4 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  You haven't formed any teams for this event yet.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Team Formation Modal */}
        {showTeamForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowTeamForm(false)}
            ></div>

            <div
              className={`relative w-full max-w-md rounded-2xl border backdrop-blur-md p-6 ${
                theme === "dark"
                  ? "bg-gray-900/95 border-gray-800/50"
                  : "bg-white/95 border-gray-200/50"
              }`}
            >
              <h3
                className={`text-xl font-semibold mb-6 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Create Team for {event.title}
              </h3>

              <div className="space-y-4">
                {/* Team Name */}
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Team Name
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Enter your team name"
                    className={`w-full px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 ${
                      theme === "dark"
                        ? "bg-gray-800/60 text-white placeholder-gray-500 focus:ring-gray-600"
                        : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20"
                    }`}
                  />
                </div>

                {/* User Search and Selection */}
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Search and Invite Team Members
                  </label>

                    {/* Search Input */}
                  <div className="relative mb-4">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        searchUsers(e.target.value);
                      }}
                      placeholder="Search by name or email..."
                      className={`w-full px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 ${
                        theme === "dark"
                          ? "bg-gray-800/60 text-white placeholder-gray-500 focus:ring-gray-600"
                          : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20"
                      }`}
                    />

                    {/* Search Results */}
                    {searchResults.length > 0 && (
                      <div
                        className={`absolute top-full left-0 right-0 mt-1 rounded-xl border z-10 max-h-48 overflow-y-auto ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-700"
                            : "bg-white border-gray-200"
                        }`}
                      >
                        {searchResults.map((user) => (
                          <button
                            key={user._id}
                            onClick={() => addUserToTeam(user)}
                            className={`w-full px-4 py-3 text-left hover:bg-opacity-80 transition-colors border-b last:border-b-0 ${
                              theme === "dark"
                                ? "hover:bg-gray-700 border-gray-700 text-white"
                                : "hover:bg-gray-50 border-gray-100 text-gray-900"
                            }`}
                          >
                            <div className="font-medium">{user.name}</div>
                            <div
                              className={`text-sm ${
                                theme === "dark"
                                  ? "text-gray-400"
                                  : "text-gray-600"
                              }`}
                            >
                              {user.email} • {user.dept} • {user.year}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {isSearching && (
                      <div
                        className={`absolute top-full left-0 right-0 mt-1 p-4 rounded-xl border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-700 text-gray-400"
                            : "bg-white border-gray-200 text-gray-600"
                        }`}
                      >
                        Searching...
                      </div>
                    )}
                  </div>

                  {/* Selected Users */}
                  {selectedUsers.length > 0 && (
                    <div className="mb-4">
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        Selected Team Members ({selectedUsers.length})
                      </label>
                      <div className="space-y-2">
                        {selectedUsers.map((user) => (
                          <div
                            key={user._id}
                            className={`flex items-center justify-between p-3 rounded-xl ${
                              theme === "dark"
                                ? "bg-gray-800/60"
                                : "bg-gray-100/80"
                            }`}
                          >
                            <div>
                              <div
                                className={`font-medium ${
                                  theme === "dark"
                                    ? "text-white"
                                    : "text-gray-900"
                                }`}
                              >
                                {user.name}
                              </div>
                              <div
                                className={`text-sm ${
                                  theme === "dark"
                                    ? "text-gray-400"
                                    : "text-gray-600"
                                }`}
                              >
                                {user.email}
                              </div>
                            </div>
                            <button
                              onClick={() => removeUserFromTeam(user._id)}
                              className={`p-1 rounded-lg transition-colors ${
                                theme === "dark"
                                  ? "text-red-400 hover:bg-red-900/20"
                                  : "text-red-600 hover:bg-red-50"
                              }`}
                            >
                              <XCircle size={18} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowTeamForm(false)}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                      theme === "dark"
                        ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={createTeamAndInvite}
                    disabled={isCreatingTeam}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                      theme === "dark"
                        ? "bg-white text-black hover:bg-gray-100 disabled:bg-gray-700 disabled:text-gray-400"
                        : "bg-gray-900 text-white hover:bg-gray-800 disabled:bg-gray-400"
                    }`}
                  >
                    {isCreatingTeam ? (
                      "Creating..."
                    ) : (
                      <>
                        <Send className="w-4 h-4 inline mr-2" />
                        Create & Invite
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Members Modal */}
        {addMembersTeamId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setAddMembersTeamId(null)}
            ></div>

            <div
              className={`relative w-full max-w-md rounded-2xl border backdrop-blur-md p-6 ${
                theme === "dark"
                  ? "bg-gray-900/95 border-gray-800/50"
                  : "bg-white/95 border-gray-200/50"
              }`}
            >
              <h3
                className={`text-xl font-semibold mb-6 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Add Members to Team
              </h3>

              <div className="space-y-4">
                {/* Search */}
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Search and Invite Team Members
                  </label>

                  <div className="relative mb-4">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        searchUsers(e.target.value);
                      }}
                      placeholder="Search by name or email..."
                      className={`w-full px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 ${
                        theme === "dark"
                          ? "bg-gray-800/60 text-white placeholder-gray-500 focus:ring-gray-600"
                          : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20"
                      }`}
                    />

                    {searchResults.length > 0 && (
                      <div
                        className={`absolute top-full left-0 right-0 mt-1 rounded-xl border z-10 max-h-48 overflow-y-auto ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-700"
                            : "bg-white border-gray-200"
                        }`}
                      >
                        {searchResults.map((user) => (
                          <button
                            key={user._id}
                            onClick={() => addUserToTeam(user)}
                            className={`w-full px-4 py-3 text-left hover:bg-opacity-80 transition-colors border-b last:border-b-0 ${
                              theme === "dark"
                                ? "hover:bg-gray-700 border-gray-700 text-white"
                                : "hover:bg-gray-50 border-gray-100 text-gray-900"
                            }`}
                          >
                            <div className="font-medium">{user.name}</div>
                            <div
                              className={`text-sm ${
                                theme === "dark"
                                  ? "text-gray-400"
                                  : "text-gray-600"
                              }`}
                            >
                              {user.email} • {user.dept} • {user.year}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {isSearching && (
                      <div
                        className={`absolute top-full left-0 right-0 mt-1 p-4 rounded-xl border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-700"
                            : "bg-white border-gray-200"
                        }`}
                      >
                        <div className="text-center">
                          <div
                            className={`w-6 h-6 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-2 ${
                              theme === "dark"
                                ? "border-gray-600"
                                : "border-gray-300"
                            }`}
                          ></div>
                          <p
                            className={`text-sm ${
                              theme === "dark"
                                ? "text-gray-400"
                                : "text-gray-600"
                            }`}
                          >
                            Searching...
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Selected Users */}
                {selectedUsers.length > 0 && (
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      Selected Members ({selectedUsers.length})
                    </label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {selectedUsers.map((user) => (
                        <div
                          key={user._id}
                          className={`flex items-center justify-between p-3 rounded-lg ${
                            theme === "dark"
                              ? "bg-gray-800/60"
                              : "bg-gray-100/80"
                          }`}
                        >
                          <div>
                            <div
                              className={`font-medium ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}
                            >
                              {user.name}
                            </div>
                            <div
                              className={`text-sm ${
                                theme === "dark"
                                  ? "text-gray-400"
                                  : "text-gray-600"
                              }`}
                            >
                              {user.email}
                            </div>
                          </div>
                          <button
                            onClick={() => removeUserFromTeam(user._id)}
                            className={`text-red-500 hover:text-red-600 transition-colors`}
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setAddMembersTeamId(null);
                      setSelectedUsers([]);
                      setSearchQuery("");
                      setSearchResults([]);
                    }}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                      theme === "dark"
                        ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addMembersToTeam}
                    disabled={selectedUsers.length === 0 || isCreatingTeam}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      theme === "dark"
                        ? "bg-white text-black hover:bg-gray-100"
                        : "bg-gray-900 text-white hover:bg-gray-800"
                    }`}
                  >
                    {isCreatingTeam ? (
                      <div className="flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin mr-2"></div>
                        Inviting...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <Send className="w-4 h-4 mr-2" />
                        Send Invites ({selectedUsers.length})
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Registration Confirmation Modal */}
        {showRegistrationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => {
                setShowRegistrationModal(false);
                setActionType("");
                setTeamToDelete(null);
              }}
            ></div>

            <div
              className={`relative w-full max-w-md rounded-2xl border backdrop-blur-md p-6 ${
                theme === "dark"
                  ? "bg-gray-900/95 border-gray-800/50"
                  : "bg-white/95 border-gray-200/50"
              }`}
            >
              <div className="text-center">
                <div
                  className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    theme === "dark" ? "bg-blue-900/20" : "bg-blue-50"
                  }`}
                >
                  <CheckCircle
                    className={`w-8 h-8 ${
                      theme === "dark" ? "text-blue-400" : "text-blue-500"
                    }`}
                  />
                </div>

                <h3
                  className={`text-xl font-semibold mb-2 ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  Confirm{" "}
                  {actionType === "register"
                    ? "Team Registration"
                    : "Registration"}
                </h3>

                <p
                  className={`mb-6 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  To confirm your{" "}
                  {actionType === "register"
                    ? "team registration"
                    : "registration"}
                  , please type the exact event name below:
                </p>

                <div className="text-left mb-4">
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Event Name: <span className="font-semibold">{event?.title}</span>
                  </label>
                  <input
                    type="text"
                    value={confirmEventName}
                    onChange={(e) => {
                      setConfirmEventName(e.target.value);
                      setRegistrationModalError("");
                    }}
                    placeholder="Type the event name here..."
                    className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                      theme === "dark"
                        ? "bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-blue-400"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  />
                  {registrationModalError && (
                    <p className="mt-2 text-sm text-red-500">
                      {registrationModalError}
                    </p>
                  )}
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowRegistrationModal(false);
                      setActionType("");
                      setTeamToDelete(null);
                    }}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                      theme === "dark"
                        ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (actionType === "register") {
                        confirmTeamRegistration(teamToDelete);
                      } else {
                        confirmRegistration();
                      }
                    }}
                    disabled={!confirmEventName.trim() || isRegistering}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                      !confirmEventName.trim() || isRegistering
                        ? theme === "dark"
                          ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : theme === "dark"
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {isRegistering
                      ? "Registering..."
                      : `Confirm ${
                          actionType === "register"
                            ? "Team Registration"
                            : "Registration"
                        }`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal for Team Deletion / Leave */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={cancelDeleteTeam}
            ></div>

            <div
              className={`relative w-full max-w-md rounded-2xl border backdrop-blur-md p-6 ${
                theme === "dark"
                  ? "bg-gray-900/95 border-gray-800/50"
                  : "bg-white/95 border-gray-200/50"
              }`}
            >
              <div className="text-center">
                <div
                  className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    theme === "dark" ? "bg-red-900/20" : "bg-red-50"
                  }`}
                >
                  <XCircle
                    className={`w-8 h-8 ${
                      theme === "dark" ? "text-red-400" : "text-red-500"
                    }`}
                  />
                </div>

                <h3
                  className={`text-xl font-semibold mb-2 ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  {actionType === "delete" ? "Discard Team?" : "Leave Team?"}
                </h3>

                <p
                  className={`text-sm mb-6 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  {actionType === "delete"
                    ? "Are you sure you want to discard this team? This action cannot be undone and all team members will be removed."
                    : "Are you sure you want to leave this team? You will be removed from the team and won't be able to participate with them."}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={cancelDeleteTeam}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                      theme === "dark"
                        ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDeleteTeam}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                      actionType === "delete"
                        ? theme === "dark"
                          ? "bg-red-900/20 text-red-400 hover:bg-red-900/30"
                          : "bg-red-50 text-red-600 hover:bg-red-100"
                        : theme === "dark"
                        ? "bg-orange-900/20 text-orange-400 hover:bg-orange-900/30"
                        : "bg-orange-50 text-orange-600 hover:bg-orange-100"
                    }`}
                  >
                    <XCircle className="w-4 h-4 inline mr-2" />
                    {actionType === "delete" ? "Discard Team" : "Leave Team"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

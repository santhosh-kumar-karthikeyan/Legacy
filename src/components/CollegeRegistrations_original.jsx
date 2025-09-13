import React, { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { apiService } from "../services/api";
import EventRegistrationModal from "./EventRegistrationModal";
import EditParticipantModal from "./EditParticipantModal";
import {
  ArrowLeft,
  Search,
  Filter,
  Users,
  Building,
  Calendar,
  GraduationCap,
  User,
  Trophy,
  Target,
  Plus,
  Edit,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CollegeRegistrations() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [soloRegistrations, setSoloRegistrations] = useState([]);
  const [teamRegistrations, setTeamRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedCoordinator, setSelectedCoordinator] = useState(""); // New filter for coordinators
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("solo"); // "solo" or "team"
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [editRegistrationType, setEditRegistrationType] = useState("solo");

  // New state for coordinator data
  const [coordinators, setCoordinators] = useState([]);
  const [userRole, setUserRole] = useState("user");
  const [currentUserId, setCurrentUserId] = useState("");

  // Statistics
  const [stats, setStats] = useState({
    total: 0,
    soloCount: 0,
    teamCount: 0,
    totalTeams: 0,
    byGender: { Male: 0, Female: 0, Other: 0 },
    byLevel: { UG: 0, PG: 0, PhD: 0 },
    byEvent: {},
    byEventType: { solo: 0, group: 0 },
  });

  // Fetch events for filter dropdown
  const fetchEvents = async () => {
    try {
      const response = await apiService.get("/api/v1/events");
      if (response.success) {
        setEvents(response.events);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  // Fetch registrations for the user's college
  const fetchRegistrations = async () => {
    try {
      setLoading(true);

      const response = await apiService.get("/api/v1/registration/college");

      if (response.success) {
        setSoloRegistrations(response.data.soloRegistrations || []);
        setTeamRegistrations(response.data.teamRegistrations || []);
        setStats(response.stats || stats);

        // Set coordinator-specific data
        setUserRole(response.userRole || "user");
        setCurrentUserId(response.currentUserId || "");
        setCoordinators(response.coordinators || []);
      } else {
        console.error("Failed to fetch registrations:", response.message);
        showToast(response.message || "Failed to fetch registrations", "error");
      }
    } catch (error) {
      console.error("Error fetching registrations:", error);
      showToast("Error fetching registrations", "error");
    } finally {
      setLoading(false);
    }
  };

  // Filter solo registrations
  const filteredSoloRegistrations = soloRegistrations.filter((reg) => {
    const matchesSearch =
      reg.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesEvent = !selectedEvent || reg.eventName === selectedEvent;
    const matchesGender = !selectedGender || reg.gender === selectedGender;
    const matchesLevel = !selectedLevel || reg.level === selectedLevel;
    const matchesCoordinator =
      !selectedCoordinator || reg.registrantId === selectedCoordinator;

    return (
      matchesSearch &&
      matchesEvent &&
      matchesGender &&
      matchesLevel &&
      matchesCoordinator
    );
  });

  // Separate solo registrations into own and others
  const ownSoloRegistrations = filteredSoloRegistrations.filter(
    (reg) => reg.registrantId === currentUserId
  );
  const otherSoloRegistrations = filteredSoloRegistrations.filter(
    (reg) => reg.registrantId !== currentUserId
  );

  // Filter team registrations
  const filteredTeamRegistrations = teamRegistrations.filter((team) => {
    // Check if any member matches the filters
    const hasMatchingMember = team.members.some((member) => {
      const matchesSearch =
        member.participantName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        team.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.teamName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.department.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesGender = !selectedGender || member.gender === selectedGender;
      const matchesLevel = !selectedLevel || member.level === selectedLevel;

      return matchesSearch && matchesGender && matchesLevel;
    });

    const matchesEvent = !selectedEvent || team.eventName === selectedEvent;
    const matchesCoordinator =
      !selectedCoordinator || team.registrantId === selectedCoordinator;

    return hasMatchingMember && matchesEvent && matchesCoordinator;
  });

  // Split team registrations into own and others
  const ownTeamRegistrations = filteredTeamRegistrations.filter(
    (team) => team.registrantId === currentUserId
  );

  const otherTeamRegistrations = filteredTeamRegistrations.filter(
    (team) => team.registrantId !== currentUserId
  );

  useEffect(() => {
    fetchEvents();
    fetchRegistrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle successful registration
  const handleRegistrationSuccess = () => {
    setShowRegistrationModal(false);
    fetchRegistrations(); // Refresh the data
    showToast("Registration successful!", "success");
  };

  // Handle edit participant
  const handleEditParticipant = (participant, type) => {
    setSelectedParticipant(participant);
    setEditRegistrationType(type);
    setShowEditModal(true);
  };

  // Handle successful edit
  const handleEditSuccess = () => {
    setShowEditModal(false);
    setSelectedParticipant(null);
    fetchRegistrations(); // Refresh the data
    showToast("Participant details updated successfully!", "success");
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen transition-all duration-300 ${
          theme === "dark" ? "bg-black" : "bg-gray-50"
        }`}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-all duration-300 ${
        theme === "dark"
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-900"
          : "bg-gradient-to-br from-gray-50 via-white to-gray-100"
      }`}>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Modern Header */}
        <div
          className={`rounded-2xl p-6 mb-8 backdrop-blur-sm border ${
            theme === "dark"
              ? "bg-gray-900/80 border-gray-800/50 shadow-2xl shadow-black/20"
              : "bg-white/80 border-gray-200/50 shadow-2xl shadow-gray-900/10"
          }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <button
                onClick={() => navigate("/")}
                className={`p-3 rounded-xl transition-all duration-200 ${
                  theme === "dark"
                    ? "hover:bg-gray-800/80 text-gray-300 hover:text-white hover:scale-105"
                    : "hover:bg-gray-100/80 text-gray-600 hover:text-gray-900 hover:scale-105"
                }`}>
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1
                  className={`text-4xl font-bold bg-gradient-to-r ${
                    theme === "dark"
                      ? "from-white via-gray-200 to-gray-300 text-transparent bg-clip-text"
                      : "from-gray-900 via-gray-700 to-gray-900 text-transparent bg-clip-text"
                  }`}>
                  College Registrations
                  {userRole === "admin" && (
                    <span className="text-2xl font-normal ml-3">
                      - Coordinator View
                    </span>
                  )}
                </h1>
                <div className="flex items-center gap-2 mt-2">
                  <Building
                    className={`w-4 h-4 ${
                      theme === "dark" ? "text-blue-400" : "text-blue-600"
                    }`}
                  />
                  <p
                    className={`text-lg font-medium ${
                      theme === "dark" ? "text-blue-300" : "text-blue-700"
                    }`}>
                    {user.college}
                  </p>
                  {userRole === "admin" && (
                    <span
                      className={`ml-3 px-3 py-1 rounded-full text-xs font-medium ${
                        theme === "dark"
                          ? "bg-green-900/30 text-green-300"
                          : "bg-green-100 text-green-700"
                      }`}>
                      All Coordinators ({coordinators.length})
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Add Participant Button */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowRegistrationModal(true)}
                className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 hover:scale-105 ${
                  theme === "dark"
                    ? "bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-500 hover:to-green-500 text-white border-blue-500/50 shadow-lg shadow-blue-900/20"
                    : "bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-500 hover:to-green-500 text-white border-blue-200 shadow-lg shadow-blue-500/10"
                }`}>
                <Plus className="w-4 h-4 mr-2" />
                Add Participant
              </button>
            </div>
          </div>
        </div>

        {/* Coordinator Info Banner - Only show for admins */}
        {userRole === "admin" && (
          <div
            className={`rounded-xl p-4 mb-6 border-l-4 ${
              theme === "dark"
                ? "bg-blue-900/20 border-blue-400 border-l-blue-400"
                : "bg-blue-50 border-blue-200 border-l-blue-500"
            }`}>
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-lg ${
                  theme === "dark" ? "bg-blue-800/40" : "bg-blue-100"
                }`}>
                <Users
                  className={`w-5 h-5 ${
                    theme === "dark" ? "text-blue-300" : "text-blue-600"
                  }`}
                />
              </div>
              <div>
                <h3
                  className={`font-semibold text-sm ${
                    theme === "dark" ? "text-blue-200" : "text-blue-800"
                  }`}>
                  Coordinator View Active
                </h3>
                <p
                  className={`text-sm mt-1 ${
                    theme === "dark" ? "text-blue-300" : "text-blue-700"
                  }`}>
                  You're viewing registrations from all coordinators at{" "}
                  {user.college}. Use the "Coordinator" filter to see specific
                  registrations or filter by "My Registrations" to see only
                  yours.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Visual Statistics Dashboard */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          style={{ minHeight: "200px" }}>
          {/* Total Participants with Visual Breakdown */}
          <div
            className={`p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 hover:scale-105 flex flex-col ${
              theme === "dark"
                ? "bg-gradient-to-br from-blue-900/30 to-blue-800/20 border-blue-800/30 hover:border-blue-700/50 shadow-lg shadow-blue-900/20"
                : "bg-gradient-to-br from-blue-50/80 to-blue-100/60 border-blue-200/50 hover:border-blue-300/50 shadow-lg shadow-blue-500/10"
            }`}>
            <div className="space-y-4">
              {/* Header with Icon */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      theme === "dark" ? "bg-blue-800/40" : "bg-blue-100"
                    }`}>
                    <Users
                      className={`w-5 h-5 ${
                        theme === "dark" ? "text-blue-300" : "text-blue-600"
                      }`}
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-medium uppercase tracking-wide ${
                        theme === "dark" ? "text-blue-300" : "text-blue-600"
                      }`}>
                      Total Participants
                    </p>
                    <p
                      className={`text-2xl font-bold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {stats.total}
                    </p>
                  </div>
                </div>
              </div>

              {/* Visual Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      Solo Players
                    </span>
                  </div>
                  <span
                    className={`font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {stats.soloCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      Team Players
                    </span>
                  </div>
                  <span
                    className={`font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {stats.teamCount}
                  </span>
                </div>

                {/* Progress Bar */}
                <div
                  className={`w-full h-2 rounded-full overflow-hidden ${
                    theme === "dark" ? "bg-gray-800" : "bg-gray-200"
                  }`}>
                  <div className="h-full flex">
                    <div
                      className="bg-blue-500 transition-all duration-500"
                      style={{
                        width: `${(stats.soloCount / stats.total) * 100}%`,
                      }}></div>
                    <div
                      className="bg-green-500 transition-all duration-500"
                      style={{
                        width: `${(stats.teamCount / stats.total) * 100}%`,
                      }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Teams Overview with Event Distribution */}
          <div
            className={`p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 hover:scale-105 flex flex-col ${
              theme === "dark"
                ? "bg-gradient-to-br from-green-900/30 to-green-800/20 border-green-800/30 hover:border-green-700/50 shadow-lg shadow-green-900/20"
                : "bg-gradient-to-br from-green-50/80 to-green-100/60 border-green-200/50 hover:border-green-300/50 shadow-lg shadow-green-500/10"
            }`}>
            <div className="space-y-4 h-full flex flex-col">
              {/* Header with Icon */}
              <div className="flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      theme === "dark" ? "bg-green-800/40" : "bg-green-100"
                    }`}>
                    <Trophy
                      className={`w-5 h-5 ${
                        theme === "dark" ? "text-green-300" : "text-green-600"
                      }`}
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-medium uppercase tracking-wide ${
                        theme === "dark" ? "text-green-300" : "text-green-600"
                      }`}>
                      Active Teams
                    </p>
                    <p
                      className={`text-2xl font-bold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {stats.totalTeams}
                    </p>
                  </div>
                </div>
              </div>

              {/* Team Distribution */}
              <div className="space-y-2 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-sm ${
                      theme === "dark" ? "text-gray-300" : "text-gray-600"
                    }`}>
                    Events Covered
                  </span>
                  <span
                    className={`font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {Object.keys(stats.byEvent).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className={`text-sm ${
                      theme === "dark" ? "text-gray-300" : "text-gray-600"
                    }`}>
                    Avg Team Size
                  </span>
                  <span
                    className={`font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {stats.totalTeams > 0
                      ? Math.round((stats.teamCount / stats.totalTeams) * 10) /
                        10
                      : 0}
                  </span>
                </div>
              </div>

              {/* Visual indicator with fixed height */}
              <div className="flex-1 min-h-0 flex items-end">
                <div className="w-full">
                  <div className="flex gap-1 flex-wrap max-h-8 overflow-hidden">
                    {Array.from({ length: Math.min(stats.totalTeams, 20) }).map(
                      (_, i) => (
                        <div
                          key={i}
                          className={`w-2 h-6 rounded-full ${
                            theme === "dark"
                              ? "bg-green-600/60"
                              : "bg-green-400/60"
                          }`}></div>
                      )
                    )}
                  </div>
                  {stats.totalTeams > 20 && (
                    <div
                      className={`text-xs mt-1 text-center ${
                        theme === "dark" ? "text-green-400" : "text-green-600"
                      }`}>
                      +{stats.totalTeams - 20} more teams
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Events Participation with Visual Representation */}
          <div
            className={`p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 hover:scale-105 flex flex-col ${
              theme === "dark"
                ? "bg-gradient-to-br from-purple-900/30 to-purple-800/20 border-purple-800/30 hover:border-purple-700/50 shadow-lg shadow-purple-900/20"
                : "bg-gradient-to-br from-purple-50/80 to-purple-100/60 border-purple-200/50 hover:border-purple-300/50 shadow-lg shadow-purple-500/10"
            }`}>
            <div className="space-y-4 h-full flex flex-col">
              {/* Header with Icon */}
              <div className="flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      theme === "dark" ? "bg-purple-800/40" : "bg-purple-100"
                    }`}>
                    <Target
                      className={`w-5 h-5 ${
                        theme === "dark" ? "text-purple-300" : "text-purple-600"
                      }`}
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-medium uppercase tracking-wide ${
                        theme === "dark" ? "text-purple-300" : "text-purple-600"
                      }`}>
                      Events Active
                    </p>
                    <p
                      className={`text-2xl font-bold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {Object.keys(stats.byEvent).length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Top Events with Scroll */}
              <div className="flex-1 min-h-0">
                <div
                  className={`max-h-24 overflow-y-auto space-y-2 pr-2 ${
                    theme === "dark"
                      ? "scrollbar-thin scrollbar-thumb-purple-600/60 scrollbar-track-transparent"
                      : "scrollbar-thin scrollbar-thumb-purple-400/60 scrollbar-track-transparent"
                  }`}
                  style={{
                    scrollbarWidth: "thin",
                    scrollbarColor:
                      theme === "dark"
                        ? "#8b5cf6 transparent"
                        : "#a855f7 transparent",
                  }}>
                  {Object.entries(stats.byEvent)
                    .sort(([, a], [, b]) => b - a)
                    .map(([event, count], index) => (
                      <div
                        key={event}
                        className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div
                            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                              index === 0
                                ? "bg-yellow-500"
                                : index === 1
                                ? "bg-gray-400"
                                : index === 2
                                ? "bg-orange-500"
                                : "bg-purple-400"
                            }`}></div>
                          <span
                            className={`text-xs truncate ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-600"
                            }`}
                            title={event}>
                            {event.length > 15
                              ? event.substring(0, 15) + "..."
                              : event}
                          </span>
                        </div>
                        <span
                          className={`text-sm font-semibold ml-2 flex-shrink-0 ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}>
                          {count}
                        </span>
                      </div>
                    ))}
                </div>

                {Object.keys(stats.byEvent).length === 0 && (
                  <div
                    className={`text-center text-xs py-4 ${
                      theme === "dark" ? "text-purple-400" : "text-purple-600"
                    }`}>
                    No events yet
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Demographics with Visual Charts */}
          <div
            className={`p-6 rounded-2xl backdrop-blur-sm border transition-all duration-300 hover:scale-105 flex flex-col ${
              theme === "dark"
                ? "bg-gradient-to-br from-orange-900/30 to-orange-800/20 border-orange-800/30 hover:border-orange-700/50 shadow-lg shadow-orange-900/20"
                : "bg-gradient-to-br from-orange-50/80 to-orange-100/60 border-orange-200/50 hover:border-orange-300/50 shadow-lg shadow-orange-500/10"
            }`}>
            <div className="space-y-4">
              {/* Header with Icon */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      theme === "dark" ? "bg-orange-800/40" : "bg-orange-100"
                    }`}>
                    <GraduationCap
                      className={`w-5 h-5 ${
                        theme === "dark" ? "text-orange-300" : "text-orange-600"
                      }`}
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-medium uppercase tracking-wide ${
                        theme === "dark" ? "text-orange-300" : "text-orange-600"
                      }`}>
                      Demographics
                    </p>
                    <p
                      className={`text-2xl font-bold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {stats.byGender.Male + stats.byGender.Female}
                    </p>
                  </div>
                </div>
              </div>

              {/* Gender Distribution */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      Male
                    </span>
                  </div>
                  <span
                    className={`font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {stats.byGender.Male}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-pink-500"></div>
                    <span
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      Female
                    </span>
                  </div>
                  <span
                    className={`font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {stats.byGender.Female}
                  </span>
                </div>

                {/* Level Distribution */}
                <div className="pt-2 border-t border-opacity-20 border-gray-400">
                  <div className="flex justify-between text-xs">
                    <span
                      className={`px-2 py-1 rounded ${
                        theme === "dark"
                          ? "bg-orange-900/40 text-orange-300"
                          : "bg-orange-100 text-orange-700"
                      }`}>
                      UG: {stats.byLevel.UG}
                    </span>
                    <span
                      className={`px-2 py-1 rounded ${
                        theme === "dark"
                          ? "bg-orange-900/40 text-orange-300"
                          : "bg-orange-100 text-orange-700"
                      }`}>
                      PG: {stats.byLevel.PG}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <span
              className={`text-sm font-medium ${
                theme === "dark" ? "text-gray-300" : "text-gray-700"
              }`}>
              Registration Type:
            </span>
            <div
              className={`flex rounded-lg p-1 ${
                theme === "dark"
                  ? "bg-gray-800 border border-gray-700"
                  : "bg-gray-100 border border-gray-200"
              }`}>
              <button
                onClick={() => setActiveTab("solo")}
                className={`px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 flex items-center gap-2 ${
                  activeTab === "solo"
                    ? theme === "dark"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-blue-600 text-white shadow-lg"
                    : theme === "dark"
                    ? "text-gray-300 hover:text-white hover:bg-gray-700"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
                }`}>
                <User className="w-4 h-4" />
                Solo Registrations ({stats.soloCount})
              </button>
              <button
                onClick={() => setActiveTab("team")}
                className={`px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 flex items-center gap-2 ${
                  activeTab === "team"
                    ? theme === "dark"
                      ? "bg-green-600 text-white shadow-lg"
                      : "bg-green-600 text-white shadow-lg"
                    : theme === "dark"
                    ? "text-gray-300 hover:text-white hover:bg-gray-700"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
                }`}>
                <Users className="w-4 h-4" />
                Group Registrations ({stats.totalTeams} teams)
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div
            className={`text-sm ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
            Showing{" "}
            {activeTab === "solo"
              ? `${filteredSoloRegistrations.length} solo participants`
              : `${
                  filteredTeamRegistrations.length
                } teams with ${filteredTeamRegistrations.reduce(
                  (total, team) => total + team.members.length,
                  0
                )} members`}
          </div>
        </div>

        {/* Filters */}
        <div
          className={`rounded-xl p-6 mb-8 ${
            theme === "dark"
              ? "bg-gray-900/50 border-gray-800"
              : "bg-white border-gray-200"
          } border`}>
          <div
            className={`grid gap-4 ${
              userRole === "admin"
                ? "grid-cols-1 md:grid-cols-5"
                : "grid-cols-1 md:grid-cols-4"
            }`}>
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search participants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                  theme === "dark"
                    ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600"
                    : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20"
                }`}
              />
            </div>

            {/* Event Filter */}
            <select
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                theme === "dark"
                  ? "bg-gray-800/50 text-white focus:ring-gray-600"
                  : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
              }`}>
              <option value="">All Events</option>
              {events.map((event) => (
                <option key={event._id} value={event.eventname}>
                  {event.eventname}
                </option>
              ))}
            </select>

            {/* Gender Filter */}
            <select
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                theme === "dark"
                  ? "bg-gray-800/50 text-white focus:ring-gray-600"
                  : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
              }`}>
              <option value="">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            {/* Level Filter */}
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                theme === "dark"
                  ? "bg-gray-800/50 text-white focus:ring-gray-600"
                  : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
              }`}>
              <option value="">All Levels</option>
              <option value="UG">UG</option>
              <option value="PG">PG</option>
              <option value="PhD">PhD</option>
            </select>

            {/* Coordinator Filter - Only show for admins */}
            {userRole === "admin" && (
              <select
                value={selectedCoordinator}
                onChange={(e) => setSelectedCoordinator(e.target.value)}
                className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                  theme === "dark"
                    ? "bg-gray-800/50 text-white focus:ring-gray-600"
                    : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
                }`}>
                <option value="">All Coordinators</option>
                <option value={currentUserId}>My Registrations</option>
                {coordinators
                  .filter((coord) => coord._id !== currentUserId)
                  .map((coordinator) => (
                    <option key={coordinator._id} value={coordinator._id}>
                      {coordinator.name} ({coordinator.club})
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>

        {/* Registrations Table */}
        <div
          className={`rounded-xl overflow-hidden ${
            theme === "dark"
              ? "bg-gray-900/50 border-gray-800"
              : "bg-white border-gray-200"
          } border`}>
          {activeTab === "solo" ? (
            // Solo Registrations Tables
            <>
              {/* Your Solo Registrations */}
              {ownSoloRegistrations.length > 0 && (
                <div className="mb-6">
                  <h3
                    className={`text-lg font-semibold mb-4 ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    Your Solo Registrations ({ownSoloRegistrations.length})
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr
                          className={
                            theme === "dark" ? "bg-gray-800/50" : "bg-gray-50"
                          }>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            #
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Participant
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Event
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Department
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Year & Level
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Gender
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {ownSoloRegistrations.map((registration, index) => (
                          <tr
                            key={registration._id}
                            className={`border-t transition-colors hover:bg-opacity-50 ${
                              theme === "dark"
                                ? "border-gray-800 hover:bg-gray-800/30"
                                : "border-gray-200 hover:bg-gray-50/80"
                            }`}>
                            {/* Serial Number Column */}
                            <td
                              className={`px-4 py-4 text-center ${
                                theme === "dark"
                                  ? "text-gray-400"
                                  : "text-gray-500"
                              }`}>
                              <div
                                className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                                  theme === "dark"
                                    ? "bg-gray-800/60 text-gray-300"
                                    : "bg-gray-100/80 text-gray-600"
                                }`}>
                                {index + 1}
                              </div>
                            </td>
                            {/* Participant Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-2 h-2 rounded-full ${
                                      theme === "dark"
                                        ? "bg-green-400"
                                        : "bg-green-500"
                                    }`}></div>
                                  <p className="font-medium">
                                    {registration.participantName}
                                  </p>
                                </div>
                                {registration.participantEmail && (
                                  <p
                                    className={`text-sm ml-4 ${
                                      theme === "dark"
                                        ? "text-gray-400"
                                        : "text-gray-600"
                                    }`}>
                                    {registration.participantEmail}
                                  </p>
                                )}
                              </div>
                            </td>

                            {/* Event Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <Target className="w-3 h-3 text-gray-400" />
                                  <p className="font-medium">
                                    {registration.eventName}
                                  </p>
                                </div>
                                <span
                                  className={`inline-block px-2 py-1 rounded-full text-xs ${
                                    theme === "dark"
                                      ? "bg-blue-900/30 text-blue-300 border border-blue-800/50"
                                      : "bg-blue-100 text-blue-700 border border-blue-200"
                                  }`}>
                                  Solo Event
                                </span>
                              </div>
                            </td>

                            {/* Department Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div>
                                <p className="font-medium">
                                  {registration.department}
                                </p>
                                <p
                                  className={`text-sm ${
                                    theme === "dark"
                                      ? "text-gray-400"
                                      : "text-gray-600"
                                  }`}>
                                  {registration.degree}
                                </p>
                              </div>
                            </td>

                            {/* Year & Level Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="text-center">
                                <div
                                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                                    registration.level === "UG"
                                      ? theme === "dark"
                                        ? "bg-blue-900/30 text-blue-300"
                                        : "bg-blue-100 text-blue-700"
                                      : registration.level === "PG"
                                      ? theme === "dark"
                                        ? "bg-purple-900/30 text-purple-300"
                                        : "bg-purple-100 text-purple-700"
                                      : theme === "dark"
                                      ? "bg-orange-900/30 text-orange-300"
                                      : "bg-orange-100 text-orange-700"
                                  }`}>
                                  {registration.year}
                                  {registration.year === "1"
                                    ? "st"
                                    : registration.year === "2"
                                    ? "nd"
                                    : registration.year === "3"
                                    ? "rd"
                                    : "th"}{" "}
                                  {registration.level}
                                </div>
                              </div>
                            </td>

                            {/* Gender Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="text-center">
                                <span
                                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                                    registration.gender === "Male"
                                      ? theme === "dark"
                                        ? "bg-blue-900/30 text-blue-300"
                                        : "bg-blue-100 text-blue-700"
                                      : registration.gender === "Female"
                                      ? theme === "dark"
                                        ? "bg-pink-900/30 text-pink-300"
                                        : "bg-pink-100 text-pink-700"
                                      : theme === "dark"
                                      ? "bg-gray-800 text-gray-300"
                                      : "bg-gray-100 text-gray-700"
                                  }`}>
                                  {registration.gender}
                                </span>
                              </div>
                            </td>

                            {/* Actions Column */}
                            <td className={`px-4 py-4 text-center`}>
                              <button
                                onClick={() =>
                                  handleEditParticipant(registration, "solo")
                                }
                                className={`p-2 rounded-lg transition-colors ${
                                  theme === "dark"
                                    ? "bg-blue-900/30 text-blue-400 hover:bg-blue-900/50"
                                    : "bg-blue-100 text-blue-600 hover:bg-blue-200"
                                }`}
                                title="Edit participant details">
                                <Edit className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Other Coordinators' Solo Registrations */}
              {otherSoloRegistrations.length > 0 && (
                <div>
                  <h3
                    className={`text-lg font-semibold mb-4 ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    Other Coordinators' Solo Registrations (
                    {otherSoloRegistrations.length})
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr
                          className={
                            theme === "dark" ? "bg-gray-800/50" : "bg-gray-50"
                          }>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            #
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Participant
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Event
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Department
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Year & Level
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Gender
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Coordinator
                          </th>
                          <th
                            className={`px-4 py-4 text-left text-sm font-semibold ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-700"
                            }`}>
                            Registration Date
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {otherSoloRegistrations.map((registration, index) => (
                          <tr
                            key={registration._id}
                            className={`border-t transition-colors hover:bg-opacity-50 ${
                              theme === "dark"
                                ? "border-gray-800 hover:bg-gray-800/30"
                                : "border-gray-200 hover:bg-gray-50/80"
                            }`}>
                            {/* Serial Number Column */}
                            <td
                              className={`px-4 py-4 text-center ${
                                theme === "dark"
                                  ? "text-gray-400"
                                  : "text-gray-500"
                              }`}>
                              <div
                                className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                                  theme === "dark"
                                    ? "bg-gray-800/60 text-gray-300"
                                    : "bg-gray-100/80 text-gray-600"
                                }`}>
                                {index + 1}
                              </div>
                            </td>
                            {/* Participant Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-2 h-2 rounded-full ${
                                      theme === "dark"
                                        ? "bg-blue-400"
                                        : "bg-blue-500"
                                    }`}></div>
                                  <p className="font-medium">
                                    {registration.participantName}
                                  </p>
                                </div>
                                {registration.participantEmail && (
                                  <p
                                    className={`text-sm ml-4 ${
                                      theme === "dark"
                                        ? "text-gray-400"
                                        : "text-gray-600"
                                    }`}>
                                    {registration.participantEmail}
                                  </p>
                                )}
                              </div>
                            </td>

                            {/* Event Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <Target className="w-3 h-3 text-gray-400" />
                                  <p className="font-medium">
                                    {registration.eventName}
                                  </p>
                                </div>
                                <span
                                  className={`inline-block px-2 py-1 rounded-full text-xs ${
                                    theme === "dark"
                                      ? "bg-blue-900/30 text-blue-300 border border-blue-800/50"
                                      : "bg-blue-100 text-blue-700 border border-blue-200"
                                  }`}>
                                  Solo Event
                                </span>
                              </div>
                            </td>

                            {/* Department Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div>
                                <p className="font-medium">
                                  {registration.department}
                                </p>
                                <p
                                  className={`text-sm ${
                                    theme === "dark"
                                      ? "text-gray-400"
                                      : "text-gray-600"
                                  }`}>
                                  {registration.degree}
                                </p>
                              </div>
                            </td>

                            {/* Year & Level Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="text-center">
                                <div
                                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                                    registration.level === "UG"
                                      ? theme === "dark"
                                        ? "bg-blue-900/30 text-blue-300"
                                        : "bg-blue-100 text-blue-700"
                                      : registration.level === "PG"
                                      ? theme === "dark"
                                        ? "bg-purple-900/30 text-purple-300"
                                        : "bg-purple-100 text-purple-700"
                                      : theme === "dark"
                                      ? "bg-orange-900/30 text-orange-300"
                                      : "bg-orange-100 text-orange-700"
                                  }`}>
                                  {registration.year}
                                  {registration.year === "1"
                                    ? "st"
                                    : registration.year === "2"
                                    ? "nd"
                                    : registration.year === "3"
                                    ? "rd"
                                    : "th"}{" "}
                                  {registration.level}
                                </div>
                              </div>
                            </td>

                            {/* Gender Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="text-center">
                                <span
                                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                                    registration.gender === "Male"
                                      ? theme === "dark"
                                        ? "bg-blue-900/30 text-blue-300"
                                        : "bg-blue-100 text-blue-700"
                                      : registration.gender === "Female"
                                      ? theme === "dark"
                                        ? "bg-pink-900/30 text-pink-300"
                                        : "bg-pink-100 text-pink-700"
                                      : theme === "dark"
                                      ? "bg-gray-800 text-gray-300"
                                      : "bg-gray-100 text-gray-700"
                                  }`}>
                                  {registration.gender}
                                </span>
                              </div>
                            </td>

                            {/* Coordinator Column */}
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-2 h-2 rounded-full ${
                                    theme === "dark"
                                      ? "bg-blue-400"
                                      : "bg-blue-500"
                                  }`}></div>
                                <span
                                  className={`text-sm ${
                                    theme === "dark"
                                      ? "text-blue-300"
                                      : "text-blue-700"
                                  }`}>
                                  {registration.registrantName || 
                                   coordinators.find(
                                    (c) => c._id === registration.registrantId
                                  )?.name || "Unknown"}
                                </span>
                              </div>
                            </td>

                            {/* Registration Date Column */}
                            <td
                              className={`px-4 py-4 text-sm ${
                                theme === "dark"
                                  ? "text-gray-300"
                                  : "text-gray-600"
                              }`}>
                              {new Date(
                                registration.registrationDate
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* No Solo Registrations Message */}
              {ownSoloRegistrations.length === 0 &&
                otherSoloRegistrations.length === 0 && (
                  <div className="p-8 text-center">
                    <div
                      className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                        theme === "dark" ? "bg-gray-800" : "bg-gray-100"
                      }`}>
                      <User
                        className={`w-8 h-8 ${
                          theme === "dark" ? "text-blue-400" : "text-blue-500"
                        }`}
                      />
                    </div>
                    <h3
                      className={`text-xl font-semibold mb-2 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      No Solo Registrations Found
                    </h3>
                    <p
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-400" : "text-gray-600"
                      }`}>
                      {searchTerm ||
                      selectedEvent ||
                      selectedGender ||
                      selectedLevel
                        ? "Try adjusting your filters to see more solo registrations."
                        : "No solo participants have registered yet."}
                    </p>
                  </div>
                )}
            </>
          ) : // Team Registrations Table
          ownTeamRegistrations.length === 0 &&
            otherTeamRegistrations.length === 0 ? (
            <div className="p-8 text-center">
              <div
                className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                  theme === "dark" ? "bg-gray-800" : "bg-gray-100"
                }`}>
                <Users
                  className={`w-8 h-8 ${
                    theme === "dark" ? "text-green-400" : "text-green-500"
                  }`}
                />
              </div>
              <h3
                className={`text-xl font-semibold mb-2 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                No Team Registrations Found
              </h3>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                {searchTerm || selectedEvent || selectedGender || selectedLevel
                  ? "Try adjusting your filters to see more team registrations."
                  : "No teams have registered yet."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr
                    className={
                      theme === "dark" ? "bg-gray-800/50" : "bg-gray-50"
                    }>
                    <th
                      className={`px-4 py-4 text-left text-sm font-semibold ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      #
                    </th>
                    <th
                      className={`px-4 py-4 text-left text-sm font-semibold ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Team Name
                    </th>
                    <th
                      className={`px-4 py-4 text-left text-sm font-semibold ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Event
                    </th>
                    <th
                      className={`px-4 py-4 text-left text-sm font-semibold ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Participant
                    </th>
                    <th
                      className={`px-4 py-4 text-left text-sm font-semibold ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Department
                    </th>
                    <th
                      className={`px-4 py-4 text-left text-sm font-semibold ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Year & Level
                    </th>
                    <th
                      className={`px-4 py-4 text-left text-sm font-semibold ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Gender
                    </th>
                    {userRole === "admin" && (
                      <th
                        className={`px-4 py-4 text-left text-sm font-semibold ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Registered By
                      </th>
                    )}
                    <th
                      className={`px-4 py-4 text-left text-sm font-semibold ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Registration Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...ownTeamRegistrations, ...otherTeamRegistrations].map(
                    (team, teamIndex) =>
                      team.members.map((member, memberIndex) => (
                        <tr
                          key={`${team.teamName}-${team.eventName}-${member._id}`}
                          className={`border-t transition-all duration-200 hover:bg-opacity-80 ${
                            theme === "dark"
                              ? `border-gray-800 ${
                                  teamIndex % 2 === 0
                                    ? "bg-gradient-to-r from-blue-900/5 to-blue-800/3 hover:from-blue-900/15 hover:to-blue-800/10"
                                    : "bg-gradient-to-r from-green-900/5 to-green-800/3 hover:from-green-900/15 hover:to-green-800/10"
                                }`
                              : `border-gray-200 ${
                                  teamIndex % 2 === 0
                                    ? "bg-gradient-to-r from-blue-50/30 to-blue-100/20 hover:from-blue-50/60 hover:to-blue-100/40"
                                    : "bg-gradient-to-r from-green-50/30 to-green-100/20 hover:from-green-50/60 hover:to-green-100/40"
                                }`
                          }`}>
                          {/* Serial Number Column - spans across team members */}
                          {memberIndex === 0 ? (
                            <td
                              rowSpan={team.members.length}
                              className={`px-4 py-4 border-r align-top text-center ${
                                theme === "dark"
                                  ? "border-gray-700"
                                  : "border-gray-200"
                              }`}>
                              <div
                                className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-sm font-semibold ${
                                  teamIndex % 4 === 0
                                    ? theme === "dark"
                                      ? "bg-blue-900/40 text-blue-300 border border-blue-800/50"
                                      : "bg-blue-100/80 text-blue-700 border border-blue-200"
                                    : teamIndex % 4 === 1
                                    ? theme === "dark"
                                      ? "bg-green-900/40 text-green-300 border border-green-800/50"
                                      : "bg-green-100/80 text-green-700 border border-green-200"
                                    : teamIndex % 4 === 2
                                    ? theme === "dark"
                                      ? "bg-purple-900/40 text-purple-300 border border-purple-800/50"
                                      : "bg-purple-100/80 text-purple-700 border border-purple-200"
                                    : theme === "dark"
                                    ? "bg-orange-900/40 text-orange-300 border border-orange-800/50"
                                    : "bg-orange-100/80 text-orange-700 border border-orange-200"
                                }`}>
                                {teamIndex + 1}
                              </div>
                            </td>
                          ) : null}
                          {/* Team Name Column - spans across team members */}
                          {memberIndex === 0 ? (
                            <td
                              rowSpan={team.members.length}
                              className={`px-4 py-4 border-r align-top relative ${
                                theme === "dark"
                                  ? `border-gray-700 ${
                                      teamIndex % 2 === 0
                                        ? "bg-gradient-to-br from-blue-900/20 to-blue-800/10"
                                        : "bg-gradient-to-br from-green-900/20 to-green-800/10"
                                    }`
                                  : `border-gray-200 ${
                                      teamIndex % 2 === 0
                                        ? "bg-gradient-to-br from-blue-50/70 to-blue-100/50"
                                        : "bg-gradient-to-br from-green-50/70 to-green-100/50"
                                    }`
                              }`}>
                              {/* Team Color Strip */}
                              <div
                                className={`absolute left-0 top-0 bottom-0 w-1 ${
                                  teamIndex % 4 === 0
                                    ? "bg-gradient-to-b from-blue-500 to-blue-600"
                                    : teamIndex % 4 === 1
                                    ? "bg-gradient-to-b from-green-500 to-green-600"
                                    : teamIndex % 4 === 2
                                    ? "bg-gradient-to-b from-purple-500 to-purple-600"
                                    : "bg-gradient-to-b from-orange-500 to-orange-600"
                                }`}></div>

                              <div className="space-y-2 ml-2">
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-3 h-3 rounded-full shadow-sm ${
                                      teamIndex % 4 === 0
                                        ? "bg-blue-500"
                                        : teamIndex % 4 === 1
                                        ? "bg-green-500"
                                        : teamIndex % 4 === 2
                                        ? "bg-purple-500"
                                        : "bg-orange-500"
                                    }`}></div>
                                  <p
                                    className={`font-semibold text-base ${
                                      theme === "dark"
                                        ? teamIndex % 2 === 0
                                          ? "text-blue-300"
                                          : "text-green-300"
                                        : teamIndex % 2 === 0
                                        ? "text-blue-700"
                                        : "text-green-700"
                                    }`}>
                                    {team.teamName}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1 mt-1">
                                  <Users className="w-3 h-3 text-gray-400" />
                                  <span
                                    className={`text-xs px-2 py-1 rounded-full border ${
                                      theme === "dark"
                                        ? teamIndex % 2 === 0
                                          ? "bg-blue-900/40 text-blue-300 border-blue-800/50"
                                          : "bg-green-900/40 text-green-300 border-green-800/50"
                                        : teamIndex % 2 === 0
                                        ? "bg-blue-100/80 text-blue-700 border-blue-200"
                                        : "bg-green-100/80 text-green-700 border-green-200"
                                    }`}>
                                    {team.members.length} members
                                  </span>
                                </div>
                              </div>
                            </td>
                          ) : null}

                          {/* Event Name Column - spans across team members */}
                          {memberIndex === 0 ? (
                            <td
                              rowSpan={team.members.length}
                              className={`px-4 py-4 border-r align-top ${
                                theme === "dark"
                                  ? `border-gray-700 ${
                                      teamIndex % 2 === 0
                                        ? "bg-gradient-to-br from-green-900/15 to-green-800/8"
                                        : "bg-gradient-to-br from-blue-900/15 to-blue-800/8"
                                    }`
                                  : `border-gray-200 ${
                                      teamIndex % 2 === 0
                                        ? "bg-gradient-to-br from-green-50/60 to-green-100/40"
                                        : "bg-gradient-to-br from-blue-50/60 to-blue-100/40"
                                    }`
                              }`}>
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <Target
                                    className={`w-3 h-3 ${
                                      teamIndex % 4 === 0
                                        ? "text-blue-500"
                                        : teamIndex % 4 === 1
                                        ? "text-green-500"
                                        : teamIndex % 4 === 2
                                        ? "text-purple-500"
                                        : "text-orange-500"
                                    }`}
                                  />
                                  <p
                                    className={`font-medium text-base ${
                                      theme === "dark"
                                        ? teamIndex % 2 === 0
                                          ? "text-green-300"
                                          : "text-blue-300"
                                        : teamIndex % 2 === 0
                                        ? "text-green-700"
                                        : "text-blue-700"
                                    }`}>
                                    {team.eventName}
                                  </p>
                                </div>
                                <span
                                  className={`inline-block text-xs px-2 py-1 rounded-full border ${
                                    theme === "dark"
                                      ? teamIndex % 2 === 0
                                        ? "bg-green-900/40 text-green-300 border-green-800/50"
                                        : "bg-blue-900/40 text-blue-300 border-blue-800/50"
                                      : teamIndex % 2 === 0
                                      ? "bg-green-100/80 text-green-700 border-green-200"
                                      : "bg-blue-100/80 text-blue-700 border-blue-200"
                                  }`}>
                                  Team Event
                                </span>
                              </div>
                            </td>
                          ) : null}

                          {/* Participant Column */}
                          <td
                            className={`px-4 py-4 ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {memberIndex === 0 ? (
                                  <div
                                    className={`w-2 h-2 rounded-full ${
                                      teamIndex % 4 === 0
                                        ? "bg-blue-500 shadow-sm shadow-blue-500/50"
                                        : teamIndex % 4 === 1
                                        ? "bg-green-500 shadow-sm shadow-green-500/50"
                                        : teamIndex % 4 === 2
                                        ? "bg-purple-500 shadow-sm shadow-purple-500/50"
                                        : "bg-orange-500 shadow-sm shadow-orange-500/50"
                                    }`}
                                    title="Team Leader"></div>
                                ) : (
                                  <div
                                    className={`w-2 h-2 rounded-full ${
                                      teamIndex % 4 === 0
                                        ? "bg-blue-400/70"
                                        : teamIndex % 4 === 1
                                        ? "bg-green-400/70"
                                        : teamIndex % 4 === 2
                                        ? "bg-purple-400/70"
                                        : "bg-orange-400/70"
                                    }`}></div>
                                )}
                                <p className="font-medium">
                                  {member.participantName}
                                  {memberIndex === 0 && (
                                    <span
                                      className={`ml-2 text-xs px-2 py-1 rounded-full ${
                                        theme === "dark"
                                          ? "bg-yellow-900/40 text-yellow-300 border border-yellow-800/50"
                                          : "bg-yellow-100/80 text-yellow-700 border border-yellow-200"
                                      }`}>
                                      Leader
                                    </span>
                                  )}
                                </p>
                              </div>
                              {member.participantEmail && (
                                <p
                                  className={`text-sm ml-4 ${
                                    theme === "dark"
                                      ? "text-gray-400"
                                      : "text-gray-600"
                                  }`}>
                                  {member.participantEmail}
                                </p>
                              )}
                              {/* Member position indicator */}
                              <div className="ml-4">
                                <span
                                  className={`text-xs px-2 py-0.5 rounded ${
                                    theme === "dark"
                                      ? "bg-gray-800/60 text-gray-400"
                                      : "bg-gray-100/60 text-gray-500"
                                  }`}>
                                  Member {memberIndex + 1}/{team.members.length}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Department Column */}
                          <td
                            className={`px-4 py-4 ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}>
                            <div>
                              <p className="font-medium">{member.department}</p>
                              <p
                                className={`text-sm ${
                                  theme === "dark"
                                    ? "text-gray-400"
                                    : "text-gray-600"
                                }`}>
                                {member.degree}
                              </p>
                            </div>
                          </td>

                          {/* Year & Level Column */}
                          <td
                            className={`px-4 py-4 ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}>
                            <div className="text-center">
                              <div
                                className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                                  member.level === "UG"
                                    ? theme === "dark"
                                      ? "bg-blue-900/30 text-blue-300"
                                      : "bg-blue-100 text-blue-700"
                                    : member.level === "PG"
                                    ? theme === "dark"
                                      ? "bg-purple-900/30 text-purple-300"
                                      : "bg-purple-100 text-purple-700"
                                    : theme === "dark"
                                    ? "bg-orange-900/30 text-orange-300"
                                    : "bg-orange-100 text-orange-700"
                                }`}>
                                {member.year}
                                {member.year === "1"
                                  ? "st"
                                  : member.year === "2"
                                  ? "nd"
                                  : member.year === "3"
                                  ? "rd"
                                  : "th"}{" "}
                                {member.level}
                              </div>
                            </div>
                          </td>

                          {/* Gender Column */}
                          <td
                            className={`px-4 py-4 ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}>
                            <div className="text-center">
                              <span
                                className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                                  member.gender === "Male"
                                    ? theme === "dark"
                                      ? "bg-blue-900/30 text-blue-300"
                                      : "bg-blue-100 text-blue-700"
                                    : member.gender === "Female"
                                    ? theme === "dark"
                                      ? "bg-pink-900/30 text-pink-300"
                                      : "bg-pink-100 text-pink-700"
                                    : theme === "dark"
                                    ? "bg-gray-800 text-gray-300"
                                    : "bg-gray-100 text-gray-700"
                                }`}>
                                {member.gender}
                              </span>
                            </div>
                          </td>

                          {/* Coordinator Column - Only show for admins */}
                          {userRole === "admin" && (
                            <td
                              className={`px-4 py-4 ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              <div className="flex items-center gap-2">
                                <div
                                  className={`w-2 h-2 rounded-full ${
                                    team.registrantId === currentUserId
                                      ? theme === "dark"
                                        ? "bg-green-400"
                                        : "bg-green-500"
                                      : theme === "dark"
                                      ? "bg-blue-400"
                                      : "bg-blue-500"
                                  }`}></div>
                                <span
                                  className={`text-sm ${
                                    team.registrantId === currentUserId
                                      ? theme === "dark"
                                        ? "text-green-300"
                                        : "text-green-700"
                                      : theme === "dark"
                                      ? "text-blue-300"
                                      : "text-blue-700"
                                  }`}>
                                  {team.registrantId === currentUserId
                                    ? "You"
                                    : team.registrantName || 
                                      coordinators.find(
                                        (c) => c._id === team.registrantId
                                      )?.name || "Unknown"}
                                </span>
                              </div>
                            </td>
                          )}

                          {/* Registration Date Column */}
                          <td
                            className={`px-4 py-4 text-sm ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-600"
                            }`}>
                            {new Date(
                              member.registrationDate
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Registration Modal */}
      <EventRegistrationModal
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        onSuccess={handleRegistrationSuccess}
      />

      {/* Edit Participant Modal */}
      <EditParticipantModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSuccess={handleEditSuccess}
        participant={selectedParticipant}
        registrationType={editRegistrationType}
      />
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { apiService } from "../services/api";
import EventRegistrationModal from "./EventRegistrationModal";
import EditParticipantModal from "./EditParticipantModal";
import { Users, Trophy, Target, GraduationCap } from "lucide-react";

// Import refactored components
import RegistrationHeader from "./collegeRegistrations/RegistrationHeader";
import CoordinatorBanner from "./collegeRegistrations/CoordinatorBanner";
import FiltersSection from "./collegeRegistrations/FiltersSection";
import TabNavigation from "./collegeRegistrations/TabNavigation";
import SoloRegistrationTable from "./collegeRegistrations/SoloRegistrationTable";
import TeamRegistrationTable from "./collegeRegistrations/TeamRegistrationTable";
import LoadingSpinner from "./collegeRegistrations/LoadingSpinner";

export default function CollegeRegistrations() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();

  // State management
  const [soloRegistrations, setSoloRegistrations] = useState([]);
  const [teamRegistrations, setTeamRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedCoordinator, setSelectedCoordinator] = useState("");
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("solo");
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [editRegistrationType, setEditRegistrationType] = useState("solo");

  // Coordinator data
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

  // Fetch events for filter dropdown - only show available events
  const fetchEvents = async () => {
    try {
      const response = await apiService.get("/api/v1/events");
      if (response.success) {
        // Filter events to only show active, non-archived events
        const filteredEvents = (response.events || []).filter(
          (event) => event.isActive && !event.isArchived
        );
        setEvents(filteredEvents);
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

  // Apply search and other filters to all registrations combined
  const filteredSoloRegistrations = soloRegistrations.filter((reg) => {
    const matchesSearch =
      reg.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (reg.registrantName &&
        reg.registrantName.toLowerCase().includes(searchTerm.toLowerCase()));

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

  const filteredTeamRegistrations = teamRegistrations.filter((team) => {
    const hasMatchingMember = team.members.some((member) => {
      const matchesSearch =
        member.participantName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        team.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.teamName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (team.registrantName &&
          team.registrantName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesEvent = !selectedEvent || team.eventName === selectedEvent;
      const matchesGender = !selectedGender || member.gender === selectedGender;
      const matchesLevel = !selectedLevel || member.level === selectedLevel;

      return matchesSearch && matchesEvent && matchesGender && matchesLevel;
    });

    const matchesCoordinator =
      !selectedCoordinator || team.registrantId === selectedCoordinator;

    return hasMatchingMember && matchesCoordinator;
  });

  // Separate registrations into own and others
  const ownSoloRegistrations = filteredSoloRegistrations.filter(
    (reg) => reg.registrantId === currentUserId
  );
  const otherSoloRegistrations = filteredSoloRegistrations.filter(
    (reg) => reg.registrantId !== currentUserId
  );

  const ownTeamRegistrations = filteredTeamRegistrations.filter(
    (team) => team.registrantId === currentUserId
  );
  const otherTeamRegistrations = filteredTeamRegistrations.filter(
    (team) => team.registrantId !== currentUserId
  );

  // Debug log the separation
  console.log("=== Registration Separation Debug ===");
  console.log("Current User ID:", currentUserId, "Type:", typeof currentUserId);
  console.log("All solo registrations with registrantIds:");
  filteredSoloRegistrations.forEach((r, i) => {
    console.log(`Solo ${i + 1}:`, {
      participantName: r.participantName,
      registrantId: r.registrantId,
      registrantIdType: typeof r.registrantId,
      isOwn: r.registrantId === currentUserId,
    });
  });
  console.log("All team registrations with registrantIds:");
  filteredTeamRegistrations.forEach((t, i) => {
    console.log(`Team ${i + 1}:`, {
      teamName: t.teamName,
      registrantId: t.registrantId,
      registrantIdType: typeof t.registrantId,
      isOwn: t.registrantId === currentUserId,
    });
  });
  console.log("Own solo count:", ownSoloRegistrations.length);
  console.log("Other solo count:", otherSoloRegistrations.length);
  console.log("Own team count:", ownTeamRegistrations.length);
  console.log("Other team count:", otherTeamRegistrations.length);
  console.log("=====================================");

  // Event handlers
  useEffect(() => {
    fetchEvents();
    fetchRegistrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRegistrationSuccess = () => {
    setShowRegistrationModal(false);
    fetchRegistrations();
    showToast("Registration successful!", "success");
  };

  const handleEditParticipant = (participant, type) => {
    setSelectedParticipant(participant);
    setEditRegistrationType(type);
    setShowEditModal(true);
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    setSelectedParticipant(null);
    fetchRegistrations();
    showToast("Participant details updated successfully!", "success");
  };

  const handleRemoveMember = async (teamId, memberId, memberName) => {
    if (
      !window.confirm(
        `Are you sure you want to remove ${memberName} from the team?`
      )
    ) {
      return;
    }

    try {
      const response = await apiService.delete(
        `/api/v1/registration/team/${teamId}/member/${memberId}`
      );

      if (response.success) {
        fetchRegistrations();
        showToast(
          response.message || "Member removed successfully!",
          "success"
        );
      } else {
        showToast(response.message || "Failed to remove member", "error");
      }
    } catch (error) {
      console.error("Error removing member:", error);
      showToast("An error occurred while removing the member", "error");
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div
      className={`min-h-screen transition-all duration-300 ${
        theme === "dark"
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-900"
          : "bg-gradient-to-br from-gray-50 via-white to-gray-100"
      }`}>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <RegistrationHeader
          user={user}
          userRole={userRole}
          coordinators={coordinators}
          onAddParticipant={() => setShowRegistrationModal(true)}
        />

        {/* Coordinator Banner */}
        <CoordinatorBanner user={user} userRole={userRole} />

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

        {/* Filters */}
        <FiltersSection
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedEvent={selectedEvent}
          setSelectedEvent={setSelectedEvent}
          selectedGender={selectedGender}
          setSelectedGender={setSelectedGender}
          selectedLevel={selectedLevel}
          setSelectedLevel={setSelectedLevel}
          selectedCoordinator={selectedCoordinator}
          setSelectedCoordinator={setSelectedCoordinator}
          events={events}
          coordinators={coordinators}
          currentUserId={currentUserId}
          userRole={userRole}
        />

        {/* Tab Navigation */}
        <TabNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          soloCount={filteredSoloRegistrations.length}
          teamCount={filteredTeamRegistrations.length}
        />

        {/* Registrations Content */}
        <div
          className={`rounded-xl overflow-hidden ${
            theme === "dark"
              ? "bg-gray-900/50 border-gray-800"
              : "bg-white border-gray-200"
          } border`}>
          {activeTab === "solo" ? (
            <div>
              {/* Your Solo Registrations */}
              <SoloRegistrationTable
                registrations={ownSoloRegistrations}
                title="Your Solo Registrations"
                userRole={userRole}
                currentUserId={currentUserId}
                coordinators={coordinators}
                onEdit={handleEditParticipant}
                showActionsColumn={true}
              />

              {/* Other Solo Registrations - Show for admins and coordinators with others' data */}
              {(userRole === "admin" || userRole === "coordinator") && (
                <>
                  <div
                    className={`border-t ${
                      theme === "dark" ? "border-gray-800" : "border-gray-200"
                    } my-6`}>
                    <div className="py-4 px-6">
                      <h2
                        className={`text-xl font-semibold ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}>
                        Other Coordinators' Solo Registrations (
                        {otherSoloRegistrations.length})
                      </h2>
                      <p className="text-sm text-gray-500">
                        Debug: userRole="{userRole}", otherCount=
                        {otherSoloRegistrations.length}
                      </p>
                    </div>
                  </div>
                  {otherSoloRegistrations.length > 0 ? (
                    <>
                      <div className="mb-4 p-4 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                        <p className="text-sm">
                          Debug: Found {otherSoloRegistrations.length} other
                          solo registrations
                        </p>
                        <ul className="text-xs mt-2">
                          {otherSoloRegistrations.slice(0, 3).map((reg, i) => (
                            <li key={i}>
                              {reg.participantName} (registrant:{" "}
                              {reg.registrantId})
                            </li>
                          ))}
                        </ul>
                      </div>
                      <SoloRegistrationTable
                        registrations={otherSoloRegistrations}
                        title="Other Coordinators' Solo Registrations"
                        userRole={userRole}
                        currentUserId={currentUserId}
                        coordinators={coordinators}
                        onEdit={handleEditParticipant}
                        showCoordinatorColumn={true}
                        showActionsColumn={true}
                      />
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">
                        No other coordinators' solo registrations found.
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* No registrations message */}
              {filteredSoloRegistrations.length === 0 && (
                <div className="text-center py-12 px-6">
                  <p
                    className={`text-lg ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    No solo registrations found matching your criteria.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div>
              {/* Your Team Registrations */}
              <TeamRegistrationTable
                teams={ownTeamRegistrations}
                title="Your Team Registrations"
                userRole={userRole}
                currentUserId={currentUserId}
                coordinators={coordinators}
                onEdit={handleEditParticipant}
                onRemoveMember={handleRemoveMember}
                showActionsColumn={true}
              />

              {/* Other Team Registrations - Show for admins and coordinators with others' data */}
              {(userRole === "admin" || userRole === "coordinator") && (
                <>
                  <div
                    className={`border-t ${
                      theme === "dark" ? "border-gray-800" : "border-gray-200"
                    } my-6`}>
                    <div className="py-4 px-6">
                      <h2
                        className={`text-xl font-semibold ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}>
                        Other Coordinators' Team Registrations (
                        {otherTeamRegistrations.length})
                      </h2>
                      <p className="text-sm text-gray-500">
                        Debug: userRole="{userRole}", otherCount=
                        {otherTeamRegistrations.length}
                      </p>
                    </div>
                  </div>
                  {otherTeamRegistrations.length > 0 ? (
                    <>
                      <div className="mb-4 p-4 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                        <p className="text-sm">
                          Debug: Found {otherTeamRegistrations.length} other
                          team registrations
                        </p>
                        <ul className="text-xs mt-2">
                          {otherTeamRegistrations.slice(0, 3).map((team, i) => (
                            <li key={i}>
                              {team.teamName} (registrant: {team.registrantId})
                            </li>
                          ))}
                        </ul>
                      </div>
                      <TeamRegistrationTable
                        teams={otherTeamRegistrations}
                        title="Other Coordinators' Team Registrations"
                        userRole={userRole}
                        currentUserId={currentUserId}
                        coordinators={coordinators}
                        onEdit={handleEditParticipant}
                        onRemoveMember={handleRemoveMember}
                        showCoordinatorColumn={true}
                        showActionsColumn={true}
                      />
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">
                        No other coordinators' team registrations found.
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* No registrations message */}
              {filteredTeamRegistrations.length === 0 && (
                <div className="text-center py-12 px-6">
                  <p
                    className={`text-lg ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    No team registrations found matching your criteria.
                  </p>
                </div>
              )}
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

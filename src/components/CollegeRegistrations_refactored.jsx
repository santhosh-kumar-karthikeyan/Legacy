import React, { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { apiService } from "../services/api";
import EventRegistrationModal from "./EventRegistrationModal";
import EditParticipantModal from "./EditParticipantModal";

// Import refactored components
import RegistrationHeader from "./collegeRegistrations/RegistrationHeader";
import CoordinatorBanner from "./collegeRegistrations/CoordinatorBanner";
import StatisticsGrid from "./collegeRegistrations/StatisticsGrid";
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

  // Filter functions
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

  const filteredTeamRegistrations = teamRegistrations.filter((team) => {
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

        {/* Statistics Dashboard */}
        <StatisticsGrid stats={stats} />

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

              {/* Other Solo Registrations - Only show for admins with others' data */}
              {userRole === "admin" && otherSoloRegistrations.length > 0 && (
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
                        Other Coordinators' Solo Registrations
                      </h2>
                    </div>
                  </div>
                  <SoloRegistrationTable
                    registrations={otherSoloRegistrations}
                    title="Other Coordinators' Solo Registrations"
                    userRole={userRole}
                    currentUserId={currentUserId}
                    coordinators={coordinators}
                    onEdit={handleEditParticipant}
                    showCoordinatorColumn={true}
                  />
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
                showActionsColumn={true}
              />

              {/* Other Team Registrations - Only show for admins with others' data */}
              {userRole === "admin" && otherTeamRegistrations.length > 0 && (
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
                        Other Coordinators' Team Registrations
                      </h2>
                    </div>
                  </div>
                  <TeamRegistrationTable
                    teams={otherTeamRegistrations}
                    title="Other Coordinators' Team Registrations"
                    userRole={userRole}
                    currentUserId={currentUserId}
                    coordinators={coordinators}
                    onEdit={handleEditParticipant}
                    showCoordinatorColumn={true}
                  />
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

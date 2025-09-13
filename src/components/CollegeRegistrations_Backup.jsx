import React, { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { apiService } from "../services/api";
import EventRegistrationModal from "./EventRegistrationModal";
import EditParticipantModal from "./EditParticipantModal";
import SoloRegistrationsTable from "./SoloRegistrationsTable";
import TeamRegistrationsTable from "./TeamRegistrationsTable";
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

  useEffect(() => {
    if (user) {
      setUserRole(user.role || "user");
      setCurrentUserId(user._id);
    }
  }, [user]);

  const fetchEvents = async () => {
    try {
      const response = await apiService.get("/api/v1/events/all");
      setEvents(response.data.events || []);
    } catch (error) {
      console.error("Error fetching events:", error);
      showToast("Failed to fetch events", "error");
    }
  };

  const fetchRegistrations = async () => {
    if (!user?.college) {
      showToast("College information not found", "error");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.get(
        `/api/v1/registration/college?college=${encodeURIComponent(
          user.college
        )}`
      );

      if (response.data.success) {
        setSoloRegistrations(response.data.soloRegistrations || []);
        setTeamRegistrations(response.data.teamRegistrations || []);
        setCoordinators(response.data.coordinators || []);
      }
    } catch (error) {
      console.error("Error fetching registrations:", error);
      showToast("Failed to fetch registrations", "error");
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
    fetchRegistrations();
    showToast("Registration successful!", "success");
  };

  // Handle edit participant
  const handleEditParticipant = (participant, type) => {
    if (type === "team") {
      // For team editing, we need to show a different modal that can edit team members
      // For now, let's edit the first member or show a team member selection
      const firstMember = participant.members[0];
      if (firstMember) {
        setSelectedParticipant({
          ...firstMember,
          teamId: participant._id,
          teamName: participant.teamName,
        });
        setEditRegistrationType("team");
        setShowEditModal(true);
      }
    } else {
      setSelectedParticipant(participant);
      setEditRegistrationType(type);
      setShowEditModal(true);
    }
  };

  // Handle successful edit
  const handleEditSuccess = () => {
    setShowEditModal(false);
    setSelectedParticipant(null);
    fetchRegistrations();
    showToast("Participant details updated successfully!", "success");
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen transition-all duration-300 ${
          theme === "dark" ? "bg-black" : "bg-gray-50"
        }`}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div
              className={`inline-block animate-spin rounded-full h-8 w-8 border-b-2 ${
                theme === "dark" ? "border-green-400" : "border-green-500"
              }`}></div>
            <p
              className={`mt-4 text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              Loading registrations...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-all duration-300 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate(-1)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
                theme === "dark"
                  ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              } border ${
                theme === "dark" ? "border-gray-700" : "border-gray-200"
              }`}>
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div>
              <h1
                className={`text-3xl font-bold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                College Registrations
              </h1>
              <p
                className={`text-sm mt-1 ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                {user?.college}
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div
              className={`p-6 rounded-xl border ${
                theme === "dark"
                  ? "bg-gray-900/50 border-gray-800"
                  : "bg-white border-gray-200"
              } shadow-sm`}>
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={`text-sm font-medium ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    Your Solo
                  </p>
                  <p
                    className={`text-2xl font-bold ${
                      theme === "dark" ? "text-green-400" : "text-green-600"
                    }`}>
                    {ownSoloRegistrations.length}
                  </p>
                </div>
                <User
                  className={`w-8 h-8 ${
                    theme === "dark" ? "text-green-400" : "text-green-500"
                  }`}
                />
              </div>
            </div>

            <div
              className={`p-6 rounded-xl border ${
                theme === "dark"
                  ? "bg-gray-900/50 border-gray-800"
                  : "bg-white border-gray-200"
              } shadow-sm`}>
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={`text-sm font-medium ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    Your Teams
                  </p>
                  <p
                    className={`text-2xl font-bold ${
                      theme === "dark" ? "text-green-400" : "text-green-600"
                    }`}>
                    {ownTeamRegistrations.length}
                  </p>
                </div>
                <Users
                  className={`w-8 h-8 ${
                    theme === "dark" ? "text-green-400" : "text-green-500"
                  }`}
                />
              </div>
            </div>

            <div
              className={`p-6 rounded-xl border ${
                theme === "dark"
                  ? "bg-gray-900/50 border-gray-800"
                  : "bg-white border-gray-200"
              } shadow-sm`}>
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={`text-sm font-medium ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    Total Solo
                  </p>
                  <p
                    className={`text-2xl font-bold ${
                      theme === "dark" ? "text-blue-400" : "text-blue-600"
                    }`}>
                    {soloRegistrations.length}
                  </p>
                </div>
                <Trophy
                  className={`w-8 h-8 ${
                    theme === "dark" ? "text-blue-400" : "text-blue-500"
                  }`}
                />
              </div>
            </div>

            <div
              className={`p-6 rounded-xl border ${
                theme === "dark"
                  ? "bg-gray-900/50 border-gray-800"
                  : "bg-white border-gray-200"
              } shadow-sm`}>
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className={`text-sm font-medium ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    Total Teams
                  </p>
                  <p
                    className={`text-2xl font-bold ${
                      theme === "dark" ? "text-blue-400" : "text-blue-600"
                    }`}>
                    {teamRegistrations.length}
                  </p>
                </div>
                <Target
                  className={`w-8 h-8 ${
                    theme === "dark" ? "text-blue-400" : "text-blue-500"
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="space-y-4 mb-6">
            {/* Search */}
            <div className="relative">
              <Search
                className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                  theme === "dark" ? "text-gray-400" : "text-gray-500"
                }`}
              />
              <input
                type="text"
                placeholder="Search by participant name, event, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors duration-200 ${
                  theme === "dark"
                    ? "bg-gray-900 border-gray-700 text-white placeholder-gray-400 focus:border-green-500"
                    : "bg-white border-gray-200 text-gray-900 placeholder-gray-500 focus:border-green-500"
                } focus:outline-none focus:ring-2 focus:ring-green-500/20`}
              />
            </div>

            {/* Filter Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Event Filter */}
              <select
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
                className={`px-4 py-3 rounded-lg border transition-colors duration-200 ${
                  theme === "dark"
                    ? "bg-gray-900 border-gray-700 text-white focus:border-green-500"
                    : "bg-white border-gray-200 text-gray-900 focus:border-green-500"
                } focus:outline-none focus:ring-2 focus:ring-green-500/20`}>
                <option value="">All Events</option>
                {events.map((event) => (
                  <option key={event._id} value={event.eventName}>
                    {event.eventName}
                  </option>
                ))}
              </select>

              {/* Gender Filter */}
              <select
                value={selectedGender}
                onChange={(e) => setSelectedGender(e.target.value)}
                className={`px-4 py-3 rounded-lg border transition-colors duration-200 ${
                  theme === "dark"
                    ? "bg-gray-900 border-gray-700 text-white focus:border-green-500"
                    : "bg-white border-gray-200 text-gray-900 focus:border-green-500"
                } focus:outline-none focus:ring-2 focus:ring-green-500/20`}>
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              {/* Level Filter */}
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className={`px-4 py-3 rounded-lg border transition-colors duration-200 ${
                  theme === "dark"
                    ? "bg-gray-900 border-gray-700 text-white focus:border-green-500"
                    : "bg-white border-gray-200 text-gray-900 focus:border-green-500"
                } focus:outline-none focus:ring-2 focus:ring-green-500/20`}>
                <option value="">All Levels</option>
                <option value="UG">Undergraduate</option>
                <option value="PG">Postgraduate</option>
              </select>

              {/* Coordinator Filter */}
              <select
                value={selectedCoordinator}
                onChange={(e) => setSelectedCoordinator(e.target.value)}
                className={`px-4 py-3 rounded-lg border transition-colors duration-200 ${
                  theme === "dark"
                    ? "bg-gray-900 border-gray-700 text-white focus:border-green-500"
                    : "bg-white border-gray-200 text-gray-900 focus:border-green-500"
                } focus:outline-none focus:ring-2 focus:ring-green-500/20`}>
                <option value="">All Coordinators</option>
                {coordinators.map((coordinator) => (
                  <option key={coordinator._id} value={coordinator._id}>
                    {coordinator.name}
                  </option>
                ))}
              </select>

              {/* Register Button */}
              <button
                onClick={() => setShowRegistrationModal(true)}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors duration-200 ${
                  theme === "dark"
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-green-500 text-white hover:bg-green-600"
                }`}>
                <Plus className="w-4 h-4" />
                Register
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6">
            <button
              onClick={() => setActiveTab("solo")}
              className={`px-6 py-3 rounded-lg font-medium transition-colors duration-200 ${
                activeTab === "solo"
                  ? theme === "dark"
                    ? "bg-green-600 text-white"
                    : "bg-green-500 text-white"
                  : theme === "dark"
                  ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              } border ${
                theme === "dark" ? "border-gray-700" : "border-gray-200"
              }`}>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Solo Events
              </div>
            </button>
            <button
              onClick={() => setActiveTab("team")}
              className={`px-6 py-3 rounded-lg font-medium transition-colors duration-200 ${
                activeTab === "team"
                  ? theme === "dark"
                    ? "bg-green-600 text-white"
                    : "bg-green-500 text-white"
                  : theme === "dark"
                  ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              } border ${
                theme === "dark" ? "border-gray-700" : "border-gray-200"
              }`}>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Team Events
              </div>
            </button>
          </div>
        </div>

        {/* Registration Tables */}
        <div
          className={`rounded-xl border ${
            theme === "dark"
              ? "bg-gray-900/50 border-gray-800"
              : "bg-white border-gray-200"
          } shadow-sm`}>
          <div className="p-6">
            {activeTab === "solo" ? (
              <SoloRegistrationsTable
                ownRegistrations={ownSoloRegistrations}
                otherRegistrations={otherSoloRegistrations}
                theme={theme}
                userRole={userRole}
                currentUserId={currentUserId}
                coordinators={coordinators}
                onEditParticipant={handleEditParticipant}
              />
            ) : (
              <TeamRegistrationsTable
                ownRegistrations={ownTeamRegistrations}
                otherRegistrations={otherTeamRegistrations}
                theme={theme}
                userRole={userRole}
                currentUserId={currentUserId}
                coordinators={coordinators}
                onEditParticipant={handleEditParticipant}
              />
            )}
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      <EventRegistrationModal
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        onSuccess={handleRegistrationSuccess}
      />

      {/* Edit Modal */}
      <EditParticipantModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        participant={selectedParticipant}
        registrationType={editRegistrationType}
        onSuccess={handleEditSuccess}
      />
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { apiService } from "../services/api";
import { ArrowLeft, Search, Filter, Users, Building, Calendar, GraduationCap, Plus, ChevronDown, ChevronUp, User, UserCheck, Trophy, Target } from "lucide-react";
import { useNavigate } from "react-router-dom";
import EventRegistrationModal from "./EventRegistrationModal";

export default function CollegeRegistrations() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [expandedTeams, setExpandedTeams] = useState(new Set());
  const [viewMode, setViewMode] = useState("solo"); // "solo" or "team"
  const [highlightedTeam, setHighlightedTeam] = useState(null);

  // Statistics
  const [stats, setStats] = useState({
    total: 0,
    soloCount: 0,
    teamCount: 0,
    totalTeams: 0,
    byGender: { Male: 0, Female: 0, Other: 0 },
    byLevel: { UG: 0, PG: 0, PhD: 0 },
    byEvent: {},
    byEventType: { solo: 0, team: 0 }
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
        setRegistrations(response.registrations);
        calculateStats(response.registrations);
      }
    } catch (error) {
      console.error("Error fetching registrations:", error);
      
      // Show error but provide mock data for demo
      showToast("Loading demo data - backend registration data not available yet", "info");
      
      // For demo purposes, create some mock data based on user's college
      const mockRegistrations = [
        {
          _id: "1",
          eventName: "Code Quest",
          eventType: "group",
          participantName: "John Doe",
          gender: "Male",
          level: "UG",
          degree: "BTech",
          department: "Computer Science",
          year: "3",
          teamName: "Tech Warriors",
          collegeName: user.college,
          registrationDate: new Date().toISOString()
        },
        {
          _id: "2", 
          eventName: "Design Thinking",
          eventType: "solo",
          participantName: "Jane Smith",
          gender: "Female",
          level: "UG",
          degree: "BDes",
          department: "Design",
          year: "2",
          teamName: null,
          collegeName: user.college,
          registrationDate: new Date().toISOString()
        }
      ];
      setRegistrations(mockRegistrations);
      calculateStats(mockRegistrations);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const calculateStats = (data) => {
    const stats = {
      total: data.length,
      soloCount: 0,
      teamCount: 0,
      totalTeams: 0,
      byGender: { Male: 0, Female: 0, Other: 0 },
      byLevel: { UG: 0, PG: 0, PhD: 0 },
      byEvent: {},
      byEventType: { solo: 0, team: 0 }
    };

    const uniqueTeams = new Set();

    data.forEach(reg => {
      // Gender stats
      if (reg.gender in stats.byGender) {
        stats.byGender[reg.gender]++;
      }

      // Level stats
      if (reg.level in stats.byLevel) {
        stats.byLevel[reg.level]++;
      }

      // Event stats
      if (reg.eventName in stats.byEvent) {
        stats.byEvent[reg.eventName]++;
      } else {
        stats.byEvent[reg.eventName] = 1;
      }

      // Event type stats
      if (reg.eventType === "solo") {
        stats.soloCount++;
        stats.byEventType.solo++;
      } else if (reg.eventType === "team") {
        stats.teamCount++;
        stats.byEventType.team++;
        if (reg.teamName) {
          uniqueTeams.add(`${reg.teamName}-${reg.eventName}`);
        }
      }
    });

    stats.totalTeams = uniqueTeams.size;
    setStats(stats);
  };

  // Group registrations by teams
  const groupRegistrationsByTeams = (data) => {
    const groups = {
      soloRegistrations: [],
      teamRegistrations: {}
    };

    data.forEach(reg => {
      if (reg.eventType === "solo") {
        groups.soloRegistrations.push(reg);
      } else if (reg.eventType === "team" && reg.teamName) {
        const teamKey = `${reg.teamName}-${reg.eventName}`;
        if (!groups.teamRegistrations[teamKey]) {
          groups.teamRegistrations[teamKey] = {
            teamName: reg.teamName,
            eventName: reg.eventName,
            eventType: reg.eventType,
            members: []
          };
        }
        groups.teamRegistrations[teamKey].members.push(reg);
      }
    });

    return groups;
  };

  // Toggle team expansion
  const toggleTeamExpansion = (teamKey) => {
    const newExpanded = new Set(expandedTeams);
    if (newExpanded.has(teamKey)) {
      newExpanded.delete(teamKey);
    } else {
      newExpanded.add(teamKey);
    }
    setExpandedTeams(newExpanded);
  };

  // Highlight team functionality
  const highlightTeam = (teamKey) => {
    setHighlightedTeam(teamKey === highlightedTeam ? null : teamKey);
  };

  // Get team color for highlighting
  const getTeamColor = (teamKey, index) => {
    const colors = [
      { bg: "bg-blue-500/20", border: "border-blue-500/50", text: "text-blue-400" },
      { bg: "bg-green-500/20", border: "border-green-500/50", text: "text-green-400" },
      { bg: "bg-purple-500/20", border: "border-purple-500/50", text: "text-purple-400" },
      { bg: "bg-orange-500/20", border: "border-orange-500/50", text: "text-orange-400" },
      { bg: "bg-pink-500/20", border: "border-pink-500/50", text: "text-pink-400" },
      { bg: "bg-yellow-500/20", border: "border-yellow-500/50", text: "text-yellow-400" },
      { bg: "bg-red-500/20", border: "border-red-500/50", text: "text-red-400" },
      { bg: "bg-indigo-500/20", border: "border-indigo-500/50", text: "text-indigo-400" },
    ];
    return colors[index % colors.length];
  };

  // Filter registrations
  const filteredRegistrations = registrations.filter(reg => {
    const matchesSearch = reg.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reg.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reg.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEvent = !selectedEvent || reg.eventName === selectedEvent;
    const matchesGender = !selectedGender || reg.gender === selectedGender;
    const matchesLevel = !selectedLevel || reg.level === selectedLevel;

    return matchesSearch && matchesEvent && matchesGender && matchesLevel;
  });

  useEffect(() => {
    fetchEvents();
    fetchRegistrations();
  }, []);

  if (loading) {
    return (
      <div className={`min-h-screen transition-all duration-300 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-all duration-300 ${
      theme === "dark" ? "bg-black" : "bg-gray-50"
    }`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className={`p-3 rounded-xl transition-colors ${
                theme === "dark"
                  ? "hover:bg-gray-800 text-gray-300 hover:text-white"
                  : "hover:bg-gray-100 text-gray-600 hover:text-gray-900"
              }`}>
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1
                className={`text-3xl font-bold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                College Registrations
              </h1>
              <p
                className={`text-lg ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                {user.college}
              </p>
            </div>
          </div>
          
          {/* Add Participant Button */}
          <div className="flex gap-3">
            <button 
              onClick={() => setShowModal(true)} 
              className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30">
              <Plus className="w-5 h-5" /> Add Participant / Team
            </button>
          </div>
        </div>

        {/* Enhanced Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Registrations */}
          <div
            className={`p-6 rounded-xl border ${
              theme === "dark"
                ? "bg-gradient-to-br from-blue-900/20 to-blue-800/10 border-blue-800/30"
                : "bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200"
            }`}>
            <div className="flex items-center justify-between">
              <div>
                <p
                  className={`text-2xl font-bold ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  {stats.total}
                </p>
                <p
                  className={`text-sm ${
                    theme === "dark" ? "text-blue-200" : "text-blue-700"
                  }`}>
                  Total Participants
                </p>
                <div className="mt-2 flex gap-2 text-xs">
                  <span className={`px-2 py-1 rounded-full ${
                    theme === "dark" ? "bg-blue-800/50 text-blue-200" : "bg-blue-200 text-blue-800"
                  }`}>
                    Solo: {stats.soloCount}
                  </span>
                  <span className={`px-2 py-1 rounded-full ${
                    theme === "dark" ? "bg-blue-800/50 text-blue-200" : "bg-blue-200 text-blue-800"
                  }`}>
                    Team: {stats.teamCount}
                  </span>
                </div>
              </div>
              <Users
                className={`w-8 h-8 ${
                  theme === "dark" ? "text-blue-400" : "text-blue-600"
                }`}
              />
            </div>
          </div>

          {/* Teams Count */}
          <div
            className={`p-6 rounded-xl border ${
              theme === "dark"
                ? "bg-gradient-to-br from-green-900/20 to-green-800/10 border-green-800/30"
                : "bg-gradient-to-br from-green-50 to-green-100/50 border-green-200"
            }`}>
            <div className="flex items-center justify-between">
              <div>
                <p
                  className={`text-2xl font-bold ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  {stats.totalTeams}
                </p>
                <p
                  className={`text-sm ${
                    theme === "dark" ? "text-green-200" : "text-green-700"
                  }`}>
                  Active Teams
                </p>
                <p
                  className={`text-xs mt-1 ${
                    theme === "dark" ? "text-green-300" : "text-green-600"
                  }`}>
                  Across {Object.keys(stats.byEvent).length} events
                </p>
              </div>
              <Trophy
                className={`w-8 h-8 ${
                  theme === "dark" ? "text-green-400" : "text-green-600"
                }`}
              />
            </div>
          </div>

          {/* Events Participated */}
          <div
            className={`p-6 rounded-xl border ${
              theme === "dark"
                ? "bg-gradient-to-br from-purple-900/20 to-purple-800/10 border-purple-800/30"
                : "bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200"
            }`}>
            <div className="flex items-center justify-between">
              <div>
                <p
                  className={`text-2xl font-bold ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  {Object.keys(stats.byEvent).length}
                </p>
                <p
                  className={`text-sm ${
                    theme === "dark" ? "text-purple-200" : "text-purple-700"
                  }`}>
                  Events Joined
                </p>
                <div className="mt-2 flex gap-1">
                  {Object.entries(stats.byEvent).slice(0, 2).map(([event, count]) => (
                    <span key={event} className={`text-xs px-2 py-1 rounded-full ${
                      theme === "dark" ? "bg-purple-800/50 text-purple-200" : "bg-purple-200 text-purple-800"
                    }`}>
                      {count}
                    </span>
                  ))}
                  {Object.keys(stats.byEvent).length > 2 && (
                    <span className={`text-xs ${
                      theme === "dark" ? "text-purple-300" : "text-purple-600"
                    }`}>
                      +{Object.keys(stats.byEvent).length - 2}
                    </span>
                  )}
                </div>
              </div>
              <Target
                className={`w-8 h-8 ${
                  theme === "dark" ? "text-purple-400" : "text-purple-600"
                }`}
              />
            </div>
          </div>

          {/* Gender & Level Distribution */}
          <div
            className={`p-6 rounded-xl border ${
              theme === "dark"
                ? "bg-gradient-to-br from-orange-900/20 to-orange-800/10 border-orange-800/30"
                : "bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-200"
            }`}>
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p
                  className={`text-lg font-bold ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  {stats.byGender.Male + stats.byGender.Female}
                </p>
                <p
                  className={`text-sm ${
                    theme === "dark" ? "text-orange-200" : "text-orange-700"
                  }`}>
                  M: {stats.byGender.Male} | F: {stats.byGender.Female}
                </p>
                <div className="mt-2 text-xs flex gap-1">
                  <span className={`px-2 py-1 rounded-full ${
                    theme === "dark" ? "bg-orange-800/50 text-orange-200" : "bg-orange-200 text-orange-800"
                  }`}>
                    UG: {stats.byLevel.UG}
                  </span>
                  <span className={`px-2 py-1 rounded-full ${
                    theme === "dark" ? "bg-orange-800/50 text-orange-200" : "bg-orange-200 text-orange-800"
                  }`}>
                    PG: {stats.byLevel.PG}
                  </span>
                </div>
              </div>
              <GraduationCap
                className={`w-8 h-8 flex-shrink-0 ml-2 ${
                  theme === "dark" ? "text-orange-400" : "text-orange-600"
                }`}
              />
            </div>
          </div>
        </div>

        {/* Event Type View Toggle */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <span className={`text-sm font-medium ${
              theme === "dark" ? "text-gray-300" : "text-gray-700"
            }`}>
              Event Type:
            </span>
            <div className={`flex rounded-lg p-1 ${
              theme === "dark" ? "bg-gray-800 border border-gray-700" : "bg-gray-100 border border-gray-200"
            }`}>
              <button
                onClick={() => setViewMode("solo")}
                className={`px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 flex items-center gap-2 ${
                  viewMode === "solo"
                    ? theme === "dark"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-blue-600 text-white shadow-lg"
                    : theme === "dark"
                      ? "text-gray-300 hover:text-white hover:bg-gray-700"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
                }`}>
                <User className="w-4 h-4" />
                Solo Events ({stats.soloCount})
              </button>
              <button
                onClick={() => setViewMode("team")}
                className={`px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 flex items-center gap-2 ${
                  viewMode === "team"
                    ? theme === "dark"
                      ? "bg-green-600 text-white shadow-lg"
                      : "bg-green-600 text-white shadow-lg"
                    : theme === "dark"
                      ? "text-gray-300 hover:text-white hover:bg-gray-700"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
                }`}>
                <Users className="w-4 h-4" />
                Team Events ({stats.totalTeams} teams)
              </button>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
            Showing {viewMode === "solo" 
              ? `${filteredRegistrations.filter(r => r.eventType === "solo").length} solo participants`
              : `${filteredRegistrations.filter(r => r.eventType === "team").length} team members in ${Object.keys(groupRegistrationsByTeams(filteredRegistrations.filter(r => r.eventType === "team")).teamRegistrations).length} teams`
            }
          </div>
        </div>

        {/* Filters */}
        <div
          className={`rounded-xl p-6 mb-8 ${
            theme === "dark"
              ? "bg-gray-900/50 border-gray-800"
              : "bg-white border-gray-200"
          } border`}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              {events.map(event => (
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
          </div>
        </div>

        {/* Registrations Display */}
        {(() => {
          // Filter registrations by selected event type
          const typeFilteredRegistrations = filteredRegistrations.filter(reg => reg.eventType === viewMode);
          
          if (typeFilteredRegistrations.length === 0) {
            return (
              <div
                className={`rounded-xl p-12 text-center ${
                  theme === "dark"
                    ? "bg-gray-900/50 border-gray-800"
                    : "bg-white border-gray-200"
                } border`}>
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                  theme === "dark" ? "bg-gray-800" : "bg-gray-100"
                }`}>
                  {viewMode === "solo" ? (
                    <User className={`w-8 h-8 ${theme === "dark" ? "text-blue-400" : "text-blue-500"}`} />
                  ) : (
                    <Users className={`w-8 h-8 ${theme === "dark" ? "text-green-400" : "text-green-500"}`} />
                  )}
                </div>
                <h3 className={`text-xl font-semibold mb-2 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                  No {viewMode === "solo" ? "Solo" : "Team"} Registrations Found
                </h3>
                <p className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                  {searchTerm || selectedEvent || selectedGender || selectedLevel
                    ? `Try adjusting your filters to see more ${viewMode} registrations.`
                    : `Get started by adding your first ${viewMode} registration.`}
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  className={`mt-4 px-6 py-3 rounded-xl font-medium transition-colors ${
                    viewMode === "solo"
                      ? "bg-blue-600 hover:bg-blue-700 text-white"
                      : "bg-green-600 hover:bg-green-700 text-white"
                  }`}>
                  Add {viewMode === "solo" ? "Solo" : "Team"} Registration
                </button>
              </div>
            );
          }

          if (viewMode === "solo") {
            return (
          <div className="space-y-8">
            {/* Group registrations by teams and solo */}
            {(() => {
              const grouped = groupRegistrationsByTeams(filteredRegistrations);
              
              return (
                <>
                  {/* Solo Registrations Section */}
                  {grouped.soloRegistrations.length > 0 && (
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <User className={`w-6 h-6 ${
                          theme === "dark" ? "text-blue-400" : "text-blue-600"
                        }`} />
                        <h3 className={`text-xl font-semibold ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}>
                          Solo Participants ({grouped.soloRegistrations.length})
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {grouped.soloRegistrations.map((registration) => (
                          <div
                            key={registration._id}
                            className={`p-4 rounded-xl border transition-all duration-200 hover:shadow-lg ${
                              theme === "dark"
                                ? "bg-gray-900/50 border-gray-800 hover:bg-gray-900/80"
                                : "bg-white border-gray-200 hover:shadow-xl"
                            }`}>
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h4 className={`font-semibold ${
                                  theme === "dark" ? "text-white" : "text-gray-900"
                                }`}>
                                  {registration.participantName}
                                </h4>
                                <p className={`text-sm ${
                                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                                }`}>
                                  {registration.participantEmail}
                                </p>
                              </div>
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                Solo
                              </span>
                            </div>
                            
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <Target className="w-4 h-4 text-gray-400" />
                                <span className={theme === "dark" ? "text-white" : "text-gray-900"}>
                                  {registration.eventName}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <GraduationCap className="w-4 h-4 text-gray-400" />
                                <span className={theme === "dark" ? "text-gray-300" : "text-gray-700"}>
                                  {registration.department}, {registration.degree}
                                </span>
                              </div>
                              
                              <div className="flex items-center justify-between">
                                <span className={`text-xs ${
                                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                                }`}>
                                  {registration.year}{registration.year === "1" ? "st" : registration.year === "2" ? "nd" : registration.year === "3" ? "rd" : "th"} Year ({registration.level})
                                </span>
                                <span className={`text-xs ${
                                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                                }`}>
                                  {registration.gender}
                                </span>
                              </div>
                              
                              <div className={`text-xs pt-2 border-t ${
                                theme === "dark" ? "border-gray-700 text-gray-400" : "border-gray-200 text-gray-600"
                              }`}>
                                Registered: {new Date(registration.registrationDate).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Team Registrations Section */}
                  {Object.keys(grouped.teamRegistrations).length > 0 && (
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <Users className={`w-6 h-6 ${
                          theme === "dark" ? "text-green-400" : "text-green-600"
                        }`} />
                        <h3 className={`text-xl font-semibold ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}>
                          Teams ({Object.keys(grouped.teamRegistrations).length})
                        </h3>
                      </div>
                      <div className="space-y-4">
                        {Object.entries(grouped.teamRegistrations).map(([teamKey, team]) => (
                          <div
                            key={teamKey}
                            className={`rounded-xl border ${
                              theme === "dark"
                                ? "bg-gray-900/50 border-gray-800"
                                : "bg-white border-gray-200"
                            }`}>
                            
                            {/* Team Header */}
                            <div
                              className={`p-4 cursor-pointer transition-colors ${
                                theme === "dark" ? "hover:bg-gray-800/50" : "hover:bg-gray-50"
                              }`}
                              onClick={() => toggleTeamExpansion(teamKey)}>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                    theme === "dark"
                                      ? "bg-green-900/30 text-green-400"
                                      : "bg-green-100 text-green-600"
                                  }`}>
                                    <Users className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <h4 className={`font-semibold ${
                                      theme === "dark" ? "text-white" : "text-gray-900"
                                    }`}>
                                      {team.teamName}
                                    </h4>
                                    <p className={`text-sm ${
                                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                                    }`}>
                                      {team.eventName} • {team.members.length} member{team.members.length > 1 ? 's' : ''}
                                    </p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                  <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                    Team
                                  </span>
                                  {expandedTeams.has(teamKey) ? (
                                    <ChevronUp className="w-5 h-5 text-gray-400" />
                                  ) : (
                                    <ChevronDown className="w-5 h-5 text-gray-400" />
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Team Members (Expandable) */}
                            {expandedTeams.has(teamKey) && (
                              <div className={`px-4 pb-4 border-t ${
                                theme === "dark" ? "border-gray-800" : "border-gray-200"
                              }`}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                                  {team.members.map((member, index) => (
                                    <div
                                      key={member._id}
                                      className={`p-3 rounded-lg border ${
                                        theme === "dark"
                                          ? "bg-gray-800/50 border-gray-700"
                                          : "bg-gray-50 border-gray-200"
                                      }`}>
                                      <div className="flex items-start gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                                          index === 0 
                                            ? theme === "dark"
                                              ? "bg-yellow-900/30 text-yellow-400"
                                              : "bg-yellow-100 text-yellow-700"
                                            : theme === "dark"
                                              ? "bg-blue-900/30 text-blue-400"
                                              : "bg-blue-100 text-blue-600"
                                        }`}>
                                          {index === 0 ? <UserCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center gap-2">
                                            <h5 className={`font-medium truncate ${
                                              theme === "dark" ? "text-white" : "text-gray-900"
                                            }`}>
                                              {member.participantName}
                                            </h5>
                                            {index === 0 && (
                                              <span className={`text-xs px-2 py-1 rounded-full ${
                                                theme === "dark"
                                                  ? "bg-yellow-900/30 text-yellow-400"
                                                  : "bg-yellow-100 text-yellow-700"
                                              }`}>
                                                Leader
                                              </span>
                                            )}
                                          </div>
                                          <p className={`text-xs truncate ${
                                            theme === "dark" ? "text-gray-400" : "text-gray-600"
                                          }`}>
                                            {member.participantEmail}
                                          </p>
                                          <p className={`text-xs ${
                                            theme === "dark" ? "text-gray-500" : "text-gray-500"
                                          }`}>
                                            {member.department} • {member.year}{member.year === "1" ? "st" : member.year === "2" ? "nd" : member.year === "3" ? "rd" : "th"} {member.level} • {member.gender}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        ) : (
          /* List View - Traditional Table */
          <div
            className={`rounded-xl overflow-hidden ${
              theme === "dark"
                ? "bg-gray-900/50 border-gray-800"
                : "bg-white border-gray-200"
            } border`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={theme === "dark" ? "bg-gray-800/50" : "bg-gray-50"}>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                      Participant
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                      Event
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                      Department
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                      Year & Level
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                      Gender
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                      Team
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((registration, index) => (
                    <tr
                      key={registration._id}
                      className={`border-t transition-colors hover:bg-opacity-50 ${
                        theme === "dark" 
                          ? "border-gray-800 hover:bg-gray-800" 
                          : "border-gray-200 hover:bg-gray-50"
                      }`}>
                      <td className={`px-6 py-4 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                            registration.eventType === "solo"
                              ? theme === "dark"
                                ? "bg-blue-900/30 text-blue-400"
                                : "bg-blue-100 text-blue-600"
                              : theme === "dark"
                                ? "bg-green-900/30 text-green-400"
                                : "bg-green-100 text-green-600"
                          }`}>
                            {registration.eventType === "solo" ? <User className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="font-medium">{registration.participantName}</p>
                            {registration.participantEmail && (
                              <p className={`text-sm ${
                                theme === "dark" ? "text-gray-400" : "text-gray-600"
                              }`}>
                                {registration.participantEmail}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className={`px-6 py-4 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                        <div>
                          <p className="font-medium">{registration.eventName}</p>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                            registration.eventType === "solo"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                          }`}>
                            {registration.eventType}
                          </span>
                        </div>
                      </td>
                      <td className={`px-6 py-4 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                        <div>
                          <p>{registration.department}</p>
                          <p className={`text-sm ${
                            theme === "dark" ? "text-gray-400" : "text-gray-600"
                          }`}>
                            {registration.degree}
                          </p>
                        </div>
                      </td>
                      <td className={`px-6 py-4 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                        {registration.year}{registration.year === "1" ? "st" : registration.year === "2" ? "nd" : registration.year === "3" ? "rd" : "th"} Year ({registration.level})
                      </td>
                      <td className={`px-6 py-4 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                        {registration.gender}
                      </td>
                      <td className={`px-6 py-4 ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                        {registration.teamName || "-"}
                      </td>
                      <td className={`px-6 py-4 ${
                        theme === "dark" ? "text-gray-400" : "text-gray-600"
                      }`}>
                        {new Date(registration.registrationDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      
      {/* Registration Modal */}
      <EventRegistrationModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        onSuccess={() => {
          fetchRegistrations(); // Refresh the registrations list
          setShowModal(false);
        }} 
      />
    </div>
  );
}
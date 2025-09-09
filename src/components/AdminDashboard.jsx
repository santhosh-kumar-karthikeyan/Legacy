import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { adminAPI } from "../services/adminAPI";
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserCheck,
  Calendar,
  Trophy,
  TrendingUp,
  Eye,
  EyeOff,
  Clock,
  MapPin,
  Target,
  Zap,
  BarChart3,
  PieChart,
} from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { error } = useToast();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showRegistrationsView, setShowRegistrationsView] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    pastEvents: 0,
    totalRegistrations: 0,
    recentRegistrations: 0,
    clubName: "",
    events: [],
    lastUpdated: null,
  });

  // Calculate per-event statistics
  const getEventStats = (event) => {
    const totalParticipants = event.registrationCount || 0;
    const totalTeams = event.registeredTeamsCount || 0;
    const availableSeats = event.availableSeats || 0;
    const maxSeats = event.maxApplications || 0;
    const occupancyRate =
      maxSeats > 0
        ? (((maxSeats - availableSeats) / maxSeats) * 100).toFixed(1)
        : 0;

    // Calculate registration trend (simplified)
    const recentRegistrations =
      event.registrations?.filter((reg) => {
        const regDate = new Date(reg.registeredAt);
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return regDate >= sevenDaysAgo;
      }).length || 0;

    const avgTeamSize =
      totalTeams > 0 ? (totalParticipants / totalTeams).toFixed(1) : 0;

    return {
      totalParticipants,
      totalTeams,
      availableSeats,
      maxSeats,
      occupancyRate,
      recentRegistrations,
      avgTeamSize,
      isGroupEvent: event.event_type === "group",
    };
  };

  // Redirect if not admin or is super admin
  useEffect(() => {
    if (user && user.isSuperAdmin) {
      navigate("/super-admin/dashboard");
      return;
    }
    if (!user || !user.isAdmin) {
      navigate("/");
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      // Only fetch data if user is authenticated, is admin, but not super admin
      if (!user || !user.isAdmin || user.isSuperAdmin) {
        return;
      }

      try {
        setLoading(true);

        // Fetch club admin stats
        const statsResponse = await adminAPI.getClubAdminStats();
        if (statsResponse.success) {
          setDashboardData({
            ...statsResponse.stats,
            events: statsResponse.events || [],
            lastUpdated: statsResponse.lastUpdated,
          });
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        if (error) {
          error("Failed to load dashboard data");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]); // Only depend on user, fetch once when user loads

  if (!user || !user.isAdmin || user.isSuperAdmin) {
    return null; // Will redirect in useEffect
  }

  return (
    <div
      className={`min-h-screen py-8 transition-all duration-300 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1
            className={`text-3xl font-bold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            Admin Dashboard
          </h1>
          <p
            className={`mt-2 ${
              theme === "dark" ? "text-gray-300" : "text-gray-600"
            }`}>
            Manage your {user.club} club events and registrations
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div
              className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
                theme === "dark" ? "border-blue-400" : "border-blue-600"
              }`}></div>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div
                className={`rounded-lg shadow-sm border p-6 ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700"
                    : "bg-white border-gray-200"
                }`}>
                <div className="flex items-center">
                  <div
                    className={`p-3 rounded-full ${
                      theme === "dark" ? "bg-blue-900" : "bg-blue-100"
                    }`}>
                    <svg
                      className={`w-6 h-6 ${
                        theme === "dark" ? "text-blue-400" : "text-blue-600"
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p
                      className={`text-sm font-medium ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      My Club Events
                    </p>
                    <p
                      className={`text-2xl font-semibold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {dashboardData.totalEvents}
                    </p>
                  </div>
                </div>
              </div>

              <div
                className={`rounded-lg shadow-sm border p-6 ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700"
                    : "bg-white border-gray-200"
                }`}>
                <div className="flex items-center">
                  <div
                    className={`p-3 rounded-full ${
                      theme === "dark" ? "bg-green-900" : "bg-green-100"
                    }`}>
                    <svg
                      className={`w-6 h-6 ${
                        theme === "dark" ? "text-green-400" : "text-green-600"
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p
                      className={`text-sm font-medium ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      Total Participants
                    </p>
                    <p
                      className={`text-2xl font-semibold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {dashboardData.totalRegistrations}
                    </p>
                  </div>
                </div>
              </div>

              <div
                className={`rounded-lg shadow-sm border p-6 ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700"
                    : "bg-white border-gray-200"
                }`}>
                <div className="flex items-center">
                  <div
                    className={`p-3 rounded-full ${
                      theme === "dark" ? "bg-purple-900" : "bg-purple-100"
                    }`}>
                    <svg
                      className={`w-6 h-6 ${
                        theme === "dark" ? "text-purple-400" : "text-purple-600"
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                      />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p
                      className={`text-sm font-medium ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      Registered Teams
                    </p>
                    <p
                      className={`text-2xl font-semibold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {dashboardData.totalRegisteredTeams || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8">
              {/* Events Overview */}
              <div
                className={`rounded-lg shadow-sm border ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700"
                    : "bg-white border-gray-200"
                }`}>
                <div
                  className={`px-6 py-4 border-b ${
                    theme === "dark" ? "border-gray-700" : "border-gray-200"
                  }`}>
                  <h3
                    className={`text-lg font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {user.club} Events
                  </h3>
                </div>
                <div className="p-6">
                  {!dashboardData.events ||
                  dashboardData.events.length === 0 ? (
                    <div className="text-center py-8">
                      <svg
                        className={`w-12 h-12 mx-auto mb-4 ${
                          theme === "dark" ? "text-gray-500" : "text-gray-400"
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <p
                        className={`${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}>
                        No events created yet
                      </p>
                      <button
                        onClick={() => navigate("/admin/events/create")}
                        className={`mt-2 text-sm hover:underline ${
                          theme === "dark"
                            ? "text-blue-400 hover:text-blue-300"
                            : "text-blue-600 hover:text-blue-500"
                        }`}>
                        Create your first event
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {(dashboardData.events || []).map((event, index) => {
                        const eventStats = getEventStats(event);
                        return (
                          <div
                            key={index}
                            className={`border rounded-lg shadow-sm hover:shadow-md transition-all duration-200 ${
                              theme === "dark"
                                ? "bg-gray-800 border-gray-700"
                                : "bg-white border-gray-200"
                            }`}>
                            {/* Event Header */}
                            <div
                              className={`px-6 py-4 border-b rounded-t-lg ${
                                theme === "dark"
                                  ? "bg-gradient-to-r from-gray-700 to-gray-600 border-gray-700"
                                  : "bg-gradient-to-r from-blue-50 to-indigo-50 border-gray-200"
                              }`}>
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <div
                                      className={`p-2 rounded-lg ${
                                        theme === "dark"
                                          ? "bg-blue-900"
                                          : "bg-blue-100"
                                      }`}>
                                      {eventStats.isGroupEvent ? (
                                        <Users
                                          className={`w-5 h-5 ${
                                            theme === "dark"
                                              ? "text-blue-400"
                                              : "text-blue-600"
                                          }`}
                                        />
                                      ) : (
                                        <UserCheck
                                          className={`w-5 h-5 ${
                                            theme === "dark"
                                              ? "text-blue-400"
                                              : "text-blue-600"
                                          }`}
                                        />
                                      )}
                                    </div>
                                    <div>
                                      <h4
                                        className={`text-lg font-semibold ${
                                          theme === "dark"
                                            ? "text-white"
                                            : "text-gray-900"
                                        }`}>
                                        {event.name}
                                      </h4>
                                      <p
                                        className={`text-sm ${
                                          theme === "dark"
                                            ? "text-gray-400"
                                            : "text-gray-500"
                                        }`}>
                                        Event ID: {event.event_id}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Event Type Badge */}
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        eventStats.isGroupEvent
                                          ? theme === "dark"
                                            ? "bg-purple-900 text-purple-300"
                                            : "bg-purple-100 text-purple-800"
                                          : theme === "dark"
                                          ? "bg-green-900 text-green-300"
                                          : "bg-green-100 text-green-800"
                                      }`}>
                                      {eventStats.isGroupEvent
                                        ? "Team Event"
                                        : "Individual Event"}
                                    </span>
                                    {event.maxApplications && (
                                      <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                          theme === "dark"
                                            ? "bg-blue-900 text-blue-300"
                                            : "bg-blue-100 text-blue-800"
                                        }`}>
                                        <Target className="w-3 h-3 mr-1" />
                                        {eventStats.occupancyRate}% filled
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-col items-end gap-2">
                                  <button
                                    onClick={() =>
                                      navigate(`/edit-event/${event._id}`)
                                    }
                                    className={`inline-flex items-center px-3 py-1.5 border text-sm font-medium rounded-md transition-colors ${
                                      theme === "dark"
                                        ? "border-blue-600 text-blue-400 bg-blue-900 hover:bg-blue-800 hover:border-blue-500"
                                        : "border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 hover:border-blue-300"
                                    }`}>
                                    Edit Event
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Event Statistics Grid */}
                            <div className="p-6">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <div
                                  className={`p-4 rounded-lg border ${
                                    theme === "dark"
                                      ? "bg-blue-900 border-blue-700"
                                      : "bg-blue-50 border-blue-100"
                                  }`}>
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p
                                        className={`text-sm font-medium ${
                                          theme === "dark"
                                            ? "text-blue-300"
                                            : "text-blue-900"
                                        }`}>
                                        Total Participants
                                      </p>
                                      <p
                                        className={`text-2xl font-bold ${
                                          theme === "dark"
                                            ? "text-blue-400"
                                            : "text-blue-600"
                                        }`}>
                                        {eventStats.totalParticipants}
                                      </p>
                                    </div>
                                    <Users
                                      className={`w-8 h-8 ${
                                        theme === "dark"
                                          ? "text-blue-500"
                                          : "text-blue-400"
                                      }`}
                                    />
                                  </div>
                                </div>

                                {eventStats.isGroupEvent && (
                                  <div
                                    className={`p-4 rounded-lg border ${
                                      theme === "dark"
                                        ? "bg-purple-900 border-purple-700"
                                        : "bg-purple-50 border-purple-100"
                                    }`}>
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p
                                          className={`text-sm font-medium ${
                                            theme === "dark"
                                              ? "text-purple-300"
                                              : "text-purple-900"
                                          }`}>
                                          Teams Registered
                                        </p>
                                        <p
                                          className={`text-2xl font-bold ${
                                            theme === "dark"
                                              ? "text-purple-400"
                                              : "text-purple-600"
                                          }`}>
                                          {eventStats.totalTeams}
                                        </p>
                                      </div>
                                      <Trophy
                                        className={`w-8 h-8 ${
                                          theme === "dark"
                                            ? "text-purple-500"
                                            : "text-purple-400"
                                        }`}
                                      />
                                    </div>
                                  </div>
                                )}

                                {event.maxApplications && (
                                  <div
                                    className={`p-4 rounded-lg border ${
                                      theme === "dark"
                                        ? "bg-green-900 border-green-700"
                                        : "bg-green-50 border-green-100"
                                    }`}>
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p
                                          className={`text-sm font-medium ${
                                            theme === "dark"
                                              ? "text-green-300"
                                              : "text-green-900"
                                          }`}>
                                          Available Seats
                                        </p>
                                        <p
                                          className={`text-2xl font-bold ${
                                            theme === "dark"
                                              ? "text-green-400"
                                              : "text-green-600"
                                          }`}>
                                          {eventStats.availableSeats}
                                        </p>
                                      </div>
                                      <MapPin
                                        className={`w-8 h-8 ${
                                          theme === "dark"
                                            ? "text-green-500"
                                            : "text-green-400"
                                        }`}
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Additional Stats for Group Events */}
                              {eventStats.isGroupEvent &&
                                eventStats.totalTeams > 0 && (
                                  <div
                                    className={`mb-6 p-4 rounded-lg border ${
                                      theme === "dark"
                                        ? "bg-gray-700 border-gray-600"
                                        : "bg-gray-50 border-gray-200"
                                    }`}>
                                    <h5
                                      className={`font-medium mb-3 flex items-center ${
                                        theme === "dark"
                                          ? "text-white"
                                          : "text-gray-900"
                                      }`}>
                                      <BarChart3 className="w-4 h-4 mr-2" />
                                      Team Analytics
                                    </h5>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="text-center">
                                        <p
                                          className={`text-2xl font-bold ${
                                            theme === "dark"
                                              ? "text-cyan-400"
                                              : "text-cyan-600"
                                          }`}>
                                          {eventStats.totalTeams}
                                        </p>
                                        <p
                                          className={`text-sm ${
                                            theme === "dark"
                                              ? "text-gray-300"
                                              : "text-gray-600"
                                          }`}>
                                          Active Teams
                                        </p>
                                      </div>
                                      <div className="text-center">
                                        <p
                                          className={`text-2xl font-bold ${
                                            theme === "dark"
                                              ? "text-pink-400"
                                              : "text-pink-600"
                                          }`}>
                                          {(
                                            (eventStats.totalParticipants /
                                              (eventStats.maxSeats ||
                                                eventStats.totalParticipants)) *
                                            100
                                          ).toFixed(0)}
                                          %
                                        </p>
                                        <p
                                          className={`text-sm ${
                                            theme === "dark"
                                              ? "text-gray-300"
                                              : "text-gray-600"
                                          }`}>
                                          Participation Rate
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}

                              {/* Quick Actions */}
                              <div
                                className={`flex items-center justify-between pt-4 border-t ${
                                  theme === "dark"
                                    ? "border-gray-700"
                                    : "border-gray-200"
                                }`}>
                                <div
                                  className={`flex items-center text-sm ${
                                    theme === "dark"
                                      ? "text-gray-400"
                                      : "text-gray-500"
                                  }`}>
                                  <Clock className="w-4 h-4 mr-1" />
                                  Last updated:{" "}
                                  {new Date(
                                    dashboardData.lastUpdated
                                  ).toLocaleDateString()}
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => {
                                      if (!showRegistrationsView) {
                                        setShowRegistrationsView(true);
                                      }
                                      // Scroll to the registrations section
                                      setTimeout(() => {
                                        const element = document.getElementById(
                                          `event-details-${index}`
                                        );
                                        if (element) {
                                          element.scrollIntoView({
                                            behavior: "smooth",
                                            block: "start",
                                          });
                                        }
                                      }, 100);
                                    }}
                                    className={`inline-flex items-center px-3 py-1 text-xs font-medium border rounded-md transition-colors ${
                                      theme === "dark"
                                        ? "text-blue-400 bg-blue-900 border-blue-700 hover:bg-blue-800 hover:border-blue-600"
                                        : "text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-300"
                                    }`}>
                                    <Eye className="w-3 h-3 mr-1" />
                                    View Details
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div
              className={`mt-8 rounded-lg shadow-sm border p-6 ${
                theme === "dark"
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              }`}>
              <h3
                className={`text-lg font-semibold mb-4 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  onClick={() =>
                    setShowRegistrationsView(!showRegistrationsView)
                  }
                  className={`flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md transition-colors ${
                    theme === "dark"
                      ? "text-white bg-green-600 hover:bg-green-700 focus:ring-green-500"
                      : "text-white bg-green-600 hover:bg-green-700 focus:ring-green-500"
                  } focus:outline-none focus:ring-2 focus:ring-offset-2`}>
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                  {showRegistrationsView ? "Hide" : "View"} Event Registrations
                </button>
                <button
                  onClick={() => navigate("/admin/events/create")}
                  className={`flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md transition-colors ${
                    theme === "dark"
                      ? "text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500"
                      : "text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500"
                  } focus:outline-none focus:ring-2 focus:ring-offset-2`}>
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Create New Event
                </button>
                <button
                  onClick={() => navigate("/")}
                  className={`flex items-center justify-center px-4 py-2 border text-sm font-medium rounded-md transition-colors ${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 bg-gray-700 hover:bg-gray-600 hover:text-white focus:ring-gray-500"
                      : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-blue-500"
                  } focus:outline-none focus:ring-2 focus:ring-offset-2`}>
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  View All Events
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className={`flex items-center justify-center px-4 py-2 border text-sm font-medium rounded-md transition-colors ${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 bg-gray-700 hover:bg-gray-600 hover:text-white focus:ring-gray-500"
                      : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-blue-500"
                  } focus:outline-none focus:ring-2 focus:ring-offset-2`}>
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  Refresh Data
                </button>
              </div>
            </div>

            {/* Detailed Event Registrations View */}
            {showRegistrationsView && (
              <div
                className={`mt-8 rounded-lg shadow-sm border ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700"
                    : "bg-white border-gray-200"
                }`}>
                <div
                  className={`px-6 py-4 border-b flex items-center justify-between ${
                    theme === "dark" ? "border-gray-700" : "border-gray-200"
                  }`}>
                  <h3
                    className={`text-lg font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    Event Registrations - {dashboardData.clubName}
                  </h3>
                  {dashboardData.lastUpdated && (
                    <span
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-400" : "text-gray-500"
                      }`}>
                      Last updated:{" "}
                      {new Date(dashboardData.lastUpdated).toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="p-6">
                  {dashboardData.events.length === 0 ? (
                    <p
                      className={`text-center py-8 ${
                        theme === "dark" ? "text-gray-400" : "text-gray-500"
                      }`}>
                      No events found
                    </p>
                  ) : (
                    <>
                      {/* Summary Stats */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div
                          className={`p-4 rounded-lg ${
                            theme === "dark" ? "bg-blue-900" : "bg-blue-50"
                          }`}>
                          <h4
                            className={`text-sm font-medium ${
                              theme === "dark"
                                ? "text-blue-300"
                                : "text-blue-900"
                            }`}>
                            Total Events
                          </h4>
                          <p
                            className={`text-2xl font-bold ${
                              theme === "dark"
                                ? "text-blue-400"
                                : "text-blue-600"
                            }`}>
                            {dashboardData.totalEvents}
                          </p>
                        </div>
                        <div
                          className={`p-4 rounded-lg ${
                            theme === "dark" ? "bg-green-900" : "bg-green-50"
                          }`}>
                          <h4
                            className={`text-sm font-medium ${
                              theme === "dark"
                                ? "text-green-300"
                                : "text-green-900"
                            }`}>
                            Total Participants
                          </h4>
                          <p
                            className={`text-2xl font-bold ${
                              theme === "dark"
                                ? "text-green-400"
                                : "text-green-600"
                            }`}>
                            {dashboardData.totalRegistrations}
                          </p>
                        </div>
                        <div
                          className={`p-4 rounded-lg ${
                            theme === "dark" ? "bg-orange-900" : "bg-orange-50"
                          }`}>
                          <h4
                            className={`text-sm font-medium ${
                              theme === "dark"
                                ? "text-orange-300"
                                : "text-orange-900"
                            }`}>
                            Registered Teams
                          </h4>
                          <p
                            className={`text-2xl font-bold ${
                              theme === "dark"
                                ? "text-orange-400"
                                : "text-orange-600"
                            }`}>
                            {dashboardData.totalRegisteredTeams || 0}
                          </p>
                        </div>
                        <div
                          className={`p-4 rounded-lg ${
                            theme === "dark" ? "bg-purple-900" : "bg-purple-50"
                          }`}>
                          <h4
                            className={`text-sm font-medium ${
                              theme === "dark"
                                ? "text-purple-300"
                                : "text-purple-900"
                            }`}>
                            Recent (7 days)
                          </h4>
                          <p
                            className={`text-2xl font-bold ${
                              theme === "dark"
                                ? "text-purple-400"
                                : "text-purple-600"
                            }`}>
                            {dashboardData.recentRegistrations}
                          </p>
                        </div>
                      </div>

                      {/* Students by Club (Single Club for Club Admin) */}
                      <div className="space-y-6">
                        <div
                          className={`border rounded-lg ${
                            theme === "dark"
                              ? "border-gray-700"
                              : "border-gray-200"
                          }`}>
                          <div
                            className={`px-4 py-3 border-b ${
                              theme === "dark"
                                ? "bg-gradient-to-r from-gray-700 to-gray-600 border-gray-700"
                                : "bg-gradient-to-r from-indigo-50 to-blue-50 border-gray-200"
                            }`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`p-2 rounded-lg ${
                                    theme === "dark"
                                      ? "bg-indigo-900"
                                      : "bg-indigo-100"
                                  }`}>
                                  <PieChart
                                    className={`w-5 h-5 ${
                                      theme === "dark"
                                        ? "text-indigo-400"
                                        : "text-indigo-600"
                                    }`}
                                  />
                                </div>
                                <div>
                                  <h4
                                    className={`font-semibold ${
                                      theme === "dark"
                                        ? "text-white"
                                        : "text-gray-900"
                                    }`}>
                                    {dashboardData.clubName} - Detailed Event
                                    Analytics
                                  </h4>
                                  <p
                                    className={`text-sm ${
                                      theme === "dark"
                                        ? "text-gray-300"
                                        : "text-gray-600"
                                    }`}>
                                    Complete breakdown of participants and team
                                    statistics
                                  </p>
                                </div>
                              </div>
                              <div
                                className={`flex items-center space-x-4 text-sm ${
                                  theme === "dark"
                                    ? "text-gray-300"
                                    : "text-gray-600"
                                }`}>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>
                                    {dashboardData.totalEvents} events
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  <span>
                                    {dashboardData.totalRegistrations}{" "}
                                    registrations
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="p-4">
                            {dashboardData.events.length === 0 ? (
                              <div className="text-center py-12">
                                <div
                                  className={`p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center ${
                                    theme === "dark"
                                      ? "bg-gray-700"
                                      : "bg-gray-100"
                                  }`}>
                                  <Calendar
                                    className={`w-8 h-8 ${
                                      theme === "dark"
                                        ? "text-gray-500"
                                        : "text-gray-400"
                                    }`}
                                  />
                                </div>
                                <p
                                  className={`mb-2 ${
                                    theme === "dark"
                                      ? "text-gray-400"
                                      : "text-gray-500"
                                  }`}>
                                  No events found
                                </p>
                                <p
                                  className={`text-sm ${
                                    theme === "dark"
                                      ? "text-gray-500"
                                      : "text-gray-400"
                                  }`}>
                                  Create your first event to see detailed
                                  analytics
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-8">
                                {dashboardData.events.map(
                                  (event, eventIndex) => {
                                    const eventStats = getEventStats(event);
                                    return (
                                      <div
                                        key={eventIndex}
                                        id={`event-details-${eventIndex}`}
                                        className={`border rounded-lg shadow-sm ${
                                          theme === "dark"
                                            ? "bg-gray-800 border-gray-700"
                                            : "bg-white border-gray-100"
                                        }`}>
                                        {/* Event Header with Enhanced Stats */}
                                        <div
                                          className={`px-6 py-4 border-b rounded-t-lg ${
                                            theme === "dark"
                                              ? "bg-gradient-to-r from-gray-700 to-gray-600 border-gray-700"
                                              : "bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200"
                                          }`}>
                                          <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                              <div
                                                className={`p-3 rounded-lg ${
                                                  eventStats.isGroupEvent
                                                    ? theme === "dark"
                                                      ? "bg-purple-900"
                                                      : "bg-purple-100"
                                                    : theme === "dark"
                                                    ? "bg-green-900"
                                                    : "bg-green-100"
                                                }`}>
                                                {eventStats.isGroupEvent ? (
                                                  <Users
                                                    className={`w-6 h-6 ${
                                                      theme === "dark"
                                                        ? "text-purple-400"
                                                        : "text-purple-600"
                                                    }`}
                                                  />
                                                ) : (
                                                  <UserCheck
                                                    className={`w-6 h-6 ${
                                                      theme === "dark"
                                                        ? "text-green-400"
                                                        : "text-green-600"
                                                    }`}
                                                  />
                                                )}
                                              </div>
                                              <div>
                                                <h5
                                                  className={`text-xl font-semibold ${
                                                    theme === "dark"
                                                      ? "text-white"
                                                      : "text-gray-900"
                                                  }`}>
                                                  {event.name}
                                                </h5>
                                                <p
                                                  className={`text-sm ${
                                                    theme === "dark"
                                                      ? "text-gray-400"
                                                      : "text-gray-500"
                                                  }`}>
                                                  Event ID: {event.event_id}
                                                </p>
                                                <div
                                                  className={`flex items-center gap-4 text-sm mt-1 ${
                                                    theme === "dark"
                                                      ? "text-gray-400"
                                                      : "text-gray-500"
                                                  }`}>
                                                  <span
                                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                      eventStats.isGroupEvent
                                                        ? theme === "dark"
                                                          ? "bg-purple-900 text-purple-300"
                                                          : "bg-purple-100 text-purple-800"
                                                        : theme === "dark"
                                                        ? "bg-green-900 text-green-300"
                                                        : "bg-green-100 text-green-800"
                                                    }`}>
                                                    {eventStats.isGroupEvent
                                                      ? "Team Event"
                                                      : "Individual Event"}
                                                  </span>
                                                  {event.maxApplications && (
                                                    <span
                                                      className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${
                                                        theme === "dark"
                                                          ? "bg-blue-900 text-blue-300"
                                                          : "bg-blue-100 text-blue-800"
                                                      }`}>
                                                      <Target className="w-3 h-3" />
                                                      {
                                                        eventStats.availableSeats
                                                      }{" "}
                                                      / {eventStats.maxSeats}{" "}
                                                      seats available
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            </div>

                                            <div className="flex flex-col items-end gap-2">
                                              {eventStats.isGroupEvent ? (
                                                <div className="text-right">
                                                  <div className="flex items-center gap-2 mb-1">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                      <Trophy className="w-3 h-3 mr-1" />
                                                      {eventStats.totalTeams}{" "}
                                                      teams
                                                    </span>
                                                    <span
                                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                        theme === "dark"
                                                          ? "bg-blue-900 text-blue-300"
                                                          : "bg-blue-100 text-blue-800"
                                                      }`}>
                                                      <Users className="w-3 h-3 mr-1" />
                                                      {
                                                        eventStats.totalParticipants
                                                      }{" "}
                                                      participants
                                                    </span>
                                                  </div>
                                                  {eventStats.recentRegistrations >
                                                    0 && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                                      <TrendingUp className="w-3 h-3 mr-1" />
                                                      {
                                                        eventStats.recentRegistrations
                                                      }{" "}
                                                      recent
                                                    </span>
                                                  )}
                                                </div>
                                              ) : (
                                                <div className="text-right">
                                                  <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                      theme === "dark"
                                                        ? "bg-blue-900 text-blue-300"
                                                        : "bg-blue-100 text-blue-800"
                                                    }`}>
                                                    <Users className="w-3 h-3 mr-1" />
                                                    {
                                                      eventStats.totalParticipants
                                                    }{" "}
                                                    participants
                                                  </span>
                                                  {eventStats.recentRegistrations >
                                                    0 && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 ml-2">
                                                      <TrendingUp className="w-3 h-3 mr-1" />
                                                      {
                                                        eventStats.recentRegistrations
                                                      }{" "}
                                                      recent
                                                    </span>
                                                  )}
                                                </div>
                                              )}
                                            </div>
                                          </div>

                                          {/* Enhanced Statistics Bar */}
                                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                            <div
                                              className={`p-3 rounded-lg border text-center ${
                                                theme === "dark"
                                                  ? "bg-blue-900 border-blue-700"
                                                  : "bg-blue-50 border-blue-100"
                                              }`}>
                                              <div className="flex items-center justify-center mb-1">
                                                <Users
                                                  className={`w-4 h-4 mr-1 ${
                                                    theme === "dark"
                                                      ? "text-blue-400"
                                                      : "text-blue-600"
                                                  }`}
                                                />
                                              </div>
                                              <p
                                                className={`text-lg font-bold ${
                                                  theme === "dark"
                                                    ? "text-blue-300"
                                                    : "text-blue-600"
                                                }`}>
                                                {eventStats.totalParticipants}
                                              </p>
                                              <p
                                                className={`text-xs ${
                                                  theme === "dark"
                                                    ? "text-blue-400"
                                                    : "text-blue-700"
                                                }`}>
                                                Participants
                                              </p>
                                            </div>

                                            {eventStats.isGroupEvent && (
                                              <div
                                                className={`p-3 rounded-lg border text-center ${
                                                  theme === "dark"
                                                    ? "bg-purple-900 border-purple-700"
                                                    : "bg-purple-50 border-purple-100"
                                                }`}>
                                                <div className="flex items-center justify-center mb-1">
                                                  <Trophy
                                                    className={`w-4 h-4 mr-1 ${
                                                      theme === "dark"
                                                        ? "text-purple-400"
                                                        : "text-purple-600"
                                                    }`}
                                                  />
                                                </div>
                                                <p
                                                  className={`text-lg font-bold ${
                                                    theme === "dark"
                                                      ? "text-purple-300"
                                                      : "text-purple-600"
                                                  }`}>
                                                  {eventStats.totalTeams}
                                                </p>
                                                <p
                                                  className={`text-xs ${
                                                    theme === "dark"
                                                      ? "text-purple-400"
                                                      : "text-purple-700"
                                                  }`}>
                                                  Teams
                                                </p>
                                              </div>
                                            )}

                                            {event.maxApplications && (
                                              <div
                                                className={`p-3 rounded-lg border text-center ${
                                                  theme === "dark"
                                                    ? "bg-green-900 border-green-700"
                                                    : "bg-green-50 border-green-100"
                                                }`}>
                                                <div className="flex items-center justify-center mb-1">
                                                  <Target
                                                    className={`w-4 h-4 mr-1 ${
                                                      theme === "dark"
                                                        ? "text-green-400"
                                                        : "text-green-600"
                                                    }`}
                                                  />
                                                </div>
                                                <p
                                                  className={`text-lg font-bold ${
                                                    theme === "dark"
                                                      ? "text-green-300"
                                                      : "text-green-600"
                                                  }`}>
                                                  {eventStats.occupancyRate}%
                                                </p>
                                                <p
                                                  className={`text-xs ${
                                                    theme === "dark"
                                                      ? "text-green-400"
                                                      : "text-green-700"
                                                  }`}>
                                                  Filled
                                                </p>
                                              </div>
                                            )}
                                          </div>
                                        </div>

                                        {/* Display participants in a single table */}
                                        {event.event_type === "group" &&
                                        event.teams &&
                                        event.teams.length > 0 ? (
                                          // Group events: Show all participants with team names as columns
                                          <div className="overflow-x-auto">
                                            <table
                                              className={`min-w-full divide-y ${
                                                theme === "dark"
                                                  ? "divide-gray-700"
                                                  : "divide-gray-200"
                                              }`}>
                                              <thead
                                                className={
                                                  theme === "dark"
                                                    ? "bg-gray-700"
                                                    : "bg-gray-50"
                                                }>
                                                <tr>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Team
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Name
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Email
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Department
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Year
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Role
                                                  </th>
                                                </tr>
                                              </thead>
                                              <tbody
                                                className={`divide-y ${
                                                  theme === "dark"
                                                    ? "bg-gray-800 divide-gray-700"
                                                    : "bg-white divide-gray-200"
                                                }`}>
                                                {event.teams.map((team) => [
                                                  // Team leader row
                                                  <tr
                                                    key={`${team._id}-leader`}
                                                    className={
                                                      theme === "dark"
                                                        ? "bg-blue-900/20"
                                                        : "bg-blue-25"
                                                    }>
                                                    <td
                                                      className={`px-3 py-2 whitespace-nowrap text-sm font-medium ${
                                                        theme === "dark"
                                                          ? "text-blue-300"
                                                          : "text-blue-900"
                                                      }`}>
                                                      {team.teamName}
                                                    </td>
                                                    <td
                                                      className={`px-3 py-2 whitespace-nowrap text-sm font-medium ${
                                                        theme === "dark"
                                                          ? "text-white"
                                                          : "text-gray-900"
                                                      }`}>
                                                      {team.leader.name}
                                                    </td>
                                                    <td
                                                      className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                        theme === "dark"
                                                          ? "text-gray-300"
                                                          : "text-gray-600"
                                                      }`}>
                                                      {team.leader.email}
                                                    </td>
                                                    <td
                                                      className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                        theme === "dark"
                                                          ? "text-gray-300"
                                                          : "text-gray-600"
                                                      }`}>
                                                      {team.leader.dept}
                                                    </td>
                                                    <td
                                                      className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                        theme === "dark"
                                                          ? "text-gray-300"
                                                          : "text-gray-600"
                                                      }`}>
                                                      {team.leader.year}
                                                    </td>
                                                    <td className="px-3 py-2 whitespace-nowrap">
                                                      <span
                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                          theme === "dark"
                                                            ? "bg-yellow-900 text-yellow-300"
                                                            : "bg-yellow-100 text-yellow-800"
                                                        }`}>
                                                        Leader
                                                      </span>
                                                    </td>
                                                  </tr>,
                                                  // Team members rows
                                                  ...team.members.map(
                                                    (member, memberIndex) => (
                                                      <tr
                                                        key={`${team._id}-member-${memberIndex}`}>
                                                        <td
                                                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                            theme === "dark"
                                                              ? "text-gray-400"
                                                              : "text-gray-500"
                                                          }`}>
                                                          {/* Empty for members, team name only shows for leader */}
                                                        </td>
                                                        <td
                                                          className={`px-3 py-2 whitespace-nowrap text-sm font-medium ${
                                                            theme === "dark"
                                                              ? "text-white"
                                                              : "text-gray-900"
                                                          }`}>
                                                          {member.name}
                                                        </td>
                                                        <td
                                                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                            theme === "dark"
                                                              ? "text-gray-300"
                                                              : "text-gray-600"
                                                          }`}>
                                                          {member.email}
                                                        </td>
                                                        <td
                                                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                            theme === "dark"
                                                              ? "text-gray-300"
                                                              : "text-gray-600"
                                                          }`}>
                                                          {member.dept}
                                                        </td>
                                                        <td
                                                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                            theme === "dark"
                                                              ? "text-gray-300"
                                                              : "text-gray-600"
                                                          }`}>
                                                          {member.year}
                                                        </td>
                                                        <td className="px-3 py-2 whitespace-nowrap">
                                                          <span
                                                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                              theme === "dark"
                                                                ? "bg-green-900 text-green-300"
                                                                : "bg-green-100 text-green-800"
                                                            }`}>
                                                            Member
                                                          </span>
                                                        </td>
                                                      </tr>
                                                    )
                                                  ),
                                                ])}
                                              </tbody>
                                            </table>
                                          </div>
                                        ) : event.registrations &&
                                          event.registrations.length > 0 ? (
                                          // Individual events: Show participants without team column
                                          <div className="overflow-x-auto">
                                            <table
                                              className={`min-w-full divide-y ${
                                                theme === "dark"
                                                  ? "divide-gray-700"
                                                  : "divide-gray-200"
                                              }`}>
                                              <thead
                                                className={
                                                  theme === "dark"
                                                    ? "bg-gray-700"
                                                    : "bg-gray-50"
                                                }>
                                                <tr>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Name
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Email
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Department
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Year
                                                  </th>
                                                  <th
                                                    className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                                                      theme === "dark"
                                                        ? "text-gray-300"
                                                        : "text-gray-500"
                                                    }`}>
                                                    Registered
                                                  </th>
                                                </tr>
                                              </thead>
                                              <tbody
                                                className={`divide-y ${
                                                  theme === "dark"
                                                    ? "bg-gray-800 divide-gray-700"
                                                    : "bg-white divide-gray-200"
                                                }`}>
                                                {event.registrations.map(
                                                  (reg, regIndex) => (
                                                    <tr
                                                      key={regIndex}
                                                      className={
                                                        theme === "dark"
                                                          ? "hover:bg-gray-700"
                                                          : "hover:bg-gray-50"
                                                      }>
                                                      <td
                                                        className={`px-3 py-2 whitespace-nowrap text-sm font-medium ${
                                                          theme === "dark"
                                                            ? "text-white"
                                                            : "text-gray-900"
                                                        }`}>
                                                        {reg.userName}
                                                      </td>
                                                      <td
                                                        className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                          theme === "dark"
                                                            ? "text-gray-300"
                                                            : "text-gray-600"
                                                        }`}>
                                                        {reg.userEmail}
                                                      </td>
                                                      <td
                                                        className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                          theme === "dark"
                                                            ? "text-gray-300"
                                                            : "text-gray-600"
                                                        }`}>
                                                        {reg.userDept}
                                                      </td>
                                                      <td
                                                        className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                          theme === "dark"
                                                            ? "text-gray-300"
                                                            : "text-gray-600"
                                                        }`}>
                                                        {reg.userYear}
                                                      </td>
                                                      <td
                                                        className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                          theme === "dark"
                                                            ? "text-gray-400"
                                                            : "text-gray-500"
                                                        }`}>
                                                        {reg.registeredAt
                                                          ? new Date(
                                                              reg.registeredAt
                                                            ).toLocaleDateString()
                                                          : "N/A"}
                                                      </td>
                                                    </tr>
                                                  )
                                                )}
                                              </tbody>
                                            </table>
                                          </div>
                                        ) : (
                                          <p
                                            className={`text-center py-8 ${
                                              theme === "dark"
                                                ? "text-gray-400"
                                                : "text-gray-500"
                                            }`}>
                                            No registrations yet
                                          </p>
                                        )}
                                      </div>
                                    );
                                  }
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

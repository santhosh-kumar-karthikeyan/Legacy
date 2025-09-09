import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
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
  Building2,
} from "lucide-react";

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    totalEvents: 0,
    totalUsers: 0,
    totalAdmins: 0,
    totalRegistrations: 0,
    recentRegistrations: 0,
    adminsByClub: [],
    registrationsByClub: [],
    verifiedUsers: 0,
    unverifiedUsers: 0,
    pendingInvites: 0,
    allEvents: [],
    lastUpdated: null,
  });
  const [eventsData, setEventsData] = useState({
    clubs: [],
    totalClubs: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    lastUpdated: null,
  });
  const [showEventsView, setShowEventsView] = useState(false);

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

  // Fetch events with registrations data
  const fetchEventsData = async () => {
    try {
      setEventsLoading(true);
      const response = await adminAPI.getEventsWithRegistrations();

      if (response.success) {
        setEventsData(response);
      } else {
        console.error("Failed to fetch events data");
      }
    } catch (error) {
      console.error("Error fetching events data:", error);
    } finally {
      setEventsLoading(false);
    }
  };

  // Redirect if not super admin
  useEffect(() => {
    if (user && !user.isSuperAdmin) {
      navigate("/admin/dashboard");
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      // Only fetch data if user is authenticated and is super admin
      if (!user || !user.isSuperAdmin) {
        return;
      }

      try {
        setLoading(true);

        // Fetch comprehensive dashboard stats
        const statsResponse = await adminAPI.getDashboardStats();
        if (statsResponse.success) {
          const stats = statsResponse.stats;

          // Fetch detailed admins by club data
          const adminsResponse = await adminAPI.getAdminsByClub();
          let adminsByClub = [];

          if (adminsResponse.success) {
            adminsByClub = adminsResponse.adminsByClub.map((club) => ({
              club: club._id,
              count: club.count,
              admins: club.admins || [],
            }));
          } else {
            // Fallback to basic club count data if detailed fetch fails
            adminsByClub = stats.adminsByClub.map((club) => ({
              club: club._id,
              count: club.count,
              admins: [],
            }));
          }

          // Fetch all events for registration breakdown by club
          const eventsResponse = await adminAPI.getAllEvents();
          let registrationsByClub = [];

          if (eventsResponse.success) {
            const events = eventsResponse.events || [];
            registrationsByClub = events
              .reduce((acc, event) => {
                const club = event.clubInCharge || "Unknown";
                const count = event.applications?.length || 0;

                const existingClub = acc.find((item) => item.club === club);
                if (existingClub) {
                  existingClub.registrations += count;
                  existingClub.events += 1;
                } else {
                  acc.push({ club, registrations: count, events: 1 });
                }
                return acc;
              }, [])
              .sort((a, b) => b.registrations - a.registrations);
          }

          setDashboardData({
            totalEvents: stats.totalEvents,
            totalUsers: stats.totalUsers,
            totalAdmins: stats.totalAdmins,
            totalRegistrations: stats.totalApplications,
            recentRegistrations: stats.recentRegistrations,
            adminsByClub,
            registrationsByClub,
            verifiedUsers: stats.verifiedUsers,
            unverifiedUsers: stats.unverifiedUsers,
            pendingInvites: stats.pendingInvites,
          });
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]); // Only depend on user, fetch once when user loads

  if (!user || !user.isSuperAdmin) {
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
            Super Admin Dashboard
          </h1>
          <p
            className={`mt-2 ${
              theme === "dark" ? "text-gray-300" : "text-gray-600"
            }`}>
            Overview of all system activities and statistics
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
                      Total Events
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
                      Total Registrations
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
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p
                      className={`text-sm font-medium ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      Active Clubs
                    </p>
                    <p
                      className={`text-2xl font-semibold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {dashboardData.adminsByClub.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Admins by Club */}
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
                    Admins by Club
                  </h3>
                </div>
                <div className="p-6">
                  {dashboardData.adminsByClub.length === 0 ? (
                    <p
                      className={`text-center py-8 ${
                        theme === "dark" ? "text-gray-400" : "text-gray-500"
                      }`}>
                      No clubs found
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {dashboardData.adminsByClub.map((clubData, index) => (
                        <div
                          key={index}
                          className={`flex items-center justify-between p-4 rounded-lg ${
                            theme === "dark" ? "bg-gray-700" : "bg-gray-50"
                          }`}>
                          <div>
                            <h4
                              className={`font-medium ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              {clubData.club}
                            </h4>
                            <div
                              className={`text-sm mt-1 ${
                                theme === "dark"
                                  ? "text-gray-300"
                                  : "text-gray-600"
                              }`}>
                              {clubData.admins && clubData.admins.length > 0 ? (
                                clubData.admins.map((admin, i) => (
                                  <span key={i} className="inline-block mr-2">
                                    {admin.name} ({admin.email})
                                    {i < clubData.admins.length - 1 && ","}
                                  </span>
                                ))
                              ) : (
                                <span
                                  className={`${
                                    theme === "dark"
                                      ? "text-gray-500"
                                      : "text-gray-400"
                                  }`}>
                                  No admins assigned
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              theme === "dark"
                                ? "bg-blue-900 text-blue-300"
                                : "bg-blue-100 text-blue-800"
                            }`}>
                            {clubData.admins.length} admin
                            {clubData.admins.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Registrations by Club */}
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
                    Registrations by Club
                  </h3>
                </div>
                <div className="p-6">
                  {dashboardData.registrationsByClub.length === 0 ? (
                    <p
                      className={`text-center py-8 ${
                        theme === "dark" ? "text-gray-400" : "text-gray-500"
                      }`}>
                      No registrations found
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {dashboardData.registrationsByClub.map(
                        (clubData, index) => (
                          <div
                            key={index}
                            className={`flex items-center justify-between p-4 rounded-lg ${
                              theme === "dark" ? "bg-gray-700" : "bg-gray-50"
                            }`}>
                            <div>
                              <h4
                                className={`font-medium ${
                                  theme === "dark"
                                    ? "text-white"
                                    : "text-gray-900"
                                }`}>
                                {clubData.club}
                              </h4>
                              <p
                                className={`text-sm ${
                                  theme === "dark"
                                    ? "text-gray-300"
                                    : "text-gray-600"
                                }`}>
                                {clubData.events} event
                                {clubData.events !== 1 ? "s" : ""}
                              </p>
                            </div>
                            <div className="text-right">
                              <span
                                className={`text-lg font-semibold ${
                                  theme === "dark"
                                    ? "text-white"
                                    : "text-gray-900"
                                }`}>
                                {clubData.registrations}
                              </span>
                              <p
                                className={`text-xs ${
                                  theme === "dark"
                                    ? "text-gray-400"
                                    : "text-gray-500"
                                }`}>
                                registrations
                              </p>
                            </div>
                          </div>
                        )
                      )}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  onClick={() => {
                    setShowEventsView(!showEventsView);
                    if (!showEventsView && eventsData.clubs.length === 0) {
                      fetchEventsData();
                    }
                  }}
                  className={`flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    theme === "dark"
                      ? "bg-green-600 hover:bg-green-700 focus:ring-green-500 focus:ring-offset-gray-800"
                      : "bg-green-600 hover:bg-green-700 focus:ring-green-500"
                  }`}>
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
                  {showEventsView ? "Hide" : "View"} Detailed Events
                </button>
                <button
                  onClick={() => navigate("/admin/invite")}
                  className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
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
                  Invite Admin
                </button>
                <button
                  onClick={() => navigate("/admin/clubs")}
                  className={`flex items-center justify-center px-4 py-2 border text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 bg-gray-800 hover:bg-gray-700"
                      : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
                  }`}>
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  View All Clubs
                </button>
                <button
                  onClick={() => navigate("/admin/events/create")}
                  className={`flex items-center justify-center px-4 py-2 border text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 bg-gray-800 hover:bg-gray-700"
                      : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
                  }`}>
                  <svg
                    className="w-4 h-4 mr-2"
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
                  Create Event
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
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

            {/* Detailed Events and Registrations View */}
            {showEventsView && (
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
                    Events & Registrations by Club
                  </h3>
                  {eventsData.lastUpdated && (
                    <span
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-400" : "text-gray-500"
                      }`}>
                      Last updated:{" "}
                      {new Date(eventsData.lastUpdated).toLocaleString()}
                    </span>
                  )}
                </div>

                {eventsLoading ? (
                  <div className="flex justify-center items-center h-32">
                    <div
                      className={`animate-spin rounded-full h-8 w-8 border-b-2 ${
                        theme === "dark" ? "border-blue-400" : "border-blue-600"
                      }`}></div>
                  </div>
                ) : (
                  <div className="p-6">
                    {eventsData.clubs.length === 0 ? (
                      <p
                        className={`text-center py-8 ${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}>
                        No events found
                      </p>
                    ) : (
                      <>
                        {/* Summary Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                          <div
                            className={`p-4 rounded-lg ${
                              theme === "dark"
                                ? "bg-blue-900/30 border border-blue-700"
                                : "bg-blue-50"
                            }`}>
                            <h4
                              className={`text-sm font-medium ${
                                theme === "dark"
                                  ? "text-blue-300"
                                  : "text-blue-900"
                              }`}>
                              Total Clubs
                            </h4>
                            <p
                              className={`text-2xl font-bold ${
                                theme === "dark"
                                  ? "text-blue-400"
                                  : "text-blue-600"
                              }`}>
                              {eventsData.totalClubs}
                            </p>
                          </div>
                          <div
                            className={`p-4 rounded-lg ${
                              theme === "dark"
                                ? "bg-green-900/30 border border-green-700"
                                : "bg-green-50"
                            }`}>
                            <h4
                              className={`text-sm font-medium ${
                                theme === "dark"
                                  ? "text-green-300"
                                  : "text-green-900"
                              }`}>
                              Total Events
                            </h4>
                            <p
                              className={`text-2xl font-bold ${
                                theme === "dark"
                                  ? "text-green-400"
                                  : "text-green-600"
                              }`}>
                              {eventsData.totalEvents}
                            </p>
                          </div>
                          <div
                            className={`p-4 rounded-lg ${
                              theme === "dark"
                                ? "bg-purple-900/30 border border-purple-700"
                                : "bg-purple-50"
                            }`}>
                            <h4
                              className={`text-sm font-medium ${
                                theme === "dark"
                                  ? "text-purple-300"
                                  : "text-purple-900"
                              }`}>
                              Total Registrations
                            </h4>
                            <p
                              className={`text-2xl font-bold ${
                                theme === "dark"
                                  ? "text-purple-400"
                                  : "text-purple-600"
                              }`}>
                              {eventsData.totalRegistrations}
                            </p>
                          </div>
                        </div>

                        {/* Clubs and Events */}
                        <div className="space-y-8">
                          {eventsData.clubs.map((clubData, clubIndex) => (
                            <div
                              key={clubIndex}
                              className={`border rounded-xl shadow-lg ${
                                theme === "dark"
                                  ? "bg-gray-900 border-gray-600 shadow-gray-900/50"
                                  : "bg-white border-gray-200 shadow-gray-200/50"
                              }`}>
                              <div
                                className={`px-6 py-4 border-b ${
                                  theme === "dark"
                                    ? "bg-gradient-to-r from-slate-800 via-gray-800 to-slate-800 border-gray-600"
                                    : "bg-gradient-to-r from-blue-50 to-indigo-50 border-gray-200"
                                }`}>
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`p-3 rounded-lg ${
                                        theme === "dark"
                                          ? "bg-blue-900/60 ring-1 ring-blue-700"
                                          : "bg-blue-100"
                                      }`}>
                                      <Building2
                                        className={`w-6 h-6 ${
                                          theme === "dark"
                                            ? "text-blue-300"
                                            : "text-blue-600"
                                        }`}
                                      />
                                    </div>
                                    <div>
                                      <h4
                                        className={`text-xl font-semibold ${
                                          theme === "dark"
                                            ? "text-gray-100"
                                            : "text-gray-900"
                                        }`}>
                                        {clubData.clubName}
                                      </h4>
                                      <p
                                        className={`text-sm ${
                                          theme === "dark"
                                            ? "text-gray-300"
                                            : "text-gray-600"
                                        }`}>
                                        Club Event Analytics & Participant
                                        Overview
                                      </p>
                                    </div>
                                  </div>
                                  <div
                                    className={`flex items-center space-x-6 text-sm ${
                                      theme === "dark"
                                        ? "text-gray-300"
                                        : "text-gray-600"
                                    }`}>
                                    <div className="text-center">
                                      <div className="flex items-center gap-1 justify-center">
                                        <Calendar className="w-4 h-4" />
                                        <span
                                          className={`font-semibold ${
                                            theme === "dark"
                                              ? "text-blue-300"
                                              : "text-blue-600"
                                          }`}>
                                          {clubData.totalEvents}
                                        </span>
                                      </div>
                                      <p
                                        className={`text-xs ${
                                          theme === "dark"
                                            ? "text-gray-400"
                                            : "text-gray-500"
                                        }`}>
                                        Events
                                      </p>
                                    </div>
                                    <div className="text-center">
                                      <div className="flex items-center gap-1 justify-center">
                                        <Users className="w-4 h-4" />
                                        <span
                                          className={`font-semibold ${
                                            theme === "dark"
                                              ? "text-green-300"
                                              : "text-green-600"
                                          }`}>
                                          {clubData.totalRegistrations}
                                        </span>
                                      </div>
                                      <p
                                        className={`text-xs ${
                                          theme === "dark"
                                            ? "text-gray-400"
                                            : "text-gray-500"
                                        }`}>
                                        Registrations
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="p-6">
                                {clubData.events.length === 0 ? (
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
                                      This club hasn't created any events yet
                                    </p>
                                  </div>
                                ) : (
                                  <div className="space-y-6">
                                    {clubData.events.map(
                                      (event, eventIndex) => {
                                        const eventStats = getEventStats(event);
                                        return (
                                          <div
                                            key={eventIndex}
                                            className={`border rounded-lg shadow-md ${
                                              theme === "dark"
                                                ? "bg-slate-800 border-gray-600 shadow-slate-900/50"
                                                : "bg-white border-gray-100 shadow-gray-100/50"
                                            }`}>
                                            {/* Event Header with Enhanced Stats */}
                                            <div
                                              className={`px-6 py-4 border-b rounded-t-lg ${
                                                theme === "dark"
                                                  ? "bg-gradient-to-r from-slate-700 via-gray-700 to-slate-700 border-gray-600"
                                                  : "bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200"
                                              }`}>
                                              <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                  <div
                                                    className={`p-3 rounded-lg ${
                                                      eventStats.isGroupEvent
                                                        ? theme === "dark"
                                                          ? "bg-purple-900/60 ring-1 ring-purple-700"
                                                          : "bg-purple-100"
                                                        : theme === "dark"
                                                        ? "bg-green-900/60 ring-1 ring-green-700"
                                                        : "bg-green-100"
                                                    }`}>
                                                    {eventStats.isGroupEvent ? (
                                                      <Users
                                                        className={`w-6 h-6 ${
                                                          theme === "dark"
                                                            ? "text-purple-300"
                                                            : "text-purple-600"
                                                        }`}
                                                      />
                                                    ) : (
                                                      <UserCheck
                                                        className={`w-6 h-6 ${
                                                          theme === "dark"
                                                            ? "text-green-300"
                                                            : "text-green-600"
                                                        }`}
                                                      />
                                                    )}
                                                  </div>
                                                  <div>
                                                    <h5
                                                      className={`text-xl font-semibold ${
                                                        theme === "dark"
                                                          ? "text-gray-100"
                                                          : "text-gray-900"
                                                      }`}>
                                                      {event.name}
                                                    </h5>
                                                    <p
                                                      className={`text-sm ${
                                                        theme === "dark"
                                                          ? "text-gray-300"
                                                          : "text-gray-500"
                                                      }`}>
                                                      Event ID: {event.event_id}
                                                    </p>
                                                    <div
                                                      className={`flex items-center gap-4 text-sm mt-1 ${
                                                        theme === "dark"
                                                          ? "text-gray-300"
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
                                                          /{" "}
                                                          {eventStats.maxSeats}{" "}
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
                                                        <span
                                                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                            theme === "dark"
                                                              ? "bg-green-900 text-green-300"
                                                              : "bg-green-100 text-green-800"
                                                          }`}>
                                                          <Trophy className="w-3 h-3 mr-1" />
                                                          {
                                                            eventStats.totalTeams
                                                          }{" "}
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
                                                        <span
                                                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                            theme === "dark"
                                                              ? "bg-orange-900 text-orange-300"
                                                              : "bg-orange-100 text-orange-800"
                                                          }`}>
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
                                                        <span
                                                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ml-2 ${
                                                            theme === "dark"
                                                              ? "bg-orange-900 text-orange-300"
                                                              : "bg-orange-100 text-orange-800"
                                                          }`}>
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
                                              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                <div
                                                  className={`p-3 rounded-lg border text-center ${
                                                    theme === "dark"
                                                      ? "bg-blue-950/50 border-blue-800 ring-1 ring-blue-800/50"
                                                      : "bg-blue-50 border-blue-100"
                                                  }`}>
                                                  <div className="flex items-center justify-center mb-1">
                                                    <Users
                                                      className={`w-4 h-4 mr-1 ${
                                                        theme === "dark"
                                                          ? "text-blue-300"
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
                                                    {
                                                      eventStats.totalParticipants
                                                    }
                                                  </p>
                                                  <p
                                                    className={`text-xs ${
                                                      theme === "dark"
                                                        ? "text-blue-200"
                                                        : "text-blue-700"
                                                    }`}>
                                                    Participants
                                                  </p>
                                                </div>

                                                {eventStats.isGroupEvent && (
                                                  <div
                                                    className={`p-3 rounded-lg border text-center ${
                                                      theme === "dark"
                                                        ? "bg-purple-950/50 border-purple-800 ring-1 ring-purple-800/50"
                                                        : "bg-purple-50 border-purple-100"
                                                    }`}>
                                                    <div className="flex items-center justify-center mb-1">
                                                      <Trophy
                                                        className={`w-4 h-4 mr-1 ${
                                                          theme === "dark"
                                                            ? "text-purple-300"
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
                                                          ? "text-purple-200"
                                                          : "text-purple-700"
                                                      }`}>
                                                      Teams
                                                    </p>
                                                  </div>
                                                )}

                                                {event.maxApplications && (
                                                  <div className="bg-green-50 p-3 rounded-lg border border-green-100 text-center">
                                                    <div className="flex items-center justify-center mb-1">
                                                      <Target className="w-4 h-4 text-green-600 mr-1" />
                                                    </div>
                                                    <p className="text-lg font-bold text-green-600">
                                                      {eventStats.occupancyRate}
                                                      %
                                                    </p>
                                                    <p className="text-xs text-green-700">
                                                      Filled
                                                    </p>
                                                  </div>
                                                )}
                                              </div>
                                            </div>{" "}
                                            {/* Display participants in table format */}
                                            <div className="p-6">
                                              {event.event_type === "group" &&
                                              event.teams &&
                                              event.teams.length > 0 ? (
                                                // Group events: Show all participants with team names as columns
                                                <div className="overflow-x-auto">
                                                  <table
                                                    className={`min-w-full divide-y ${
                                                      theme === "dark"
                                                        ? "divide-gray-600"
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
                                                          ? "bg-gray-800 divide-gray-600"
                                                          : "bg-white divide-gray-200"
                                                      }`}>
                                                      {event.teams.map(
                                                        (team) => [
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
                                                                  ? "text-gray-200"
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
                                                              {
                                                                team.leader
                                                                  .email
                                                              }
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
                                                                  theme ===
                                                                  "dark"
                                                                    ? "bg-yellow-900/50 text-yellow-300 ring-1 ring-yellow-700"
                                                                    : "bg-yellow-100 text-yellow-800"
                                                                }`}>
                                                                Leader
                                                              </span>
                                                            </td>
                                                          </tr>,
                                                          // Team members rows
                                                          ...team.members.map(
                                                            (
                                                              member,
                                                              memberIndex
                                                            ) => (
                                                              <tr
                                                                key={`${team._id}-member-${memberIndex}`}
                                                                className={
                                                                  theme ===
                                                                  "dark"
                                                                    ? "hover:bg-gray-700"
                                                                    : "hover:bg-gray-50"
                                                                }>
                                                                <td
                                                                  className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                                    theme ===
                                                                    "dark"
                                                                      ? "text-gray-400"
                                                                      : "text-gray-500"
                                                                  }`}>
                                                                  {/* Empty for members, team name only shows for leader */}
                                                                </td>
                                                                <td
                                                                  className={`px-3 py-2 whitespace-nowrap text-sm font-medium ${
                                                                    theme ===
                                                                    "dark"
                                                                      ? "text-gray-200"
                                                                      : "text-gray-900"
                                                                  }`}>
                                                                  {member.name}
                                                                </td>
                                                                <td
                                                                  className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                                    theme ===
                                                                    "dark"
                                                                      ? "text-gray-300"
                                                                      : "text-gray-600"
                                                                  }`}>
                                                                  {member.email}
                                                                </td>
                                                                <td
                                                                  className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                                    theme ===
                                                                    "dark"
                                                                      ? "text-gray-300"
                                                                      : "text-gray-600"
                                                                  }`}>
                                                                  {member.dept}
                                                                </td>
                                                                <td
                                                                  className={`px-3 py-2 whitespace-nowrap text-sm ${
                                                                    theme ===
                                                                    "dark"
                                                                      ? "text-gray-300"
                                                                      : "text-gray-600"
                                                                  }`}>
                                                                  {member.year}
                                                                </td>
                                                                <td className="px-3 py-2 whitespace-nowrap">
                                                                  <span
                                                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                                      theme ===
                                                                      "dark"
                                                                        ? "bg-green-900/50 text-green-300 ring-1 ring-green-700"
                                                                        : "bg-green-100 text-green-800"
                                                                    }`}>
                                                                    Member
                                                                  </span>
                                                                </td>
                                                              </tr>
                                                            )
                                                          ),
                                                        ]
                                                      )}
                                                    </tbody>
                                                  </table>
                                                </div>
                                              ) : event.registrations &&
                                                event.registrations.length >
                                                  0 ? (
                                                // Individual events: Show participants without team column
                                                <div className="overflow-x-auto">
                                                  <table
                                                    className={`min-w-full divide-y ${
                                                      theme === "dark"
                                                        ? "divide-gray-600"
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
                                                          ? "bg-gray-800 divide-gray-600"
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
                                                                  ? "text-gray-200"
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
                                                <div className="text-center py-12">
                                                  <div
                                                    className={`p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center ${
                                                      theme === "dark"
                                                        ? "bg-gray-700"
                                                        : "bg-gray-100"
                                                    }`}>
                                                    <Users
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
                                                    No registrations yet
                                                  </p>
                                                  <p
                                                    className={`text-sm ${
                                                      theme === "dark"
                                                        ? "text-gray-500"
                                                        : "text-gray-400"
                                                    }`}>
                                                    Participants will appear
                                                    here once they register
                                                  </p>
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      }
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

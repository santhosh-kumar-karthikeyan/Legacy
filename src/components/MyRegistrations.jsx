import React, { useState, useEffect } from "react";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { registrationAPI } from "../services/api";
import {
  Calendar,
  Users,
  Award,
  Clock,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Crown,
  User,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const MyRegistrations = () => {
  const { showToast } = useToast();
  const { theme } = useTheme();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedTeams, setExpandedTeams] = useState(new Set());

  const toggleTeamExpansion = (registrationId) => {
    const newExpanded = new Set(expandedTeams);
    if (newExpanded.has(registrationId)) {
      newExpanded.delete(registrationId);
    } else {
      newExpanded.add(registrationId);
    }
    setExpandedTeams(newExpanded);
  };

  useEffect(() => {
    const loadRegistrations = async () => {
      try {
        setLoading(true);
        const response = await registrationAPI.getUserRegistrations();
        if (response.success) {
          setRegistrations(response.registrations || []);
        } else {
          throw new Error(response.message || "Failed to fetch registrations");
        }
      } catch (error) {
        showToast(error.message || "Failed to load registrations", "error");
      } finally {
        setLoading(false);
      }
    };

    loadRegistrations();
  }, [showToast]);

  const getStatusColor = (status) => {
    const colors = {
      approved:
        theme === "dark"
          ? "bg-green-500/20 border-green-400/40 text-green-300"
          : "bg-green-50/90 border-green-300/50 text-green-700",
      rejected:
        theme === "dark"
          ? "bg-red-500/20 border-red-400/40 text-red-300"
          : "bg-red-50/90 border-red-300/50 text-red-700",
      pending:
        theme === "dark"
          ? "bg-yellow-500/20 border-yellow-400/40 text-yellow-300"
          : "bg-yellow-50/90 border-yellow-300/50 text-yellow-700",
    };
    return colors[status] || colors.pending;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="w-4 h-4" />;
      case "rejected":
        return <XCircle className="w-4 h-4" />;
      case "pending":
        return <Clock className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getEventTypeIcon = (type) => {
    switch (type) {
      case "group":
        return <Users className="w-4 h-4" />;
      case "solo":
        return <Award className="w-4 h-4" />;
      default:
        return <Calendar className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen pt-20 transition-colors duration-300 ${
          theme === "dark" ? "bg-black" : "bg-white"
        }`}>
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-[40vh]">
            <div
              className={`rounded-3xl backdrop-blur-xl p-8 border-2 shadow-2xl transition-all duration-300 ${
                theme === "dark"
                  ? "bg-white/5 border-white/20 shadow-black/50"
                  : "bg-white/80 border-white/40 shadow-gray-900/10"
              }`}>
              <div className="flex items-center gap-3">
                <Loader2
                  className={`w-8 h-8 animate-spin ${
                    theme === "dark" ? "text-blue-400" : "text-blue-600"
                  }`}
                />
                <span
                  className={theme === "dark" ? "text-white" : "text-gray-900"}>
                  Loading registrations...
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen pt-20 transition-colors duration-300 ${
        theme === "dark" ? "bg-black" : "bg-white"
      }`}>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1
            className={`text-3xl font-bold mb-2 ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            My Registrations
          </h1>
          <p className={theme === "dark" ? "text-gray-300" : "text-gray-600"}>
            View all your event registrations and their status
          </p>
        </div>

        {registrations.length === 0 ? (
          <div
            className={`rounded-3xl backdrop-blur-xl p-12 border-2 shadow-2xl transition-all duration-300 text-center ${
              theme === "dark"
                ? "bg-white/5 border-white/20 shadow-black/50"
                : "bg-white/80 border-white/40 shadow-gray-900/10"
            }`}>
            <Calendar
              className={`w-16 h-16 mx-auto mb-4 ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
            />
            <h2
              className={`text-xl font-semibold mb-2 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              No Registrations Yet
            </h2>
            <p className={theme === "dark" ? "text-gray-400" : "text-gray-500"}>
              You haven't registered for any events. Browse events on the home
              page to get started!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {registrations.map((registration) => (
              <div
                key={registration.eventId}
                className={`rounded-3xl backdrop-blur-xl p-6 border-2 shadow-2xl transition-all duration-300 hover:scale-[1.02] ${
                  theme === "dark"
                    ? "bg-white/5 border-white/20 shadow-black/50 hover:bg-white/10"
                    : "bg-white/80 border-white/40 shadow-gray-900/10 hover:bg-white/90"
                }`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div
                      className={`p-2 rounded-xl backdrop-blur-sm border ${
                        theme === "dark"
                          ? "bg-blue-500/20 border-blue-400/40 text-blue-300"
                          : "bg-blue-50/90 border-blue-300/50 text-blue-700"
                      }`}>
                      {getEventTypeIcon(registration.eventType)}
                    </div>
                    <h3
                      className={`font-semibold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {registration.eventName}
                    </h3>
                  </div>
                  {registration.status !== "pending" && (
                    <div
                      className={`px-3 py-1 rounded-xl text-xs font-medium backdrop-blur-sm border flex items-center gap-1 ${getStatusColor(
                        registration.status
                      )}`}>
                      {getStatusIcon(registration.status)}
                      <span className="capitalize">{registration.status}</span>
                    </div>
                  )}
                </div>

                <div
                  className={`space-y-3 text-sm ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}>
                  <div className="flex items-center gap-3">
                    <Award className="w-4 h-4" />
                    <span>Type: {registration.eventType}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4" />
                    <span>Club: {registration.clubInCharge}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4" />
                    <span>
                      Registered:{" "}
                      {new Date(registration.appliedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {registration.teamDetails && (
                  <div
                    className={`mt-4 p-3 rounded-xl backdrop-blur-sm border ${
                      theme === "dark"
                        ? "bg-purple-500/20 border-purple-400/40"
                        : "bg-purple-50/90 border-purple-300/50"
                    }`}>
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => toggleTeamExpansion(registration.eventId)}>
                      <div
                        className={`flex items-center gap-2 text-sm font-medium ${
                          theme === "dark"
                            ? "text-purple-300"
                            : "text-purple-700"
                        }`}>
                        <Users className="w-4 h-4" />
                        Team: {registration.teamDetails.teamName}
                      </div>
                      {expandedTeams.has(registration.eventId) ? (
                        <ChevronUp
                          className={`w-4 h-4 ${
                            theme === "dark"
                              ? "text-purple-300"
                              : "text-purple-700"
                          }`}
                        />
                      ) : (
                        <ChevronDown
                          className={`w-4 h-4 ${
                            theme === "dark"
                              ? "text-purple-300"
                              : "text-purple-700"
                          }`}
                        />
                      )}
                    </div>

                    {expandedTeams.has(registration.eventId) && (
                      <div className="mt-3 space-y-2">
                        {/* Team Leader */}
                        <div
                          className={`p-2 rounded-lg ${
                            theme === "dark"
                              ? "bg-yellow-500/20 border border-yellow-400/30"
                              : "bg-yellow-50/80 border border-yellow-300/40"
                          }`}>
                          <div
                            className={`flex items-center gap-2 text-xs font-medium ${
                              theme === "dark"
                                ? "text-yellow-300"
                                : "text-yellow-700"
                            }`}>
                            <Crown className="w-3 h-3" />
                            Team Leader
                          </div>
                          <div
                            className={`text-xs mt-1 ${
                              theme === "dark"
                                ? "text-purple-200"
                                : "text-purple-600"
                            }`}>
                            {registration.teamDetails.leader.name}
                          </div>
                          <div
                            className={`text-xs ${
                              theme === "dark"
                                ? "text-purple-300"
                                : "text-purple-500"
                            }`}>
                            {registration.teamDetails.leader.rollNumber} •{" "}
                            {registration.teamDetails.leader.dept}
                          </div>
                        </div>

                        {/* Team Members */}
                        {registration.teamDetails.members.length > 0 && (
                          <div>
                            <div
                              className={`text-xs font-medium mb-2 ${
                                theme === "dark"
                                  ? "text-purple-300"
                                  : "text-purple-700"
                              }`}>
                              Team Members (
                              {registration.teamDetails.members.length})
                            </div>
                            <div className="space-y-1">
                              {registration.teamDetails.members.map(
                                (member) => (
                                  <div
                                    key={member._id}
                                    className={`p-2 rounded-lg ${
                                      theme === "dark"
                                        ? "bg-purple-500/10 border border-purple-400/20"
                                        : "bg-purple-50/60 border border-purple-300/30"
                                    }`}>
                                    <div
                                      className={`flex items-center gap-2 text-xs ${
                                        theme === "dark"
                                          ? "text-purple-200"
                                          : "text-purple-600"
                                      }`}>
                                      <User className="w-3 h-3" />
                                      {member.name}
                                    </div>
                                    <div
                                      className={`text-xs ${
                                        theme === "dark"
                                          ? "text-purple-300"
                                          : "text-purple-500"
                                      }`}>
                                      {member.rollNumber} • {member.dept}
                                    </div>
                                    {member.joinedAt && (
                                      <div
                                        className={`text-xs ${
                                          theme === "dark"
                                            ? "text-purple-400"
                                            : "text-purple-400"
                                        }`}>
                                        Joined:{" "}
                                        {new Date(
                                          member.joinedAt
                                        ).toLocaleDateString()}
                                      </div>
                                    )}
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRegistrations;

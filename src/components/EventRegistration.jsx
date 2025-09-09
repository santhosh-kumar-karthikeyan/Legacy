import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../contexts/ThemeContext";
import { apiService } from "../services/api";
import { ArrowLeft, Users, User, AlertCircle } from "lucide-react";
import TeamManagement from "./TeamManagementSimple";

const EventRegistration = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { theme } = useTheme();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const loadEvent = async () => {
      try {
        const response = await apiService.get(`/api/v1/events/${eventId}`);
        if (response.success) {
          setEvent(response.event);
        } else {
          navigate("/");
        }
      } catch (error) {
        console.error("Error loading event:", error);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [eventId, isAuthenticated, navigate]);

  if (loading) {
    return (
      <div
        className={`min-h-screen pt-20 transition-colors duration-300 ${
          theme === "dark" ? "bg-black" : "bg-white"
        }`}>
        <div className="container mx-auto px-4 py-8">
          <div
            className={`rounded-3xl backdrop-blur-xl p-8 border-2 shadow-2xl transition-all duration-300 ${
              theme === "dark"
                ? "bg-white/5 border-white/20 shadow-black/50"
                : "bg-white/80 border-white/40 shadow-gray-900/10"
            }`}>
            <div className="animate-pulse">Loading event...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div
        className={`min-h-screen pt-20 transition-colors duration-300 ${
          theme === "dark" ? "bg-black" : "bg-white"
        }`}>
        <div className="container mx-auto px-4 py-8">
          <div
            className={`rounded-3xl backdrop-blur-xl p-8 border-2 shadow-2xl transition-all duration-300 ${
              theme === "dark"
                ? "bg-red-500/10 border-red-500/30 text-red-300"
                : "bg-red-50/90 border-red-300/50 text-red-700"
            }`}>
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5" />
              Event not found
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
        <button
          onClick={() => navigate("/")}
          className={`mb-6 px-4 py-2 rounded-xl border-2 backdrop-blur-sm transition-all duration-200 flex items-center gap-2 ${
            theme === "dark"
              ? "border-white/20 text-white hover:bg-white/10"
              : "border-gray-300/60 text-gray-700 hover:bg-gray-100"
          }`}>
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </button>

        <div
          className={`rounded-3xl backdrop-blur-xl p-8 mb-8 border-2 shadow-2xl transition-all duration-300 ${
            theme === "dark"
              ? "bg-white/5 border-white/20 shadow-black/50"
              : "bg-white/80 border-white/40 shadow-gray-900/10"
          }`}>
          <h1
            className={`text-4xl font-bold mb-4 ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            {event.name}
          </h1>
          <div className="flex items-center gap-4 mb-6">
            <span
              className={`px-4 py-2 rounded-xl text-sm font-medium backdrop-blur-sm border ${
                theme === "dark"
                  ? "bg-blue-500/20 border-blue-400/40 text-blue-300"
                  : "bg-blue-50/90 border-blue-300/50 text-blue-700"
              }`}>
              {event.event_type === "solo" ? (
                <>
                  <User className="w-4 h-4 inline mr-2" />
                  Solo Event
                </>
              ) : (
                <>
                  <Users className="w-4 h-4 inline mr-2" />
                  Team Event
                </>
              )}
            </span>
            <span
              className={`px-4 py-2 rounded-xl text-sm font-medium backdrop-blur-sm border ${
                theme === "dark"
                  ? "bg-purple-500/20 border-purple-400/40 text-purple-300"
                  : "bg-purple-50/90 border-purple-300/50 text-purple-700"
              }`}>
              {event.clubInCharge}
            </span>
          </div>
          <p
            className={`text-lg mb-4 ${
              theme === "dark" ? "text-gray-300" : "text-gray-700"
            }`}>
            {event.description}
          </p>
          {event.event_type === "group" && (
            <div
              className={`text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              Team Size: {event.minTeamSize} - {event.maxTeamSize} members
            </div>
          )}
        </div>

        {event.event_type === "group" ? (
          <TeamManagement
            eventId={event._id}
            eventName={event.name}
            eventType={event.event_type}
          />
        ) : (
          <div
            className={`rounded-3xl backdrop-blur-xl p-8 border-2 shadow-2xl transition-all duration-300 ${
              theme === "dark"
                ? "bg-blue-500/10 border-blue-500/30 text-blue-300"
                : "bg-blue-50/90 border-blue-300/50 text-blue-700"
            }`}>
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5" />
              This is a solo event. You can register directly from the events
              page.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventRegistration;

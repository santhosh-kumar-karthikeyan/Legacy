import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { notificationAPI, teamAPI } from "../services/api";
import { Bell, X, Users, Calendar, Loader2 } from "lucide-react";

const Notifications = () => {
  const { theme } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    loadNotifications();

    // Poll for new notifications every 30 seconds
    const interval = setInterval(loadNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [open]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("[NotificationsSimple] Loading notifications...");
      const response = await notificationAPI.getNotifications();
      console.log("[NotificationsSimple] Response:", response);
      if (response && response.success) {
        setNotifications(response.invites || []);
        console.log(
          "[NotificationsSimple] Set",
          (response.invites || []).length,
          "notifications"
        );
      } else {
        console.error(
          "[NotificationsSimple] Failed to load notifications:",
          response?.message || "Unknown error"
        );
        setError(response?.message || "Failed to load notifications");
      }
    } catch (error) {
      console.error("Error loading notifications:", error);
      setError("Network error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = async (inviteId, response) => {
    try {
      const result = await teamAPI.respondToInvite(inviteId, response);
      if (result.success) {
        // Remove the notification from the list
        setNotifications((prev) =>
          prev.filter((notif) => notif._id !== inviteId)
        );
        // Mark as read
        await notificationAPI.markAsRead(inviteId);
      }
    } catch (error) {
      console.error("Error responding to invite:", error);
    }
  };

  const unreadCount = notifications.filter((notif) => !notif.isRead).length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => {
          console.log("Notification button clicked, open state:", open);
          setOpen(!open);
        }}
        className={`relative p-2 rounded-lg transition-all duration-200 ${
          theme === "dark"
            ? "text-gray-300 hover:bg-white/10 hover:text-white"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        }`}>
        <Bell className="w-6 h-6" />

        {/* Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {open && (
        <>
          {/* Backdrop for mobile */}
          <div
            className="fixed inset-0 z-40 lg:hidden"
            onClick={() => setOpen(false)}
          />

          {/* Dropdown */}
          <div
            className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl shadow-xl border backdrop-blur-sm z-50 max-h-[70vh] overflow-hidden ${
              theme === "dark"
                ? "bg-gray-900/95 border-gray-800/50"
                : "bg-white/95 border-gray-200/50"
            }`}>
            {/* Header */}
            <div
              className={`sticky top-0 border-b px-4 py-3 rounded-t-2xl backdrop-blur-sm ${
                theme === "dark"
                  ? "bg-gray-900/90 border-gray-700"
                  : "bg-white/90 border-gray-200"
              }`}>
              <div className="flex justify-between items-center">
                <h3
                  className={`text-lg font-semibold flex items-center gap-2 ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  <Users className="w-5 h-5" />
                  Team Invites
                </h3>
                <button
                  onClick={() => setOpen(false)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    theme === "dark"
                      ? "hover:bg-white/10 text-white/70 hover:text-white"
                      : "hover:bg-gray-100 text-gray-600 hover:text-gray-800"
                  }`}>
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 overflow-y-auto max-h-80">
              {loading ? (
                <div className="text-center py-6">
                  <div className="flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    <span
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}>
                      Loading...
                    </span>
                  </div>
                </div>
              ) : error ? (
                <div
                  className={`px-3 py-3 rounded-lg text-center text-sm ${
                    theme === "dark"
                      ? "bg-red-900/20 text-red-300"
                      : "bg-red-50 text-red-700"
                  }`}>
                  Error: {error}
                  <button
                    onClick={loadNotifications}
                    className={`block mx-auto mt-2 px-3 py-1 rounded text-xs ${
                      theme === "dark"
                        ? "bg-gray-700 text-white hover:bg-gray-600"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}>
                    Retry
                  </button>
                </div>
              ) : notifications.length === 0 ? (
                <div
                  className={`px-3 py-3 rounded-lg text-center text-sm ${
                    theme === "dark"
                      ? "bg-blue-900/20 text-blue-300"
                      : "bg-blue-50 text-blue-700"
                  }`}>
                  No pending invitations
                </div>
              ) : (
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div
                      key={notification._id}
                      className={`rounded-xl p-4 border transition-colors ${
                        theme === "dark"
                          ? "bg-gray-800/50 border-gray-700"
                          : "bg-gray-50 border-gray-200"
                      }`}>
                      <div className="flex justify-between items-start mb-3">
                        <h3
                          className={`font-semibold ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}>
                          Team Invitation
                        </h3>
                        {!notification.isRead && (
                          <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                            New
                          </span>
                        )}
                      </div>

                      <p
                        className={`mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        <strong>
                          {notification.inviterId?.name || "Unknown"}
                        </strong>{" "}
                        {notification.message ||
                          "invited you to join their team"}
                      </p>

                      <p
                        className={`text-sm mb-1 ${
                          theme === "dark" ? "text-gray-400" : "text-gray-600"
                        }`}>
                        Event:{" "}
                        <strong>
                          {notification.teamId?.eventId?.name ||
                            "Unknown Event"}
                        </strong>
                      </p>

                      <p
                        className={`text-sm mb-3 ${
                          theme === "dark" ? "text-gray-400" : "text-gray-600"
                        }`}>
                        Team:{" "}
                        <strong>
                          {notification.teamId?.teamName || "Unknown Team"}
                        </strong>
                      </p>

                      <p
                        className={`text-xs mb-4 ${
                          theme === "dark" ? "text-gray-500" : "text-gray-500"
                        }`}>
                        {new Date(notification.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </p>

                      <div className="flex gap-3">
                        <button
                          onClick={() =>
                            handleResponse(notification._id, "accept")
                          }
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            theme === "dark"
                              ? "bg-green-900/30 text-green-400 hover:bg-green-900/40"
                              : "bg-green-100 text-green-700 hover:bg-green-200"
                          }`}>
                          Accept
                        </button>
                        <button
                          onClick={() =>
                            handleResponse(notification._id, "decline")
                          }
                          className={`px-4 py-2 rounded-lg font-medium transition-colors border ${
                            theme === "dark"
                              ? "border-red-600/50 text-red-400 hover:bg-red-900/20"
                              : "border-red-300 text-red-600 hover:bg-red-50"
                          }`}>
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              className={`border-t p-3 ${
                theme === "dark" ? "border-gray-700" : "border-gray-200"
              }`}>
              <button
                onClick={() => setOpen(false)}
                className={`w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  theme === "dark"
                    ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}>
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Notifications;

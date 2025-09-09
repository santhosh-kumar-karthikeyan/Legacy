import React, { useState, useEffect } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import {
  Mail,
  Calendar,
  Send,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Eye,
  Trash2,
  Building2,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../hooks/useAuth";
import { apiService } from "../services/api";

const AdminInvite = () => {
  const { showToast } = useToast();
  const { theme } = useTheme();
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("send"); // 'send' or 'manage'

  // Check if user is super admin
  const isSuperAdmin = user?.isSuperAdmin || false;

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
    eventId: Yup.string().required("Please select an event"),
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch events using public endpoint (same as Home page)
        const eventsResponse = await apiService.get("/api/v1/events");

        console.log("Events response:", eventsResponse);
        if (eventsResponse && eventsResponse.success) {
          console.log("Setting events:", eventsResponse.events);
          setEvents(eventsResponse.events);
        } else {
          console.error("Events response not successful:", eventsResponse);
          showToast("Failed to load events", "error");
        }

        // Fetch invites using apiService (cookie-based auth)
        const invitesResponse = await apiService.get("/api/v1/admin/invites");

        console.log("Invites response:", invitesResponse);
        if (invitesResponse && invitesResponse.success) {
          setInvites(invitesResponse.data);
        } else {
          console.error("Invites response not successful:", invitesResponse);
          showToast("Failed to load invitations", "error");
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        showToast("Failed to load data", "error");
      } finally {
        setLoading(false);
      }
    };

    if (isSuperAdmin) {
      fetchData();
    }
  }, [isSuperAdmin, showToast]);

  const fetchInvites = async () => {
    try {
      const response = await apiService.get("/api/v1/admin/invites");

      console.log("Fetch invites response:", response);
      if (response && response.success) {
        setInvites(response.data);
      } else {
        console.error("Failed to fetch invites:", response);
        showToast("Failed to load invitations", "error");
      }
    } catch (error) {
      console.error("Error fetching invites:", error);
      showToast("Failed to load invitations", "error");
    }
  };

  const handleSendInvite = async (values, { resetForm, setFieldError }) => {
  setSubmitting(true);
  const selectedEvent = events.find(ev => ev._id === values.eventId);
  const payload = {
    email: values.email,
    name: values.name,
    eventId: values.eventId,
    eventName: selectedEvent ? selectedEvent.name : "",
    club: selectedEvent ? (selectedEvent.clubInCharge || selectedEvent.organizing_club || "") : "",
    eventType: selectedEvent ? selectedEvent.event_type : "",
  };
  try {
const response = await apiService.post("/api/v1/admin/invite", payload);
    console.log("Send invite response:", response);

    if (response && response.success) {
      showToast("Admin invitation sent successfully!", "success");
      resetForm();
      fetchInvites(); // Refresh invites list
    } else {
      const errorMessage = response?.message || "Failed to send invitation";
      if (errorMessage.includes("already exists")) {
        setFieldError("email", "User with this email already exists");
      } else if (errorMessage.includes("already sent")) {
        setFieldError(
          "email",
          "Invitation already sent for this email and event"
        );
      } else {
        setFieldError("general", errorMessage);
      }
    }
  } catch (error) {
    console.error("Error sending invite:", error);
    setFieldError("general", "Network error. Please try again.");
  } finally {
    setSubmitting(false);
  }
};

  const handleCancelInvite = async (inviteId) => {
    if (!confirm("Are you sure you want to cancel this invitation?")) {
      return;
    }

    try {
      const response = await apiService.delete(
        `/api/v1/admin/invite/${inviteId}`
      );

      console.log("Cancel invite response:", response);

      if (response && response.success) {
        showToast("Invitation cancelled successfully", "success");
        fetchInvites(); // Refresh list
      } else {
        const errorMessage = response?.message || "Failed to cancel invitation";
        showToast(errorMessage, "error");
      }
    } catch (error) {
      console.error("Error cancelling invite:", error);
      showToast("Failed to cancel invitation", "error");
    }
  };

  const getStatusBadge = (invite) => {
    if (invite.isUsed) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Accepted
        </span>
      );
    }

    if (new Date(invite.inviteTokenExpire) < new Date()) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <XCircle className="w-3 h-3 mr-1" />
          Expired
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
        <Clock className="w-3 h-3 mr-1" />
        Pending
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // If not super admin, show access denied
  if (!isSuperAdmin) {
    return (
      <main
        className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
          theme === "dark"
            ? "bg-gradient-to-br from-slate-900 via-gray-900 to-black"
            : "bg-gradient-to-br from-gray-50 via-white to-purple-50"
        }`}>
        <div className="max-w-md mx-auto relative z-10">
          <div
            className={`rounded-3xl backdrop-blur-xl p-8 border-2 shadow-lg text-center transition-all duration-300 ${
              theme === "dark"
                ? "bg-red-500/10 border-red-500/30 shadow-black/30"
                : "bg-red-50/90 border-red-300/50 shadow-red-500/10"
            }`}>
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                theme === "dark"
                  ? "bg-red-500/20 text-red-400"
                  : "bg-red-100 text-red-600"
              }`}>
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2
              className={`text-xl font-semibold mb-2 ${
                theme === "dark" ? "text-red-300" : "text-red-800"
              }`}>
              Access Denied
            </h2>
            <p
              className={`mb-6 ${
                theme === "dark" ? "text-red-400" : "text-red-600"
              }`}>
              Only Super Admins can send admin invitations.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "dark" ? "bg-gray-900" : "bg-gray-50"
        }`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p
            className={`mt-4 ${
              theme === "dark" ? "text-gray-300" : "text-gray-600"
            }`}>
            Loading admin invitations...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen py-6 px-4 sm:px-6 lg:px-8 ${
        theme === "dark" ? "bg-gray-900" : "bg-gray-50"
      }`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1
            className={`text-3xl font-bold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            Admin Invitations
          </h1>
          <p
            className={`mt-2 ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
            Invite new admins and manage existing invitations
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div
            className={`border-b ${
              theme === "dark" ? "border-gray-700" : "border-gray-200"
            }`}>
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("send")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "send"
                    ? "border-blue-500 text-blue-600"
                    : `border-transparent ${
                        theme === "dark"
                          ? "text-gray-400 hover:text-gray-300"
                          : "text-gray-500 hover:text-gray-700"
                      }`
                }`}>
                <Send className="w-4 h-4 inline mr-2" />
                Send Invitation
              </button>
              <button
                onClick={() => setActiveTab("manage")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "manage"
                    ? "border-blue-500 text-blue-600"
                    : `border-transparent ${
                        theme === "dark"
                          ? "text-gray-400 hover:text-gray-300"
                          : "text-gray-500 hover:text-gray-700"
                      }`
                }`}>
                <Users className="w-4 h-4 inline mr-2" />
                Manage Invitations ({invites.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Send Invitation Tab */}
        {activeTab === "send" && (
          <div
            className={`rounded-xl shadow p-6 ${
              theme === "dark"
                ? "bg-gray-800 border border-gray-700"
                : "bg-white"
            }`}>
            <div className="mb-6">
              <h2
                className={`text-xl font-semibold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Send Admin Invitation
              </h2>
              <p
                className={`mt-1 text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                Invite someone to be an admin for a specific event
              </p>
            </div>

            <Formik
          initialValues={{
  email: "",
  name: "",
  eventId: "",
}}    
              validationSchema={validationSchema}
              onSubmit={handleSendInvite}>
              {({ errors, touched }) => (
                <Form className="space-y-6">
                  {/* General Error */}
                  {errors.general && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                      {errors.general}
                    </div>
                  )}
                  {/* Name Field */}
<div>
  <label className={`block text-sm font-medium mb-2 ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
    Name *
  </label>
  <div className="relative">
    <Field
      name="name"
      type="text"
      className={`w-full pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
        theme === "dark"
          ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
          : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
      } ${errors.name && touched.name ? "border-red-500" : ""}`}
      placeholder="Enter admin's name"
    />
  </div>
  <ErrorMessage name="name" component="p" className="text-red-500 text-sm mt-1" />
</div>
                  {/* Email Field */}
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Field
                        name="email"
                        type="email"
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          theme === "dark"
                            ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                            : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                        } ${
                          errors.email && touched.email ? "border-red-500" : ""
                        }`}
                        placeholder="Enter admin's email address"
                      />
                    </div>
                    <ErrorMessage
                      name="email"
                      component="p"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  {/* Event Selection */}
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Select Event *
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Field
                        as="select"
                        name="eventId"
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          theme === "dark"
                            ? "bg-gray-700 border-gray-600 text-white"
                            : "bg-white border-gray-300 text-gray-900"
                        } ${
                          errors.eventId && touched.eventId
                            ? "border-red-500"
                            : ""
                        }`}>
                        <option value="">Choose an event...</option>
                        {(() => {
                          console.log("Current events in dropdown:", events);
                          return events && events.length > 0 ? (
                            events.map((event) => (
                              <option key={event._id} value={event._id}>
                                {event.name} -{" "}
                                {event.clubInCharge || event.organizing_club} (
                                {event.event_type})
                              </option>
                            ))
                          ) : (
                            <option value="" disabled>
                              No events available
                            </option>
                          );
                        })()}
                      </Field>
                    </div>
                    <ErrorMessage
                      name="eventId"
                      component="p"
                      className="text-red-500 text-sm mt-1"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                    {submitting ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Sending Invitation...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <Send className="w-5 h-5 mr-2" />
                        Send Invitation
                      </div>
                    )}
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        )}

        {/* Manage Invitations Tab */}
        {activeTab === "manage" && (
          <div
            className={`rounded-xl shadow ${
              theme === "dark"
                ? "bg-gray-800 border border-gray-700"
                : "bg-white"
            }`}>
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2
                    className={`text-xl font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    Manage Invitations
                  </h2>
                  <p
                    className={`mt-1 text-sm ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    View and manage all admin invitations
                  </p>
                </div>
                <button
                  onClick={fetchInvites}
                  className={`inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                    theme === "dark"
                      ? "text-gray-300 bg-gray-700 hover:bg-gray-600"
                      : "text-gray-700 bg-gray-100 hover:bg-gray-50"
                  }`}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </button>
              </div>
            </div>

            <div className="p-6">
              {invites.length === 0 ? (
                <div className="text-center py-12">
                  <Users
                    className={`mx-auto h-12 w-12 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                  />
                  <h3
                    className={`mt-2 text-sm font-medium ${
                      theme === "dark" ? "text-gray-300" : "text-gray-900"
                    }`}>
                    No invitations
                  </h3>
                  <p
                    className={`mt-1 text-sm ${
                      theme === "dark" ? "text-gray-500" : "text-gray-500"
                    }`}>
                    Get started by sending your first admin invitation.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {invites.map((invite) => (
                    <div
                      key={invite._id}
                      className={`border rounded-lg p-4 ${
                        theme === "dark"
                          ? "border-gray-600 bg-gray-700"
                          : "border-gray-200 bg-gray-50"
                      }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div
                              className={`p-2 rounded-lg ${
                                theme === "dark" ? "bg-gray-600" : "bg-white"
                              }`}>
                              <Mail className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <h4
                                className={`font-medium ${
                                  theme === "dark"
                                    ? "text-white"
                                    : "text-gray-900"
                                }`}>
                                {invite.email}
                              </h4>
                              <div className="flex items-center space-x-4 mt-1">
                                <p
                                  className={`text-sm ${
                                    theme === "dark"
                                      ? "text-gray-400"
                                      : "text-gray-600"
                                  }`}>
                                  <Calendar className="w-4 h-4 inline mr-1" />
                                  {invite.eventId?.name || "Event not found"}
                                </p>
                                <p
                                  className={`text-sm ${
                                    theme === "dark"
                                      ? "text-gray-400"
                                      : "text-gray-600"
                                  }`}>
                                  <Building2 className="w-4 h-4 inline mr-1" />
                                  {invite.clubName}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                              <span
                                className={`text-sm ${
                                  theme === "dark"
                                    ? "text-gray-400"
                                    : "text-gray-600"
                                }`}>
                                Status:
                              </span>
                              {getStatusBadge(invite)}
                            </div>
                            <div
                              className={`text-sm ${
                                theme === "dark"
                                  ? "text-gray-400"
                                  : "text-gray-600"
                              }`}>
                              <Clock className="w-4 h-4 inline mr-1" />
                              Sent: {formatDate(invite.createdAt)}
                            </div>
                            {invite.isUsed && invite.usedAt && (
                              <div
                                className={`text-sm ${
                                  theme === "dark"
                                    ? "text-gray-400"
                                    : "text-gray-600"
                                }`}>
                                <CheckCircle className="w-4 h-4 inline mr-1" />
                                Used: {formatDate(invite.usedAt)}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {!invite.isUsed &&
                            new Date(invite.inviteTokenExpire) > new Date() && (
                              <button
                                onClick={() => handleCancelInvite(invite._id)}
                                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                                <Trash2 className="w-3 h-3 mr-1" />
                                Cancel
                              </button>
                            )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminInvite;

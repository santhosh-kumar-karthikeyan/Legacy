import React, { useState, useEffect } from "react";
import { X, Save, User } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useToast } from "../hooks/useToast";
import { apiService } from "../services/api";

export default function EditParticipantModal({
  isOpen,
  onClose,
  onSuccess,
  participant,
  registrationType, // "solo" or "team"
}) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState({
    participantName: "",
    participantEmail: "",
    department: "",
    degree: "",
    year: "",
    level: "",
    gender: "",
    mobile: "",
    eventId: "",
    eventName: "",
  });

  // Education data (copied from EventRegistrationModal for consistency)
  const educationData = React.useMemo(
    () => ({
      UG: {
        "B.Tech": {
          departments: [
            "Computer Science Engineering",
            "Electronics & Communication Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Electrical Engineering",
            "Chemical Engineering",
            "Aerospace Engineering",
            "Biomedical Engineering",
            "Information Technology",
            "Software Engineering",
          ],
          years: ["1", "2", "3", "4"],
        },
        "B.E": {
          departments: [
            "Computer Science Engineering",
            "Electronics & Communication Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Electrical Engineering",
            "Chemical Engineering",
            "Aerospace Engineering",
            "Biomedical Engineering",
            "Information Technology",
          ],
          years: ["1", "2", "3", "4"],
        },
        "B.Sc": {
          departments: [
            "Computer Science",
            "Information Technology",
            "Physics",
            "Chemistry",
            "Mathematics",
            "Biology",
            "Biotechnology",
            "Environmental Science",
            "Data Science",
            "Statistics",
          ],
          years: ["1", "2", "3"],
        },
        BCA: {
          departments: ["Computer Applications"],
          years: ["1", "2", "3"],
        },
        BBA: {
          departments: ["Business Administration", "Management"],
          years: ["1", "2", "3"],
        },
        "B.Com": {
          departments: ["Commerce", "Accounting", "Finance"],
          years: ["1", "2", "3"],
        },
        "B.A": {
          departments: [
            "English",
            "History",
            "Political Science",
            "Economics",
            "Psychology",
            "Sociology",
            "Philosophy",
            "Literature",
          ],
          years: ["1", "2", "3"],
        },
      },
      PG: {
        "M.Tech": {
          departments: [
            "Computer Science Engineering",
            "Electronics & Communication Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Electrical Engineering",
            "Chemical Engineering",
            "Aerospace Engineering",
            "Biomedical Engineering",
            "Information Technology",
            "Software Engineering",
            "Data Science",
            "Artificial Intelligence",
          ],
          years: ["1", "2"],
        },
        "M.E": {
          departments: [
            "Computer Science Engineering",
            "Electronics & Communication Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Electrical Engineering",
            "Chemical Engineering",
          ],
          years: ["1", "2"],
        },
        "M.Sc": {
          departments: [
            "Computer Science",
            "Information Technology",
            "Physics",
            "Chemistry",
            "Mathematics",
            "Biology",
            "Biotechnology",
            "Environmental Science",
            "Data Science",
            "Statistics",
          ],
          years: ["1", "2"],
        },
        MCA: {
          departments: ["Computer Applications"],
          years: ["1", "2", "3"],
        },
        MBA: {
          departments: [
            "Business Administration",
            "Finance",
            "Marketing",
            "Human Resources",
            "Operations",
            "Information Technology",
          ],
          years: ["1", "2"],
        },
        "M.Com": {
          departments: ["Commerce", "Accounting", "Finance"],
          years: ["1", "2"],
        },
        "M.A": {
          departments: [
            "English",
            "History",
            "Political Science",
            "Economics",
            "Psychology",
            "Sociology",
            "Philosophy",
            "Literature",
          ],
          years: ["1", "2"],
        },
      },
    }),
    []
  );

  // Helper functions
  const getAvailableDegrees = (level) => {
    return level ? Object.keys(educationData[level] || {}) : [];
  };

  const getAvailableDepartments = (level, degree) => {
    return level && degree
      ? educationData[level]?.[degree]?.departments || []
      : [];
  };

  const getAvailableYears = (level, degree) => {
    return level && degree ? educationData[level]?.[degree]?.years || [] : [];
  };

  // Fetch events when modal opens
  useEffect(() => {
    if (isOpen) {
      const fetchEvents = async () => {
        try {
          const response = await apiService.get("/api/v1/events");
          if (response.success) {
            // Filter to only show active, non-archived events
            const filteredEvents = (response.events || []).filter(
              (event) => event.isActive && !event.isArchived
            );
            setEvents(filteredEvents);
          }
        } catch (error) {
          console.error("Error fetching events:", error);
          showToast("Failed to fetch events", "error");
        }
      };
      fetchEvents();
    }
  }, [isOpen, showToast]);

  // Initialize form data when participant changes
  useEffect(() => {
    if (participant && isOpen) {
      setFormData({
        participantName: participant.participantName || "",
        participantEmail: participant.participantEmail || "",
        department: participant.department || "",
        degree: participant.degree || "",
        year: participant.year || "",
        level: participant.level || "",
        gender: participant.gender || "",
        mobile: participant.mobile || "",
        eventId: participant.eventId || "",
        eventName: participant.eventName || "",
      });
    }
  }, [participant, isOpen]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      // Reset dependent fields when level changes
      if (field === "level") {
        newData.degree = "";
        newData.department = "";
        newData.year = "";
      }

      // Reset dependent fields when degree changes
      if (field === "degree") {
        newData.department = "";
        newData.year = "";
      }

      return newData;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let endpoint;

      if (registrationType === "solo") {
        endpoint = `/api/v1/registration/solo/${participant._id}`;
      } else if (registrationType === "team-member") {
        endpoint = `/api/v1/registration/team/${participant.teamId}/member/${participant._id}`;
      } else {
        // For "team" type (whole team edit)
        endpoint = `/api/v1/registration/solo/${participant._id}`;
      }

      const response = await apiService.put(endpoint, formData);

      if (response.success) {
        // If this was a team member and the event was changed,
        // trigger a refresh to update event availability
        if (
          registrationType === "team-member" &&
          formData.eventId !== participant.eventId
        ) {
          showToast(
            "Member event updated - portal refreshed for new event availability!",
            "success"
          );
        } else {
          showToast("Participant details updated successfully!", "success");
        }

        onSuccess();
        onClose();
      } else {
        showToast(
          response.message || "Failed to update participant details",
          "error"
        );
      }
    } catch (error) {
      console.error("Error updating participant:", error);
      showToast(
        "An error occurred while updating participant details",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const resetForm = () => {
    setFormData({
      participantName: "",
      participantEmail: "",
      department: "",
      degree: "",
      year: "",
      level: "",
      gender: "",
      mobile: "",
      eventId: "",
      eventName: "",
    });
    setEvents([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className={`max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-lg ${
          theme === "dark" ? "bg-gray-900" : "bg-white"
        }`}>
        {/* Header */}
        <div
          className={`flex items-center justify-between p-6 border-b ${
            theme === "dark" ? "border-gray-700" : "border-gray-200"
          }`}>
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-lg ${
                theme === "dark" ? "bg-blue-900/30" : "bg-blue-100"
              }`}>
              <User
                className={`w-5 h-5 ${
                  theme === "dark" ? "text-blue-400" : "text-blue-600"
                }`}
              />
            </div>
            <div>
              <h2
                className={`text-xl font-semibold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Edit Participant Details
              </h2>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                Update information for {participant?.participantName}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className={`p-2 rounded-lg transition-colors ${
              theme === "dark"
                ? "hover:bg-gray-800 text-gray-400"
                : "hover:bg-gray-100 text-gray-600"
            }`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3
              className={`font-semibold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              Personal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.participantName}
                  onChange={(e) =>
                    handleInputChange("participantName", e.target.value)
                  }
                  className={`w-full px-3 py-2 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.participantEmail}
                  onChange={(e) =>
                    handleInputChange("participantEmail", e.target.value)
                  }
                  className={`w-full px-3 py-2 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={formData.mobile}
                  onChange={(e) => handleInputChange("mobile", e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  pattern="[0-9]{10}"
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Gender *
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => handleInputChange("gender", e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Event Information */}
          <div className="space-y-4">
            <h3
              className={`font-semibold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              Event Information
            </h3>

            <div>
              <label
                className={`block text-sm font-medium mb-2 ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Event *
              </label>
              <select
                value={formData.eventId}
                onChange={(e) => {
                  const selectedEvent = events.find(
                    (event) => event._id === e.target.value
                  );
                  handleInputChange("eventId", e.target.value);
                  handleInputChange(
                    "eventName",
                    selectedEvent ? selectedEvent.name : ""
                  );
                }}
                disabled={registrationType === "team-member"}
                className={`w-full px-3 py-2 rounded-lg border ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  registrationType === "team-member"
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                required>
                <option value="">
                  {registrationType === "team-member"
                    ? "Event (Team Setting)"
                    : "Select Event"}
                </option>
                {events
                  .filter((event) => event.isActive && !event.isArchived)
                  .map((event) => (
                    <option key={event._id} value={event._id}>
                      {event.name} ({event.type})
                    </option>
                  ))}
              </select>
              {registrationType === "team-member" && (
                <p
                  className={`text-xs mt-1 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}>
                  Event is set at team level and cannot be changed for
                  individual members
                </p>
              )}
            </div>
          </div>

          {/* Academic Information */}
          <div className="space-y-4">
            <h3
              className={`font-semibold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              Academic Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Level *
                </label>
                <select
                  value={formData.level}
                  onChange={(e) => handleInputChange("level", e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required>
                  <option value="">Select Level</option>
                  <option value="UG">Undergraduate (UG)</option>
                  <option value="PG">Postgraduate (PG)</option>
                </select>
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Degree *
                </label>
                <select
                  value={formData.degree}
                  onChange={(e) => handleInputChange("degree", e.target.value)}
                  disabled={!formData.level}
                  className={`w-full px-3 py-2 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white disabled:opacity-50"
                      : "bg-white border-gray-300 text-gray-900 disabled:opacity-50"
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required>
                  <option value="">Select Degree</option>
                  {getAvailableDegrees(formData.level).map((degree) => (
                    <option key={degree} value={degree}>
                      {degree}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Department *
                </label>
                <select
                  value={formData.department}
                  onChange={(e) =>
                    handleInputChange("department", e.target.value)
                  }
                  disabled={!formData.degree}
                  className={`w-full px-3 py-2 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white disabled:opacity-50"
                      : "bg-white border-gray-300 text-gray-900 disabled:opacity-50"
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required>
                  <option value="">Select Department</option>
                  {getAvailableDepartments(formData.level, formData.degree).map(
                    (dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Year *
                </label>
                <select
                  value={formData.year}
                  onChange={(e) => handleInputChange("year", e.target.value)}
                  disabled={!formData.degree}
                  className={`w-full px-3 py-2 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white disabled:opacity-50"
                      : "bg-white border-gray-300 text-gray-900 disabled:opacity-50"
                  } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  required>
                  <option value="">Select Year</option>
                  {getAvailableYears(formData.level, formData.degree).map(
                    (year) => (
                      <option key={year} value={year}>
                        {year}
                        {year === "1"
                          ? "st"
                          : year === "2"
                          ? "nd"
                          : year === "3"
                          ? "rd"
                          : "th"}{" "}
                        Year
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                theme === "dark"
                  ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                theme === "dark"
                  ? "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                  : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              }`}>
              <Save className="w-4 h-4" />
              {loading ? "Updating..." : "Update Details"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

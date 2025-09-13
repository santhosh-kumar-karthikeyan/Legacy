// DEPRECATED: This full-page EventRegistrationForm has been replaced by the modal version (EventRegistrationModal)
// and the consolidated ViewRegistrations page (/registrations). Keep temporarily for reference or potential rollback.
// Consider removing after verification.

import React, { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useNavigate } from "react-router-dom";
import { X, ArrowLeft } from "lucide-react";
import { apiService } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { registrationAPI } from "../services/api";

export default function EventRegistrationForm() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [registrationFormData, setRegistrationFormData] = useState({
    eventId: "",
    eventType: "",
    teamName: "",
    participants: [
      {
        name: "",
        level: "",
        degree: "",
        dept: "",
        customDept: "",
        year: "",
        gender: "",
        email: "",
        mobile: "",
      },
    ],
  });

  // Education data structure based on Indian standards
  const educationData = {
    UG: {
      degrees: {
        BE: {
          name: "Bachelor of Engineering",
          departments: [
            "Computer Science Engineering",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biomedical Engineering",
            "Aerospace Engineering",
            "Automobile Engineering",
            "Information Technology",
            "Other",
          ],
          years: ["1", "2", "3", "4"],
        },
        BTech: {
          name: "Bachelor of Technology",
          departments: [
            "Computer Science and Engineering",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biotechnology",
            "Other",
          ],
          years: ["1", "2", "3", "4"],
        },
        BSc: {
          name: "Bachelor of Science",
          departments: [
            "Computer Science",
            "Information Technology",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Biology",
            "Biotechnology",
            "Microbiology",
            "Environmental Science",
            "Statistics",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BCA: {
          name: "Bachelor of Computer Applications",
          departments: [
            "Computer Applications",
            "Software Development",
            "Information Technology",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BA: {
          name: "Bachelor of Arts",
          departments: [
            "English",
            "Tamil",
            "Hindi",
            "History",
            "Economics",
            "Political Science",
            "Psychology",
            "Sociology",
            "Philosophy",
            "Literature",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BCom: {
          name: "Bachelor of Commerce",
          departments: [
            "Commerce",
            "Accounting and Finance",
            "Business Administration",
            "Banking and Insurance",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BBA: {
          name: "Bachelor of Business Administration",
          departments: [
            "Business Administration",
            "Marketing",
            "Finance",
            "Human Resources",
            "Operations Management",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BMS: {
          name: "Bachelor of Management Studies",
          departments: ["Management Studies", "Business Management", "Other"],
          years: ["1", "2", "3"],
        },
      },
    },
    PG: {
      degrees: {
        ME: {
          name: "Master of Engineering",
          departments: [
            "Computer Science Engineering",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biomedical Engineering",
            "Other",
          ],
          years: ["1", "2"],
        },
        MTech: {
          name: "Master of Technology",
          departments: [
            "Computer Science and Engineering",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Other",
          ],
          years: ["1", "2"],
        },
        MSc: {
          name: "Master of Science",
          departments: [
            "Computer Science",
            "Information Technology",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Biology",
            "Biotechnology",
            "Environmental Science",
            "Other",
          ],
          years: ["1", "2"],
        },
        MCA: {
          name: "Master of Computer Applications",
          departments: [
            "Computer Applications",
            "Software Engineering",
            "Information Technology",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        MA: {
          name: "Master of Arts",
          departments: [
            "English",
            "Tamil",
            "Hindi",
            "History",
            "Economics",
            "Political Science",
            "Psychology",
            "Sociology",
            "Other",
          ],
          years: ["1", "2"],
        },
        MCom: {
          name: "Master of Commerce",
          departments: [
            "Commerce",
            "Accounting and Finance",
            "Business Administration",
            "Other",
          ],
          years: ["1", "2"],
        },
        MBA: {
          name: "Master of Business Administration",
          departments: [
            "General Management",
            "Finance",
            "Marketing",
            "Human Resources",
            "Operations Management",
            "Information Technology",
            "Other",
          ],
          years: ["1", "2"],
        },
        MSW: {
          name: "Master of Social Work",
          departments: ["Social Work", "Community Development", "Other"],
          years: ["1", "2"],
        },
      },
    },
    PhD: {
      degrees: {
        PhD: {
          name: "Doctor of Philosophy",
          departments: [
            "Computer Science",
            "Electronics and Communication",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Biology",
            "English",
            "Economics",
            "Management",
            "Other",
          ],
          years: ["1", "2", "3", "4", "5"],
        },
      },
    },
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role === "admin") {
      navigate("/");
      showToast("Access denied. This page is for regular users only.", "error");
      return;
    }

    fetchEvents();
  }, [user, navigate]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await apiService.get("/api/v1/events");
      if (response && response.success) {
        setAllEvents(response.events || []);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
      showToast("Failed to load events. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEventChange = (eventId) => {
    const selectedEvent = allEvents.find((event) => event._id === eventId);
    const eventType =
      selectedEvent?.event_type || selectedEvent?.registration_type || "";

    setRegistrationFormData((prev) => ({
      ...prev,
      eventId: eventId,
      eventType: eventType,
      participants:
        eventType === "group" ? prev.participants : [prev.participants[0]],
    }));
  };

  const addParticipant = () => {
    setRegistrationFormData((prev) => ({
      ...prev,
      participants: [
        ...prev.participants,
        {
          name: "",
          level: "",
          degree: "",
          dept: "",
          customDept: "",
          year: "",
          gender: "",
          email: "",
          mobile: "",
        },
      ],
    }));
  };

  const removeParticipant = (index) => {
    setRegistrationFormData((prev) => ({
      ...prev,
      participants: prev.participants.filter((_, i) => i !== index),
    }));
  };

  const updateParticipant = (index, field, value) => {
    const newParticipants = [...registrationFormData.participants];
    newParticipants[index][field] = value;

    // Reset dependent fields when level changes
    if (field === "level") {
      newParticipants[index].degree = "";
      newParticipants[index].dept = "";
      newParticipants[index].customDept = "";
      newParticipants[index].year = "";
    }
    // Reset dependent fields when degree changes
    else if (field === "degree") {
      newParticipants[index].dept = "";
      newParticipants[index].customDept = "";
      newParticipants[index].year = "";
    }
    // Reset year when department changes
    else if (field === "dept") {
      newParticipants[index].year = "";
    }

    setRegistrationFormData((prev) => ({
      ...prev,
      participants: newParticipants,
    }));
  };

  // Helper functions to get available options
  const getAvailableDegrees = (level) => {
    if (!level || !educationData[level]) return [];
    return Object.keys(educationData[level].degrees);
  };

  const getAvailableDepartments = (level, degree) => {
    if (!level || !degree || !educationData[level]?.degrees[degree]) return [];
    return educationData[level].degrees[degree].departments;
  };

  const getAvailableYears = (level, degree) => {
    if (!level || !degree || !educationData[level]?.degrees[degree]) return [];
    return educationData[level].degrees[degree].years;
  };

  const handleSubmit = async () => {
    // Prevent double submission
    if (submitting) return;

    try {
      setSubmitting(true);

      // Validate required fields
      if (!registrationFormData.eventId) {
        showToast("Please select an event", "error");
        return;
      }

      if (
        registrationFormData.eventType === "group" &&
        !registrationFormData.teamName.trim()
      ) {
        showToast("Please enter a team name", "error");
        return;
      }

      if (registrationFormData.participants.length === 0) {
        showToast("Please add at least one participant", "error");
        return;
      }

      // Validate each participant
      for (let i = 0; i < registrationFormData.participants.length; i++) {
        const participant = registrationFormData.participants[i];

        if (!participant.name?.trim()) {
          showToast(`Please enter name for participant ${i + 1}`, "error");
          return;
        }

        if (!participant.level) {
          showToast(`Please select level for participant ${i + 1}`, "error");
          return;
        }

        if (!participant.degree) {
          showToast(`Please select degree for participant ${i + 1}`, "error");
          return;
        }

        if (!participant.dept) {
          showToast(
            `Please select department for participant ${i + 1}`,
            "error"
          );
          return;
        }

        if (participant.dept === "Other" && !participant.customDept?.trim()) {
          showToast(
            `Please specify department for participant ${i + 1}`,
            "error"
          );
          return;
        }

        if (!participant.year) {
          showToast(`Please select year for participant ${i + 1}`, "error");
          return;
        }

        if (!participant.gender) {
          showToast(`Please select gender for participant ${i + 1}`, "error");
          return;
        }
      }

      // Submit registration
      const response = await registrationAPI.registerEventWithParticipants(
        registrationFormData.eventId,
        registrationFormData.teamName || null,
        registrationFormData.participants
      );

      if (response.success) {
        showToast(
          `Successfully registered ${
            registrationFormData.participants.length
          } participant${
            registrationFormData.participants.length > 1 ? "s" : ""
          } for the event!`,
          "success"
        );

        // Navigate back to home or event list
        navigate("/");
      } else {
        showToast(response.message || "Registration failed", "error");
      }
    } catch (error) {
      console.error("Registration error:", error);

      // Handle specific error messages from backend
      if (error.response?.data?.message) {
        showToast(error.response.data.message, "error");
      } else if (error.message) {
        showToast(error.message, "error");
      } else {
        showToast(
          "An error occurred during registration. Please try again.",
          "error"
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen transition-all duration-300 ${
          theme === "dark" ? "bg-black" : "bg-gray-50"
        }`}>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div
              className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mb-4 mx-auto ${
                theme === "dark" ? "border-gray-600" : "border-gray-300"
              }`}></div>
            <p
              className={`text-lg ${
                theme === "dark" ? "text-gray-300" : "text-gray-600"
              }`}>
              Loading events...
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
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate("/")}
            className={`p-2 rounded-full mr-4 transition-colors ${
              theme === "dark"
                ? "hover:bg-gray-800 text-gray-400 hover:text-white"
                : "hover:bg-gray-100 text-gray-600 hover:text-gray-900"
            }`}>
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1
            className={`text-3xl font-bold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            Register for Event
          </h1>
        </div>

        {/* Main Form */}
        <div
          className={`rounded-2xl border p-8 ${
            theme === "dark"
              ? "bg-gray-900/50 border-gray-800"
              : "bg-white border-gray-200"
          }`}>
          <div className="space-y-8">
            {/* Event Selection */}
            <div>
              <label
                className={`block text-lg font-medium mb-3 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Select Event *
              </label>
              <select
                value={registrationFormData.eventId}
                onChange={(e) => handleEventChange(e.target.value)}
                className={`w-full px-4 py-4 rounded-xl border text-lg transition-colors ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700 text-white focus:border-blue-400"
                    : "bg-white border-gray-300 text-gray-900 focus:border-blue-500"
                } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                <option value="">Choose an event</option>
                {allEvents.map((event) => (
                  <option key={event._id} value={event._id}>
                    {event.name || event.title} -{" "}
                    {event.event_type || event.registration_type}
                  </option>
                ))}
              </select>
            </div>

            {/* Team Name (for group events) */}
            {registrationFormData.eventType === "group" && (
              <div>
                <label
                  className={`block text-lg font-medium mb-3 ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  Team Name *
                </label>
                <input
                  type="text"
                  value={registrationFormData.teamName}
                  onChange={(e) =>
                    setRegistrationFormData((prev) => ({
                      ...prev,
                      teamName: e.target.value,
                    }))
                  }
                  placeholder="Enter team name"
                  className={`w-full px-4 py-4 rounded-xl border text-lg transition-colors ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-blue-400"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>
            )}

            {/* Participants Section */}
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2
                  className={`text-2xl font-semibold ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  {registrationFormData.eventType === "group"
                    ? "Team Members"
                    : "Participant Details"}
                </h2>
                {registrationFormData.eventType === "group" && (
                  <button
                    onClick={addParticipant}
                    className={`px-6 py-3 rounded-xl text-lg font-medium transition-colors ${
                      theme === "dark"
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}>
                    Add Member
                  </button>
                )}
              </div>

              {/* Participant Forms */}
              {registrationFormData.participants.map((participant, index) => (
                <div
                  key={index}
                  className={`p-6 rounded-xl border mb-6 ${
                    theme === "dark"
                      ? "bg-gray-800/50 border-gray-700"
                      : "bg-gray-50 border-gray-200"
                  }`}>
                  <div className="flex justify-between items-center mb-6">
                    <h3
                      className={`text-xl font-semibold ${
                        theme === "dark" ? "text-white" : "text-gray-900"
                      }`}>
                      {registrationFormData.eventType === "group"
                        ? `Member ${index + 1}`
                        : "Participant"}
                    </h3>
                    {registrationFormData.eventType === "group" &&
                      registrationFormData.participants.length > 1 && (
                        <button
                          onClick={() => removeParticipant(index)}
                          className="text-red-500 hover:text-red-600 p-2">
                          <X className="w-5 h-5" />
                        </button>
                      )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Name *
                      </label>
                      <input
                        type="text"
                        value={participant.name}
                        onChange={(e) =>
                          updateParticipant(index, "name", e.target.value)
                        }
                        placeholder="Full name"
                        className={`w-full px-4 py-3 rounded-lg border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                            : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                      />
                    </div>
                    {/* Level */}
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Level *
                      </label>
                      <select
                        value={participant.level}
                        onChange={(e) =>
                          updateParticipant(index, "level", e.target.value)
                        }
                        className={`w-full px-4 py-3 rounded-lg border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-600 text-white"
                            : "bg-white border-gray-300 text-gray-900"
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                        <option value="">Select level</option>
                        <option value="UG">UG (Undergraduate)</option>
                        <option value="PG">PG (Postgraduate)</option>
                        <option value="PhD">PhD (Doctoral)</option>
                      </select>
                    </div>
                    {/* Degree */}
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Degree *
                      </label>
                      <select
                        value={participant.degree}
                        onChange={(e) =>
                          updateParticipant(index, "degree", e.target.value)
                        }
                        disabled={!participant.level}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-600 text-white disabled:opacity-50"
                            : "bg-white border-gray-300 text-gray-900 disabled:opacity-50"
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                        <option value="">Select degree</option>
                        {getAvailableDegrees(participant.level).map(
                          (degree) => (
                            <option key={degree} value={degree}>
                              {degree} -{" "}
                              {
                                educationData[participant.level]?.degrees[
                                  degree
                                ]?.name
                              }
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    {/* Department */}
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Department *
                      </label>
                      <select
                        value={participant.dept}
                        onChange={(e) =>
                          updateParticipant(index, "dept", e.target.value)
                        }
                        disabled={!participant.degree}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-600 text-white disabled:opacity-50"
                            : "bg-white border-gray-300 text-gray-900 disabled:opacity-50"
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                        <option value="">Select department</option>
                        {getAvailableDepartments(
                          participant.level,
                          participant.degree
                        ).map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>
                    {/* Custom Department (if Other is selected) */}
                    {participant.dept === "Other" && (
                      <div>
                        <label
                          className={`block text-sm font-medium mb-2 ${
                            theme === "dark" ? "text-gray-300" : "text-gray-700"
                          }`}>
                          Specify Department *
                        </label>
                        <input
                          type="text"
                          value={participant.customDept}
                          onChange={(e) =>
                            updateParticipant(
                              index,
                              "customDept",
                              e.target.value
                            )
                          }
                          placeholder="Enter your department"
                          className={`w-full px-4 py-3 rounded-lg border ${
                            theme === "dark"
                              ? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                              : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                          } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                        />
                      </div>
                    )}{" "}
                    {/* Year of Study */}
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Year of Study *
                      </label>
                      <select
                        value={participant.year}
                        onChange={(e) =>
                          updateParticipant(index, "year", e.target.value)
                        }
                        disabled={!participant.degree}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-600 text-white disabled:opacity-50"
                            : "bg-white border-gray-300 text-gray-900 disabled:opacity-50"
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                        <option value="">Select year</option>
                        {getAvailableYears(
                          participant.level,
                          participant.degree
                        ).map((year) => (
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
                        ))}
                      </select>
                    </div>
                    {/* Gender */}
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Gender *
                      </label>
                      <select
                        value={participant.gender}
                        onChange={(e) =>
                          updateParticipant(index, "gender", e.target.value)
                        }
                        className={`w-full px-4 py-3 rounded-lg border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-600 text-white"
                            : "bg-white border-gray-300 text-gray-900"
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}>
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    {/* Email (Optional) */}
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={participant.email}
                        onChange={(e) =>
                          updateParticipant(index, "email", e.target.value)
                        }
                        placeholder="email@example.com"
                        className={`w-full px-4 py-3 rounded-lg border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                            : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                      />
                    </div>
                    {/* Mobile (Optional) */}
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          theme === "dark" ? "text-gray-300" : "text-gray-700"
                        }`}>
                        Mobile Number (Optional)
                      </label>
                      <input
                        type="tel"
                        value={participant.mobile}
                        onChange={(e) =>
                          updateParticipant(index, "mobile", e.target.value)
                        }
                        placeholder="+91 9876543210"
                        className={`w-full px-4 py-3 rounded-lg border ${
                          theme === "dark"
                            ? "bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                            : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => navigate("/")}
                className={`px-8 py-4 rounded-xl text-lg font-medium transition-colors ${
                  theme === "dark"
                    ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}>
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className={`px-8 py-4 rounded-xl text-lg font-medium transition-colors ${
                  submitting
                    ? "bg-blue-400 cursor-not-allowed"
                    : theme === "dark"
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}>
                {submitting ? "Submitting..." : "Submit Registration"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

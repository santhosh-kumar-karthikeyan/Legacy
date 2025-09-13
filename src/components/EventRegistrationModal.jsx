import React, { useState, useEffect } from "react";
import { X, Info } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useToast } from "../hooks/useToast";
import { apiService, registrationAPI } from "../services/api";

/*
  Modal version of EventRegistrationForm.
  Props:
    isOpen: boolean
    onClose: () => void
    onSuccess: (payload) => void (called af                                        <select value={participant.year} disabled={!participant.degree} onChange={e=>updateParticipant(index,'year',e.target.value)} className={`w-full px-3 py-2 rounded-lg border text-sm ${theme==='dark' ? 'bg-gray-900 border-gray-700 text-white disabled:opacity-40':'bg-white border-gray-300 text-gray-900 disabled:opacity-40'}`}>
                          <option value="">Select Year</option>
                          {getAvailableYears(participant.level, participant.degree).map(y => (<option key={y} value={y}>{y}{y==='1'?'st':y==='2'?'nd':y==='3'?'rd':'th'} Year</option>))}
                        </select>    <select value={participant.dept} disabled={!participant.degree} onChange={e=>updateParticipant(index,'dept',e.target.value)} className={`w-full px-3 py-2 rounded-lg border text-sm ${theme==='dark' ? 'bg-gray-900 border-gray-700 text-white disabled:opacity-40':'bg-white border-gray-300 text-gray-900 disabled:opacity-40'}`}>
                          <option value="">Select Department</option>
                          {getAvailableDepartments(participant.level, participant.degree).map(dep => (<option key={dep} value={dep}>{dep}</option>))}
                        </select>successful submission)
*/
export default function EventRegistrationModal({ isOpen, onClose, onSuccess }) {
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [allEvents, setAllEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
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

  // Comprehensive Indian Education Standards
  const educationData = React.useMemo(
    () => ({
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
              "Biotechnology",
              "Environmental Engineering",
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
              "Aerospace Engineering",
              "Production Engineering",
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
              "Biochemistry",
              "Zoology",
              "Botany",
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
              "Data Science",
              "Other",
            ],
            years: ["1", "2", "3"],
          },
          BA: {
            name: "Bachelor of Arts",
            departments: [
              "English Literature",
              "Tamil Literature",
              "Hindi Literature",
              "History",
              "Economics",
              "Political Science",
              "Psychology",
              "Sociology",
              "Philosophy",
              "Geography",
              "Journalism",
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
              "International Business",
              "Corporate Secretaryship",
              "Other",
            ],
            years: ["1", "2", "3"],
          },
          BBA: {
            name: "Bachelor of Business Administration",
            departments: [
              "General Management",
              "Marketing",
              "Finance",
              "Human Resources",
              "Operations Management",
              "International Business",
              "Digital Marketing",
              "Other",
            ],
            years: ["1", "2", "3"],
          },
          BMS: {
            name: "Bachelor of Management Studies",
            departments: [
              "Management Studies",
              "Business Management",
              "Operations Management",
              "Other",
            ],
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
              "Structural Engineering",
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
              "VLSI Design",
              "Embedded Systems",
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
              "Data Science",
              "Bioinformatics",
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
              "Data Science",
              "Artificial Intelligence",
              "Other",
            ],
            years: ["1", "2", "3"],
          },
          MA: {
            name: "Master of Arts",
            departments: [
              "English Literature",
              "Tamil Literature",
              "Hindi Literature",
              "History",
              "Economics",
              "Political Science",
              "Psychology",
              "Sociology",
              "Philosophy",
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
              "International Business",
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
              "International Business",
              "Supply Chain Management",
              "Other",
            ],
            years: ["1", "2"],
          },
          MSW: {
            name: "Master of Social Work",
            departments: [
              "Social Work",
              "Community Development",
              "Family and Child Welfare",
              "Other",
            ],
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
              "English Literature",
              "Tamil Literature",
              "Economics",
              "Management Studies",
              "Psychology",
              "History",
              "Other",
            ],
            years: ["1", "2", "3", "4", "5"],
          },
        },
      },
    }),
    []
  );

  useEffect(() => {
    if (!isOpen) return; // only load when opened
    let ignore = false;
    const fetchEventsAndRegistrations = async () => {
      try {
        setLoading(true);

        // Fetch all events
        const eventsResponse = await apiService.get("/api/v1/events");

        // Fetch college registrations to check what events are already taken
        const registrationsResponse = await apiService.get(
          "/api/v1/registration/college"
        );

        if (
          !ignore &&
          eventsResponse?.success &&
          registrationsResponse?.success
        ) {
          const allEventsData = eventsResponse.events || [];
          const collegeRegistrations = [
            ...(registrationsResponse.data?.soloRegistrations || []),
            ...(registrationsResponse.data?.teamRegistrations || []),
          ];

          // Get event IDs that the college has already registered for
          const registeredEventIds = collegeRegistrations.map(
            (reg) => reg.eventId
          );
          setRegisteredEvents(registeredEventIds);

          // Filter out events that are already registered by the college
          const availableEvents = allEventsData.filter(
            (event) =>
              event.isActive &&
              !event.isArchived &&
              !registeredEventIds.includes(event._id)
          );

          setAllEvents(availableEvents);
        }
      } catch (e) {
        console.error(e);
        if (!ignore) {
          showToast("Failed to load events", "error");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };
    fetchEventsAndRegistrations();
    return () => {
      ignore = true;
    };
  }, [isOpen, showToast]);

  const handleEventChange = (eventId) => {
    const selectedEvent = allEvents.find((e) => e._id === eventId);
    const eventType =
      selectedEvent?.event_type || selectedEvent?.registration_type || "";
    setRegistrationFormData((prev) => ({
      ...prev,
      eventId,
      eventType,
      participants:
        eventType === "group" ? prev.participants : [prev.participants[0]],
    }));
  };

  // Helper function to check if a participant's gender conflicts with team
  const hasGenderConflict = (participantIndex) => {
    if (
      registrationFormData.eventType !== "group" ||
      registrationFormData.participants.length <= 1
    ) {
      return false;
    }

    const currentGender =
      registrationFormData.participants[participantIndex]?.gender;
    if (!currentGender) return false;

    const otherGenders = registrationFormData.participants
      .map((p, idx) => (idx !== participantIndex ? p.gender : null))
      .filter((g) => g && g.trim() !== "");

    if (otherGenders.length === 0) return false;

    return otherGenders.some((g) => g !== currentGender);
  };

  // Helper function to check gender conflicts in team events
  const getGenderConflictWarning = () => {
    if (
      registrationFormData.eventType !== "group" ||
      registrationFormData.participants.length <= 1
    ) {
      return null;
    }

    const genders = registrationFormData.participants
      .map((p) => p.gender)
      .filter((g) => g && g.trim() !== "");

    if (genders.length <= 1) {
      return null;
    }

    const uniqueGenders = [...new Set(genders)];
    if (uniqueGenders.length > 1) {
      return (
        <div
          className={`mb-4 p-3 rounded-lg border-l-4 ${
            theme === "dark"
              ? "bg-red-900/20 border-red-500 text-red-300"
              : "bg-red-50 border-red-400 text-red-700"
          }`}>
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg
                className="w-5 h-5 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h4 className="font-medium">Gender Conflict Detected</h4>
              <p className="text-sm mt-1">
                All team members must be of the same gender. Please ensure all
                participants select the same gender option (Male, Female, or
                Other).
              </p>
            </div>
          </div>
        </div>
      );
    }

    return null;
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
    setRegistrationFormData((prev) => {
      const participants = [...prev.participants];
      participants[index][field] = value;
      if (field === "level") {
        participants[index].degree = "";
        participants[index].dept = "";
        participants[index].customDept = "";
        participants[index].year = "";
      } else if (field === "degree") {
        participants[index].dept = "";
        participants[index].customDept = "";
        participants[index].year = "";
      } else if (field === "dept") {
        participants[index].year = "";
      }
      return { ...prev, participants };
    });
  };

  const getAvailableDegrees = (level) =>
    level && educationData[level]
      ? Object.keys(educationData[level].degrees)
      : [];
  const getAvailableDepartments = (level, degree) =>
    level && degree && educationData[level]?.degrees[degree]
      ? educationData[level].degrees[degree].departments
      : [];
  const getAvailableYears = (level, degree) =>
    level && degree && educationData[level]?.degrees[degree]
      ? educationData[level].degrees[degree].years
      : [];

  const handleSubmit = async () => {
    if (submitting) return;
    try {
      setSubmitting(true);
      const data = registrationFormData;
      if (!data.eventId) {
        showToast("Please select an event", "error");
        return;
      }
      if (data.eventType === "group" && !data.teamName.trim()) {
        showToast("Please enter a team name", "error");
        return;
      }
      if (data.participants.length === 0) {
        showToast("Please add at least one participant", "error");
        return;
      }
      for (let i = 0; i < data.participants.length; i++) {
        const p = data.participants[i];
        if (!p.name?.trim()) {
          showToast(`Enter name for participant ${i + 1}`, "error");
          return;
        }
        if (!p.level) {
          showToast(`Select level for participant ${i + 1}`, "error");
          return;
        }
        if (!p.degree) {
          showToast(`Select degree for participant ${i + 1}`, "error");
          return;
        }
        if (!p.dept) {
          showToast(`Select department for participant ${i + 1}`, "error");
          return;
        }
        if (p.dept === "Other" && !p.customDept?.trim()) {
          showToast(`Specify department for participant ${i + 1}`, "error");
          return;
        }
        if (!p.year) {
          showToast(`Select year for participant ${i + 1}`, "error");
          return;
        }
        if (!p.gender) {
          showToast(`Select gender for participant ${i + 1}`, "error");
          return;
        }
      }

      // Gender validation for team events
      if (data.eventId && data.participants.length > 1) {
        const selectedEvent = allEvents.find((e) => e._id === data.eventId);
        if (selectedEvent?.type === "group") {
          const genders = data.participants
            .map((p) => p.gender)
            .filter((g) => g);
          const uniqueGenders = [...new Set(genders)];
          if (uniqueGenders.length > 1) {
            showToast(
              "All team members must be of the same gender. Please ensure all participants are either Male, Female, or Other.",
              "error"
            );
            return;
          }
        }
      }
      const response = await registrationAPI.registerEventWithParticipants(
        data.eventId,
        data.teamName || null,
        data.participants
      );
      if (response.success) {
        showToast("Registration submitted", "success");
        onSuccess?.(response);
        onClose();
      } else {
        showToast(response.message || "Registration failed", "error");
      }
    } catch (e) {
      console.error(e);
      showToast(
        e.response?.data?.message || e.message || "Error during registration",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start md:items-center justify-center overflow-y-auto">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative w-full max-w-5xl mx-auto my-8 md:my-12 rounded-2xl shadow-2xl border flex flex-col max-h-[90vh] ${
          theme === "dark"
            ? "bg-gray-900/90 border-gray-800"
            : "bg-white/95 border-gray-200"
        } overflow-hidden`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700/40 bg-gradient-to-r from-blue-600/20 to-purple-600/20">
          <h2
            className={`text-xl font-semibold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            Register For Event
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 py-6 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-sm text-gray-400">
              Loading events...
            </div>
          ) : (
            <div className="space-y-8 pb-32">
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Select Event *
                </label>
                <select
                  value={registrationFormData.eventId}
                  onChange={(e) => handleEventChange(e.target.value)}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/30`}>
                  <option value="">Choose an event</option>
                  {allEvents.map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.name || ev.title} -{" "}
                      {ev.event_type || ev.registration_type}
                    </option>
                  ))}
                </select>

                {/* College Registration Restriction Info */}
                {registeredEvents.length > 0 && (
                  <div
                    className={`mt-3 p-3 rounded-lg ${
                      theme === "dark"
                        ? "bg-blue-900/20 border-blue-700"
                        : "bg-blue-50 border-blue-200"
                    } border`}>
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            theme === "dark" ? "text-blue-200" : "text-blue-800"
                          }`}>
                          College Registration Policy
                        </p>
                        <p
                          className={`text-xs mt-1 ${
                            theme === "dark" ? "text-blue-300" : "text-blue-700"
                          }`}>
                          Your college has already registered for{" "}
                          {registeredEvents.length} event(s). Only events
                          available for new registrations are shown above.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {allEvents.length === 0 && !loading && (
                  <div
                    className={`mt-3 p-4 rounded-lg text-center ${
                      theme === "dark"
                        ? "bg-gray-800 border-gray-700"
                        : "bg-gray-50 border-gray-200"
                    } border`}>
                    <p
                      className={`text-sm ${
                        theme === "dark" ? "text-gray-400" : "text-gray-600"
                      }`}>
                      No events available for registration. Your college may
                      have already registered for all available events.
                    </p>
                  </div>
                )}
              </div>
              {registrationFormData.eventType === "group" && (
                <>
                  <div
                    className={`p-4 rounded-lg mb-4 ${
                      theme === "dark"
                        ? "bg-yellow-900/20 border-yellow-700"
                        : "bg-yellow-50 border-yellow-200"
                    } border flex items-start gap-3`}>
                    <Info className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          theme === "dark"
                            ? "text-yellow-200"
                            : "text-yellow-800"
                        }`}>
                        Team Registration Rule
                      </p>
                      <p
                        className={`text-sm mt-1 ${
                          theme === "dark"
                            ? "text-yellow-300"
                            : "text-yellow-700"
                        }`}>
                        All team members must be of the same gender for team
                        events.
                      </p>
                    </div>
                  </div>
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}>
                      Team Name *
                    </label>
                    <input
                      type="text"
                      value={registrationFormData.teamName}
                      onChange={(e) =>
                        setRegistrationFormData((p) => ({
                          ...p,
                          teamName: e.target.value,
                        }))
                      }
                      className={`w-full px-4 py-3 rounded-lg border ${
                        theme === "dark"
                          ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                          : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                      } focus:outline-none focus:ring-2 focus:ring-blue-500/30`}
                      placeholder="Enter team name"
                    />
                  </div>
                </>
              )}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3
                    className={`text-lg font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {registrationFormData.eventType === "group"
                      ? "Team Members"
                      : "Participant Details"}
                  </h3>
                  {registrationFormData.eventType === "group" && (
                    <button
                      onClick={addParticipant}
                      className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors">
                      Add Member
                    </button>
                  )}
                </div>

                {/* Gender Conflict Warning */}
                {getGenderConflictWarning()}

                {registrationFormData.participants.map((participant, index) => (
                  <div
                    key={index}
                    className={`mb-6 p-4 rounded-xl border ${
                      theme === "dark"
                        ? "bg-gray-800/60 border-gray-700"
                        : "bg-gray-50 border-gray-200"
                    }`}>
                    <div className="flex items-center justify-between mb-4">
                      <h4
                        className={`font-medium ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}>
                        {registrationFormData.eventType === "group"
                          ? `Member ${index + 1}`
                          : "Participant"}
                      </h4>
                      {registrationFormData.eventType === "group" &&
                        registrationFormData.participants.length > 1 && (
                          <button
                            onClick={() => removeParticipant(index)}
                            className="text-red-400 hover:text-red-500 text-xs">
                            Remove
                          </button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1 text-gray-400">
                          Name *
                        </label>
                        <input
                          value={participant.name}
                          onChange={(e) =>
                            updateParticipant(index, "name", e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm ${
                            theme === "dark"
                              ? "bg-gray-900 border-gray-700 text-white"
                              : "bg-white border-gray-300 text-gray-900"
                          }`}
                          placeholder="Full name"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1 text-gray-400">
                          Level *
                        </label>
                        <select
                          value={participant.level}
                          onChange={(e) =>
                            updateParticipant(index, "level", e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm ${
                            theme === "dark"
                              ? "bg-gray-900 border-gray-700 text-white"
                              : "bg-white border-gray-300 text-gray-900"
                          }`}>
                          <option value="">Select level</option>
                          <option value="UG">UG</option>
                          <option value="PG">PG</option>
                          <option value="PhD">PhD</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1 text-gray-400">
                          Degree *
                        </label>
                        <select
                          value={participant.degree}
                          disabled={!participant.level}
                          onChange={(e) =>
                            updateParticipant(index, "degree", e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm ${
                            theme === "dark"
                              ? "bg-gray-900 border-gray-700 text-white disabled:opacity-40"
                              : "bg-white border-gray-300 text-gray-900 disabled:opacity-40"
                          }`}>
                          <option value="">Select degree</option>
                          {getAvailableDegrees(participant.level).map((d) => (
                            <option key={d} value={d}>
                              {d} -{" "}
                              {
                                educationData[participant.level]?.degrees[d]
                                  ?.name
                              }
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1 text-gray-400">
                          Department *
                        </label>
                        <select
                          value={participant.dept}
                          disabled={!participant.degree}
                          onChange={(e) =>
                            updateParticipant(index, "dept", e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm ${
                            theme === "dark"
                              ? "bg-gray-900 border-gray-700 text-white disabled:opacity-40"
                              : "bg-white border-gray-300 text-gray-900 disabled:opacity-40"
                          }`}>
                          <option value="">Select department</option>
                          {getAvailableDepartments(
                            participant.level,
                            participant.degree
                          ).map((dep) => (
                            <option key={dep} value={dep}>
                              {dep}
                            </option>
                          ))}
                        </select>
                      </div>
                      {participant.dept === "Other" && (
                        <div>
                          <label className="block text-xs font-medium mb-1 text-gray-400">
                            Specify Department *
                          </label>
                          <input
                            value={participant.customDept}
                            onChange={(e) =>
                              updateParticipant(
                                index,
                                "customDept",
                                e.target.value
                              )
                            }
                            className={`w-full px-3 py-2 rounded-lg border text-sm ${
                              theme === "dark"
                                ? "bg-gray-900 border-gray-700 text-white"
                                : "bg-white border-gray-300 text-gray-900"
                            }`}
                            placeholder="Department"
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-medium mb-1 text-gray-400">
                          Year *
                        </label>
                        <select
                          value={participant.year}
                          disabled={!participant.degree}
                          onChange={(e) =>
                            updateParticipant(index, "year", e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm ${
                            theme === "dark"
                              ? "bg-gray-900 border-gray-700 text-white disabled:opacity-40"
                              : "bg-white border-gray-300 text-gray-900 disabled:opacity-40"
                          }`}>
                          <option value="">Select year</option>
                          {getAvailableYears(
                            participant.level,
                            participant.degree
                          ).map((y) => (
                            <option key={y} value={y}>
                              {y}
                              {y === "1"
                                ? "st"
                                : y === "2"
                                ? "nd"
                                : y === "3"
                                ? "rd"
                                : "th"}{" "}
                              Year
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          className={`block text-xs font-medium mb-1 ${
                            hasGenderConflict(index)
                              ? "text-red-400"
                              : "text-gray-400"
                          }`}>
                          Gender *{" "}
                          {hasGenderConflict(index) && (
                            <span className="text-red-400">
                              ⚠️ Gender conflict
                            </span>
                          )}
                        </label>
                        <select
                          value={participant.gender}
                          onChange={(e) =>
                            updateParticipant(index, "gender", e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm transition-all ${
                            hasGenderConflict(index)
                              ? theme === "dark"
                                ? "bg-gray-900 border-red-500 text-white ring-1 ring-red-500/50"
                                : "bg-white border-red-500 text-gray-900 ring-1 ring-red-500/50"
                              : theme === "dark"
                              ? "bg-gray-900 border-gray-700 text-white"
                              : "bg-white border-gray-300 text-gray-900"
                          }`}>
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                        {hasGenderConflict(index) && (
                          <p
                            className={`text-xs mt-1 ${
                              theme === "dark" ? "text-red-400" : "text-red-600"
                            }`}>
                            All team members must have the same gender
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1 text-gray-400">
                          Email (Optional)
                        </label>
                        <input
                          value={participant.email}
                          onChange={(e) =>
                            updateParticipant(index, "email", e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm ${
                            theme === "dark"
                              ? "bg-gray-900 border-gray-700 text-white"
                              : "bg-white border-gray-300 text-gray-900"
                          }`}
                          placeholder="email@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1 text-gray-400">
                          Mobile (Optional)
                        </label>
                        <input
                          value={participant.mobile}
                          onChange={(e) =>
                            updateParticipant(index, "mobile", e.target.value)
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-sm ${
                            theme === "dark"
                              ? "bg-gray-900 border-gray-700 text-white"
                              : "bg-white border-gray-300 text-gray-900"
                          }`}
                          placeholder="+91 9876543210"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 px-6 py-4 border-t flex justify-end gap-3 bg-gray-900/30 backdrop-blur-md">
          <button
            onClick={onClose}
            className={`px-5 py-2 rounded-lg text-sm font-medium ${
              theme === "dark"
                ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            } transition-colors`}>
            Cancel
          </button>
          <button
            disabled={submitting}
            onClick={handleSubmit}
            className={`px-6 py-2 rounded-lg text-sm font-medium ${
              submitting
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            } text-white transition-colors`}>
            {submitting ? "Submitting..." : "Submit Registration"}
          </button>
        </div>
      </div>
    </div>
  );
}

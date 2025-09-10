import React, { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useNavigate } from "react-router-dom";
import {
  X,
  Users,
  Calendar,
  MapPin,
  Award,
  Clock,
  User,
  Search,
  Filter,
  CheckCircle,
} from "lucide-react";
import { apiService, registrationAPI } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import CountDownTimer from "./CountDown";

function OrganizerHeader({ theme, logoSrc, name }) {
  const [imgOk, setImgOk] = useState(true);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Top tag like the reference */}
      <div
        className={`uppercase text-xs md:text-sm tracking-widest font-semibold px-3 py-1 rounded-full
          ${theme === "dark" ? "bg-gray-800 text-gray-200 border border-gray-700" : "bg-gray-100 text-gray-700 border border-gray-200"}`}>
        Presented by
      </div>

      <div className="flex items-center justify-center gap-4 md:gap-5">
        {/* Logo or Fallback */}
        {imgOk ? (
          <img
            src={logoSrc}
            alt={`${name} logo`}
            className={`h-12 w-12 md:h-16 md:w-16 lg:h-20 lg:w-20 rounded-full object-contain border
              ${theme === "dark" ? "border-gray-700 bg-gray-900" : "border-gray-200 bg-white"}`}
            onError={() => setImgOk(false)}
            loading="eager"
          />
        ) : (
          <div
            className={`h-12 w-12 md:h-16 md:w-16 lg:h-20 lg:w-20 rounded-full grid place-items-center font-bold
              ${theme === "dark" ? "bg-gray-900 text-gray-300 border border-gray-700" : "bg-gray-100 text-gray-700 border border-gray-200"}`}>
            MS
          </div>
        )}

        {/* Big College Name */}
        <h2
          className={`font-extrabold leading-tight text-balance
            ${theme === "dark" ? "text-white" : "text-gray-900"}
            text-2xl md:text-4xl lg:text-5xl`}>
          {name}
        </h2>
      </div>
    </div>
  );
}


export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [allEvents, setAllEvents] = useState([]); // Store all events
  const [events, setEvents] = useState([]); // Filtered events for display
  const [filterType, setFilterType] = useState("");
  const [filterClub, setFilterClub] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [eventTypes, setEventTypes] = useState([]);
  const [availableClubs, setAvailableClubs] = useState([]); // Dynamic clubs from filtered events
  const [isRegistering, setIsRegistering] = useState(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [confirmEventName, setConfirmEventName] = useState("");
  const [registrationModalError, setRegistrationModalError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const { theme } = useTheme();
  const fiestaDate = new Date("2025-09-30T00:00:00");
  // Check if user is registered for an event
  const isUserRegistered = (event) => {
    if (!user || !user._id || !event.applications) {
      console.log("[isUserRegistered] Missing data:", {
        hasUser: !!user,
        hasUserId: !!(user && user._id),
        hasApplications: !!(event && event.applications),
        eventName: event?.name || event?.title,
        applicationsLength: event?.applications?.length || 0,
      });
      return false;
    }

    // Debug: Log the applications structure
    if (event.applications.length > 0) {
      console.log("[isUserRegistered] Applications structure:", {
        eventName: event.name || event.title,
        firstApplication: event.applications[0],
        userIdType: typeof user._id,
        userId: user._id,
      });
    }

    const isRegistered = event.applications.some((app) => {
      // Handle both string and ObjectId comparisons more robustly
      let appUserId;
      let currentUserId;

      // Extract userId from application (could be nested in user object if populated)
      if (app.userId && typeof app.userId === "object" && app.userId._id) {
        // If userId is populated as an object
        appUserId = app.userId._id.toString();
      } else if (app.userId) {
        // If userId is just an ObjectId string
        appUserId = app.userId.toString();
      } else {
        appUserId = null;
      }

      // Ensure current user ID is a string
      currentUserId = user._id.toString();

      const matches = appUserId === currentUserId;

      if (matches) {
        console.log("[isUserRegistered] MATCH FOUND:", {
          eventName: event.name || event.title,
          appUserId,
          currentUserId,
          applicationData: app,
        });
      }

      return matches;
    });

    console.log("[isUserRegistered] Final result:", {
      eventName: event.name || event.title,
      userId: user._id,
      applicationsCount: event.applications.length,
      isRegistered,
      applicationUserIds: event.applications.map((app) => ({
        userId: app.userId,
        type: typeof app.userId,
      })),
    });

    return isRegistered;
  };

  // Handle solo event registration directly
  const handleSoloRegistration = (event) => {
    // Show confirmation modal
    setSelectedEvent(event);
    setShowRegistrationModal(true);
    setConfirmEventName("");
    setRegistrationModalError("");
  };

  // Confirm and proceed with registration
  const confirmRegistration = async () => {
    if (!selectedEvent) return;

    if (confirmEventName.trim() !== selectedEvent.title.trim()) {
      setRegistrationModalError(
        "Event name doesn't match. Please type the exact event name."
      );
      return;
    }

    if (!user) {
      setShowRegistrationModal(false);
      setSelectedEvent(null);
      navigate("/auth/signin");
      return;
    }

    setIsRegistering(true);
    setRegistrationModalError(""); // Clear any previous errors

    try {
      const response = await registrationAPI.registerSolo(selectedEvent._id);
      if (response.success) {
        showToast(
          `Successfully registered for ${selectedEvent.title}!`,
          "success"
        );
        // Close modal and clear state on success
        setShowRegistrationModal(false);
        setSelectedEvent(null);
        setConfirmEventName("");
        // Refresh events to update registration status
      } else {
        // Show error but keep modal open
        setRegistrationModalError(response.message || "Registration failed");
        showToast(response.message || "Registration failed", "error");
      }
    } catch (error) {
      console.error("Registration error:", error);
      // Show error but keep modal open
      setRegistrationModalError("Registration failed. Please try again.");
      showToast("Registration failed. Please try again.", "error");
    } finally {
      setIsRegistering(false);
    }
  };

  // Handle enroll button click - scroll to events if logged in, otherwise navigate to login
  const handleEnrollClick = () => {
    // Check if user is properly authenticated
    if (user && user._id && user.isVerified) {
      // User is logged in and verified, scroll to events section
      const eventsSection = document.getElementById("events-section");
      if (eventsSection) {
        eventsSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else {
        // Fallback: try again after a short delay in case the section hasn't rendered yet
        setTimeout(() => {
          const eventsSectionRetry = document.getElementById("events-section");
          if (eventsSectionRetry) {
            eventsSectionRetry.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          } else {
            showToast(
              "Events section loading, please scroll down to see events",
              "info"
            );
          }
        }, 100);
      }
    } else {
      // User is not logged in or not verified, redirect to login
      showToast("Please login to enroll in events", "info");
      navigate("/auth/signin");
    }
  };

  // Fetch initial data
  const fetchInitialData = async () => {
    try {
      setLoading(true);

      setEventTypes(["solo", "group"]);

      // Note: clubs are now populated from events in applyFilters

      // Fetch initial events
      await fetchEvents();
    } catch (error) {
      console.error("Error fetching initial data:", error);
      setError("Failed to load events. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch events with filters
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);

      let response;
      response = await apiService.get("/api/v1/events");
      console.log("[Home] Events API response:", response);
      if (response && response.success) {
        let fetchedEvents = response.events || [];

        // Map API fields to frontend expectations
        fetchedEvents = fetchedEvents.map((event) => ({
          ...event,
          title: event.name,
          registration_type: event.event_type,
          organizing_club: event.clubInCharge || "General",
          event_date: event.event_date || event.createdAt,
          registration_deadline:
            event.registration_deadline || event.applicationDeadline,
          max_participants: event.max_participants || event.maxApplications,
        }));

        console.log("[Home] Mapped events:", fetchedEvents);

        // Debug: Check if applications data is present
        fetchedEvents.forEach((event) => {
          if (event.applications && event.applications.length > 0) {
            console.log(
              `[Home] Event "${event.name}" has ${event.applications.length} applications:`,
              event.applications.map((app) => ({
                userId: app.userId,
                appliedAt: app.appliedAt,
              }))
            );
          }
        });

        // Store all events
        setAllEvents(fetchedEvents);

        // Apply client-side filtering
        applyFilters(fetchedEvents);
      } else {
        console.error("API returned error:", response);
        setError(response?.message || "Failed to fetch events");
      }
    } catch (error) {
      console.error("[Home] Error fetching events:", error);
      setError("Failed to fetch events. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // If user is admin or super admin, redirect to dashboard
    console.log("User role check:", user?.role);
    if (user?.role === "admin") {
      navigate("/admin/dashboard");
    } else if (user?.role === "superadmin") {
      navigate("/superadmin/dashboard");
    }
    // Otherwise, fetch initial data
    else {
      fetchInitialData();
      // console.log("Fetching initial data for user:", user);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (allEvents.length > 0) {
        applyFilters(allEvents);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [filterType, filterClub, search]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle escape key for modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && showRegistrationModal) {
        setShowRegistrationModal(false);
        setSelectedEvent(null);
        setConfirmEventName("");
        setRegistrationModalError("");
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [showRegistrationModal]);

  // Navigate to event detail page
  const navigateToEventDetail = (event) => {
    // First scroll to events section
    const eventsSection = document.getElementById("events-section");
    if (eventsSection) {
      eventsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    // Then navigate to event details after a short delay
    setTimeout(() => {
      const eventSlug = event.title
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
      console.log(eventSlug);
      navigate(`/event/${event._id}?slug=${eventSlug}`);
    }, 500);
  };

  // Apply filters to events
  const applyFilters = (allEventsData) => {
    let filtered = [...allEventsData];

    // Apply search filter
    if (search.trim()) {
      filtered = filtered.filter(
        (event) =>
          event.title.toLowerCase().includes(search.toLowerCase()) ||
          event.description.toLowerCase().includes(search.toLowerCase()) ||
          event.organizing_club.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType) {
      filtered = filtered.filter(
        (event) => event.registration_type === filterType
      );
    }

    // Apply club filter
    if (filterClub) {
      filtered = filtered.filter(
        (event) => event.organizing_club === filterClub
      );
    }

    // Update available clubs based on current filters (excluding club filter itself)
    let clubsFromCurrentFilter = [...allEventsData];

    // Apply search filter for clubs
    if (search.trim()) {
      clubsFromCurrentFilter = clubsFromCurrentFilter.filter(
        (event) =>
          event.title.toLowerCase().includes(search.toLowerCase()) ||
          event.description.toLowerCase().includes(search.toLowerCase()) ||
          event.organizing_club.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply type filter for clubs
    if (filterType) {
      clubsFromCurrentFilter = clubsFromCurrentFilter.filter(
        (event) => event.registration_type === filterType
      );
    }

    const uniqueClubs = [
      ...new Set(clubsFromCurrentFilter.map((event) => event.organizing_club)),
    ].sort();
    setAvailableClubs(uniqueClubs);

    setEvents(filtered);
  };
  const handleRegistration = (event) => {
    if (!user) {
      navigate("/auth/signin");
      return;
    }
    console.log("Type: ", event.registration_type);

    if (event.registration_type === "solo") {
      handleSoloRegistration(event);
    } else if (event.registration_type === "group") {
      navigateToEventDetail(event);
    } else {
      navigate(`/event-registration?eventId=${event._id}`);
    }
  };

  if (loading && events.length === 0) {
    return (
      <main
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
      </main>
    );
  }


  
  return (
    <main
      className={`min-h-screen transition-all duration-300 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}>
      {/* Hero Section */}
<section className="relative overflow-hidden mb-30">
  <div className="max-w-7xl mx-auto px-4 py-20 lg:py-32">
    <div className="text-center space-y-10">
      {/* ======= Organizer Header (BIG) ======= */}
      <OrganizerHeader
        theme={theme}
        logoSrc={new URL("../assets/images.jpeg", import.meta.url).href}
        name="Mepco Schlenk Engineering College"
      />

      {/* Event Title */}
      <div className="space-y-6">
        <div className="space-y-4">
          <h1
            className={`text-4xl md:text-6xl lg:text-8xl font-extrabold tracking-tight ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            Legacy{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
              '25
            </span>
          </h1>
          <p
            className={`text-2xl md:text-3xl font-medium italic ${
              theme === "dark" ? "text-purple-400" : "text-purple-600"
            }`}>
            "Where Art Meets Heart"
          </p>
        </div>

        <div className="space-y-4 max-w-4xl mx-auto">
          <p
            className={`text-lg md:text-xl leading-relaxed ${
              theme === "dark" ? "text-gray-300" : "text-gray-600"
            }`}>
            Welcome to Legacy'25, the grandest cultural extravaganza of{" "}
            <span className="font-semibold">Mepco Schlenk Engineering College</span>!
            Experience an incredible showcase of talent featuring{" "}
            <span className="font-semibold">35 diverse events</span> across Solo Dance,
            Group Dance, Drama, Music, Art, and more.
          </p>
          <p
            className={`text-base md:text-lg leading-relaxed ${
              theme === "dark" ? "text-gray-400" : "text-gray-500"
            }`}>
            Join us on <span className="font-semibold">September 25 - 26th, 2025</span> for an
            unforgettable celebration of creativity, innovation, and artistic expression.
            From traditional performances to modern competitions, discover events that
            challenge, inspire, and connect talented individuals across disciplines.
          </p>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-2">
        {!user && (
          <button
            onClick={() => navigate("/auth/signup")}
            className={`px-8 py-4 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
              theme === "dark"
                ? "bg-white text-black hover:bg-gray-100 focus:ring-white focus:ring-offset-black"
                : "bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-900 focus:ring-offset-white"
            }`}>
            Get Started
          </button>
        )}
        <button
          onClick={handleEnrollClick}
          className={`px-8 py-4 rounded-xl font-medium border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            theme === "dark"
              ? "border-gray-700 text-gray-300 hover:border-gray-600 hover:bg-gray-900 focus:ring-gray-600 focus:ring-offset-black"
              : "border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-white focus:ring-gray-400 focus:ring-offset-white"
          }`}>
          Enroll Now
        </button>
      </div>
    </div>
  </div>
</section>


      {/* Event Categories Highlight */}
      <section
        className={`py-16 ${theme === "dark" ? "bg-gray-900/50" : "bg-white"}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center space-y-6 mb-12">
            <h2
              className={`text-2xl md:text-3xl font-bold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              {new Date() >= fiestaDate
                ? "Tick Tock — It's Legacy O'Clock!"
                : "Tick Tock, It's Legacy 'O Clock"}
            </h2>
            {new Date() >= fiestaDate ? (
              <p
                className={`text-2xl md:text-3xl font-semibold mt-4 ${
                  theme === "dark" ? "text-yellow-300" : "text-yellow-600"
                }`}>
                Enjoy the day — join the festivities 🎉
              </p>
            ) : (
              <>
                <p
                  className={`text-base md:text-lg max-w-3xl mx-auto ${
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }`}>
                  Ready to Celebrate? The countdown is on...
                </p>
                <CountDownTimer targetDate={fiestaDate} />
              </>
            )}
          </div>
          {/* <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[
              {
                name: "Solo Dance",
                icon: "🕺",
                color: "from-pink-500 to-rose-500",
              },
              {
                name: "Group Dance",
                icon: "💃",
                color: "from-purple-500 to-pink-500",
              },
              {
                name: "Drama",
                icon: "🎭",
                color: "from-blue-500 to-purple-500",
              },
              {
                name: "Solo Singing",
                icon: "🎤",
                color: "from-green-500 to-blue-500",
              },
              {
                name: "Instrumental",
                icon: "🎸",
                color: "from-yellow-500 to-orange-500",
              },
              {
                name: "Art & Craft",
                icon: "🎨",
                color: "from-red-500 to-pink-500",
              },
              {
                name: "Photography",
                icon: "📸",
                color: "from-indigo-500 to-purple-500",
              },
              {
                name: "Rangoli",
                icon: "🌸",
                color: "from-teal-500 to-green-500",
              },
              {
                name: "Best Manager",
                icon: "👔",
                color: "from-gray-600 to-gray-800",
              },
              {
                name: "Fireless Cooking",
                icon: "🍽️",
                color: "from-orange-500 to-red-500",
              },
              { name: "Quiz", icon: "🧠", color: "from-cyan-500 to-blue-500" },
              {
                name: "Many More...",
                icon: "✨",
                color: "from-violet-500 to-purple-500",
              },
            ].map((category, index) => (
              <div
                key={index}
                className={`group relative p-4 md:p-6 rounded-2xl border backdrop-blur-sm transition-all duration-300 hover:scale-105 ${
                  theme === "dark"
                    ? "bg-gray-800/50 border-gray-700/50 hover:bg-gray-800/70"
                    : "bg-white/80 border-gray-200/50 hover:bg-white hover:shadow-lg"
                }`}>
                <div className="text-center space-y-3">
                  <div
                    className={`w-12 h-12 md:w-16 md:h-16 mx-auto rounded-full bg-gradient-to-r ${category.color} flex items-center justify-center text-2xl md:text-3xl shadow-lg`}>
                    {category.icon}
                  </div>
                  <h3
                    className={`text-sm md:text-base font-semibold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    {category.name}
                  </h3>
                </div>
              </div>
            ))}
          </div> */}

          <div className="text-center mt-12">
            <p
              className={`text-sm md:text-base ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              Registration starts from{" "}
              <span className="font-semibold">14th September 2025</span> • Event
              Date: <span className="font-semibold">25 - 26th September 2025</span>
            </p>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section id="events-section" className="max-w-7xl mx-auto px-4 py-16">
        <div className="space-y-8">
          <div className="text-center">
            <h2
              className={`text-3xl md:text-4xl font-bold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              Legacy 2025 Events 🚀
            </h2>
          </div>

          {/* Modern Filter Bar */}
          <div
            className={`rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 ${
              theme === "dark"
                ? "bg-gray-900/80 border-gray-800/50"
                : "bg-white/90 border-gray-200/50"
            }`}>
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search Input */}
              <div className="flex-1">
                <div className="relative">
                  <Search
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    placeholder="Search events..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                  />
                </div>
              </div>

              {/* Filter Dropdowns */}
              <div className="flex flex-col sm:flex-row gap-4 lg:w-auto">
                <div className="relative">
                  <Filter
                    className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className={`pl-10 pr-8 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm min-w-[140px] ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                    }`}>
                    <option value="">All Types</option>
                    {eventTypes.map((type, idx) => (
                      <option key={type || idx} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <select
                  value={filterClub}
                  onChange={(e) => setFilterClub(e.target.value)}
                  className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm min-w-[140px] ${
                    theme === "dark"
                      ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                      : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                  }`}>
                  <option value="">All Clubs</option>
                  {availableClubs.map((club, idx) => (
                    <option key={club || idx} value={club}>
                      {club}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Events Grid */}
          {error ? (
            <div
              className={`text-center py-12 rounded-2xl border ${
                theme === "dark"
                  ? "border-red-900/50 text-red-400"
                  : "border-red-200 text-red-600"
              }`}>
              <p className="text-lg font-medium">{error}</p>
              <button
                onClick={fetchInitialData}
                className={`mt-4 px-6 py-2 rounded-lg transition-colors ${
                  theme === "dark"
                    ? "bg-red-900/20 text-red-300 hover:bg-red-900/30"
                    : "bg-red-50 text-red-600 hover:bg-red-100"
                }`}>
                Try Again
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  onViewDetails={() => navigateToEventDetail(event)}
                  onRegister={() => handleRegistration(event)}
                  isRegistered={isUserRegistered(event)}
                  isRegistering={isRegistering}
                  theme={theme}
                  user={user}
                />
              ))}

              {events.length === 0 && !loading && (
                <div className="col-span-full text-center py-12">
                  <p
                    className={`text-lg ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    No events found. Try adjusting your filters.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* About Mepco Schlenk Engineering College Section */}
      <section
        id="about-section"
        className={`relative py-20 ${
          theme === "dark" ? "bg-gray-900/50" : "bg-gray-50"
        }`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center space-y-6 mb-16">
            <h2
              className={`text-3xl md:text-4xl lg:text-5xl font-bold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              About Our Institution
            </h2>
            <div
              className={`w-24 h-1 mx-auto rounded-full ${
                theme === "dark" ? "bg-purple-400" : "bg-purple-600"
              }`}></div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* College Information */}
            <div className="space-y-6">
              <div className="space-y-4">
                <h3
                  className={`text-2xl md:text-3xl font-bold ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  Mepco Schlenk Engineering College
                  <span
                    className={`block text-lg font-medium mt-2 ${
                      theme === "dark" ? "text-purple-400" : "text-purple-600"
                    }`}>
                    (Autonomous), Sivakasi
                  </span>
                </h3>

                <div className="space-y-4">
                  <p
                    className={`text-lg leading-relaxed ${
                      theme === "dark" ? "text-gray-300" : "text-gray-600"
                    }`}>
                    A premier autonomous engineering institution established in
                    1984, Mepco Schlenk Engineering College has been a beacon of
                    technical excellence for over four decades. Located in
                    Sivakasi, Tamil Nadu, our college stands as a testament to
                    quality education and innovation.
                  </p>

                  <p
                    className={`text-base leading-relaxed ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}>
                    With a vision to produce competent, disciplined, and quality
                    engineers & administrators through service par excellence,
                    we have consistently maintained our commitment to academic
                    excellence and holistic development.
                  </p>
                </div>
              </div>

              {/* Key Highlights */}
              <div className="grid md:grid-cols-2 gap-6">
                <div
                  className={`p-6 rounded-xl border ${
                    theme === "dark"
                      ? "bg-gray-800/50 border-gray-700"
                      : "bg-white border-gray-200"
                  }`}>
                  <h4
                    className={`text-lg font-semibold mb-3 ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    Academic Excellence
                  </h4>
                  <ul
                    className={`space-y-2 text-sm ${
                      theme === "dark" ? "text-gray-300" : "text-gray-600"
                    }`}>
                    <li>• NAAC 'A' Grade Accreditation</li>
                    <li>• NBA Accredited Programs (Tier-I)</li>
                    <li>• NIRF Ranking: 101-150 (Engineering)</li>
                    <li>• Anna University Affiliation</li>
                  </ul>
                </div>

                <div
                  className={`p-6 rounded-xl border ${
                    theme === "dark"
                      ? "bg-gray-800/50 border-gray-700"
                      : "bg-white border-gray-200"
                  }`}>
                  <h4
                    className={`text-lg font-semibold mb-3 ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}>
                    Diverse Programs
                  </h4>
                  <ul
                    className={`space-y-2 text-sm ${
                      theme === "dark" ? "text-gray-300" : "text-gray-600"
                    }`}>
                    <li>• 10 Undergraduate Programs</li>
                    <li>• 5 Postgraduate Programs</li>
                    <li>• MCA & MBA Programs</li>
                    <li>• Research & Development Focus</li>
                  </ul>
                </div>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div
                    className={`text-2xl md:text-3xl font-bold ${
                      theme === "dark" ? "text-purple-400" : "text-purple-600"
                    }`}>
                    40+
                  </div>
                  <div
                    className={`text-sm ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}>
                    Years of Excellence
                  </div>
                </div>
                <div className="text-center">
                  <div
                    className={`text-2xl md:text-3xl font-bold ${
                      theme === "dark" ? "text-purple-400" : "text-purple-600"
                    }`}>
                    300+
                  </div>
                  <div
                    className={`text-sm ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}>
                    Faculty & Staff
                  </div>
                </div>
                <div className="text-center">
                  <div
                    className={`text-2xl md:text-3xl font-bold ${
                      theme === "dark" ? "text-purple-400" : "text-purple-600"
                    }`}>
                    4500+
                  </div>
                  <div
                    className={`text-sm ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}>
                    Students
                  </div>
                </div>
              </div>
            </div>

            {/* Vision and Mission */}
            <div className="space-y-8">
              <div
                className={`p-8 rounded-2xl border ${
                  theme === "dark"
                    ? "bg-gradient-to-br from-purple-900/20 to-pink-900/20 border-purple-800/30"
                    : "bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200"
                }`}>
                <h4
                  className={`text-xl font-bold mb-4 flex items-center ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  <span
                    className={`w-3 h-3 rounded-full mr-3 ${
                      theme === "dark" ? "bg-purple-400" : "bg-purple-600"
                    }`}></span>
                  Our Vision
                </h4>
                <p
                  className={`text-base leading-relaxed italic ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}>
                  "Envisioning a World Lead by our Engineers, holding a Beacon
                  of Hope and Confidence for Generations to come."
                </p>
              </div>

              <div
                className={`p-8 rounded-2xl border ${
                  theme === "dark"
                    ? "bg-gradient-to-br from-pink-900/20 to-purple-900/20 border-pink-800/30"
                    : "bg-gradient-to-br from-pink-50 to-purple-50 border-pink-200"
                }`}>
                <h4
                  className={`text-xl font-bold mb-4 flex items-center ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  <span
                    className={`w-3 h-3 rounded-full mr-3 ${
                      theme === "dark" ? "bg-pink-400" : "bg-pink-600"
                    }`}></span>
                  Our Mission
                </h4>
                <p
                  className={`text-base leading-relaxed italic ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}>
                  "To Produce Competent, Disciplined and Quality Engineers &
                  Administrators Through Service par Excellence."
                </p>
              </div>

              {/* Contact Info */}
              <div
                className={`p-6 rounded-xl border ${
                  theme === "dark"
                    ? "bg-gray-800/50 border-gray-700"
                    : "bg-white border-gray-200"
                }`}>
                <h4
                  className={`text-lg font-semibold mb-3 ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                  Contact Information
                </h4>
                <div
                  className={`space-y-2 text-sm ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}>
                  <p>Mepco Schlenk Engineering College Post</p>
                  <p>Sivakasi, Tamil Nadu, India - 626005</p>
                  <p>Phone: +91-4562-235103, 235109</p>
                  <p>Email: msec@Mepcoeng.ac.in</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Confirmation Modal */}
      {showRegistrationModal && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => {
              setShowRegistrationModal(false);
              setSelectedEvent(null);
              setConfirmEventName("");
              setRegistrationModalError("");
            }}></div>

          <div
            className={`relative w-full max-w-md rounded-2xl border backdrop-blur-sm p-6 ${
              theme === "dark"
                ? "bg-gray-900/95 border-gray-800/50"
                : "bg-white/95 border-gray-200/50"
            }`}>
            <div className="text-center">
              <div
                className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                  theme === "dark" ? "bg-blue-900/20" : "bg-blue-50"
                }`}>
                <CheckCircle
                  className={`w-8 h-8 ${
                    theme === "dark" ? "text-blue-400" : "text-blue-500"
                  }`}
                />
              </div>

              <h3
                className={`text-xl font-semibold mb-2 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Confirm Registration
              </h3>

              <p
                className={`mb-6 ${
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }`}>
                To confirm your registration, please type the exact event name
                below:
              </p>

              <div className="text-left mb-4">
                <label
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Event Name:{" "}
                  <span className="font-semibold">{selectedEvent.title}</span>
                </label>
                <input
                  type="text"
                  value={confirmEventName}
                  onChange={(e) => {
                    setConfirmEventName(e.target.value);
                    setRegistrationModalError("");
                  }}
                  placeholder="Type the event name here..."
                  className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-blue-400"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
                {registrationModalError && (
                  <p className="mt-2 text-sm text-red-500">
                    {registrationModalError}
                  </p>
                )}
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowRegistrationModal(false);
                    setSelectedEvent(null);
                    setConfirmEventName("");
                    setRegistrationModalError("");
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                    theme === "dark"
                      ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}>
                  Cancel
                </button>
                <button
                  onClick={confirmRegistration}
                  disabled={!confirmEventName.trim() || isRegistering}
                  className={`flex-1 py-3 px-4 rounded-xl font-medium transition-colors ${
                    !confirmEventName.trim() || isRegistering
                      ? theme === "dark"
                        ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : theme === "dark"
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}>
                  {isRegistering ? "Registering..." : "Confirm Registration"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

// Modern Event Card Component
function EventCard({
  event,
  onViewDetails,
  onRegister,
  isRegistered,
  isRegistering,
  theme,
  user,
}) {
  return (
    <div
      className={`group rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] cursor-pointer ${
        theme === "dark"
          ? "bg-gray-900/80 border-gray-800/50 hover:bg-gray-900/90 hover:border-gray-700"
          : "bg-white/90 border-gray-200/50 hover:bg-white hover:border-gray-300 hover:shadow-lg"
      }`}
      onClick={onViewDetails}>
      <div className="space-y-4 flex-col items-stretch justify-center  h-full ">
        {/* Event Header */}
        <div className="space-y-2 ">
          <div className="flex items-start justify-between">
            <h3
              className={`text-lg font-semibold leading-tight line-clamp-2 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              {event.title}
            </h3>
            <Award
              className={`w-5 h-5 flex-shrink-0 ml-2 ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
              strokeWidth={1.5}
            />
          </div>
          <p
            className={`text-sm line-clamp-2 ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
            {event.description}
          </p>
        </div>

        {/* Event Metadata */}
        <div className="space-y-3 ">
          <div className="flex items-center gap-2">
            <Users
              className={`w-4 h-4 ${
                theme === "dark" ? "text-gray-500" : "text-gray-400"
              }`}
              strokeWidth={1.5}
            />
            <span
              className={`text-xs uppercase tracking-wider font-medium ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              {event.registration_type} • {event.organizing_club}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar
              className={`w-4 h-4 ${
                theme === "dark" ? "text-gray-500" : "text-gray-400"
              }`}
              strokeWidth={1.5}
            />
            <span
              className={`text-xs ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              {new Date(event.event_date).toLocaleDateString("en-IN")}
            </span>
          </div>

          {event.venue && (
            <div className="flex items-center gap-2">
              <MapPin
                className={`w-4 h-4 ${
                  theme === "dark" ? "text-gray-500" : "text-gray-400"
                }`}
                strokeWidth={1.5}
              />
              <span
                className={`text-xs ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                {event.venue}
              </span>
            </div>
          )}
        </div>

        {/* Registration Status & Button */}
        <div className="pt-2 h-full flex-col">
          {/* Registration limit info */}
          {
            <div className="mb-2">
              <div className="flex justify-between text-xs">
                <span
                  className={
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }>
                  Registered
                </span>
                <span
                  className={
                    theme === "dark" ? "text-gray-100" : "text-gray-600"
                  }>
                  {event.actualSeatsTaken || 0}{" "}
                  {event.maxApplications && ` / ${event.maxApplications}`}
                </span>
              </div>
              <div
                className={`w-full h-1.5 rounded-full mt-1 ${
                  theme === "dark" ? "bg-gray-800" : "bg-gray-200"
                }`}>
                {event.maxApplications && (
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      (event.actualSeatsTaken || 0) >= event.maxApplications
                        ? "bg-red-500"
                        : (event.actualSeatsTaken || 0) /
                            event.maxApplications >
                          0.8
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                    style={{
                      width: `${
                        event.maxApplications
                          ? Math.min(
                              ((event.actualSeatsTaken || 0) /
                                event.maxApplications) *
                                100,
                              100
                            )
                          : 0
                      }%`,
                    }}
                  />
                )}
              </div>
            </div>
          }

          {isRegistered ? (
            <div
              className={`w-full py-2 px-4 rounded-lg text-center text-sm font-medium ${
                theme === "dark"
                  ? "bg-green-900/20 text-green-400 border border-green-900/30"
                  : "bg-green-50 text-green-700 border border-green-200"
              }`}>
              ✓ Registered
            </div>
          ) : user?.role === "admin" ? (
            <div
              className={`w-full py-2 px-4 rounded-lg text-center text-sm font-medium ${
                theme === "dark"
                  ? "bg-blue-900/20 text-blue-400 border border-blue-900/30"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}>
              Admin Account
            </div>
          ) : event.maxApplications &&
            (event.actualSeatsTaken || 0) >= event.maxApplications ? (
            <div
              className={`w-full py-2 px-4 rounded-lg text-center text-sm font-medium ${
                theme === "dark"
                  ? "bg-red-900/20 text-red-400 border border-red-900/30"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}>
              Registration Full
            </div>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRegister();
              }}
              disabled={isRegistering}
              className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100 focus:ring-white focus:ring-offset-gray-900 disabled:bg-gray-700 disabled:text-gray-400"
                  : "bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-900 focus:ring-offset-white disabled:bg-gray-400 disabled:text-gray-200"
              }`}>
              {isRegistering ? "Registering..." : "Register"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { Search } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

const FiltersSection = ({
  searchTerm,
  setSearchTerm,
  selectedEvent,
  setSelectedEvent,
  selectedGender,
  setSelectedGender,
  selectedLevel,
  setSelectedLevel,
  selectedCoordinator,
  setSelectedCoordinator,
  events,
  coordinators,
  currentUserId,
  userRole,
}) => {
  const { theme } = useTheme();

  return (
    <div
      className={`rounded-xl p-6 mb-8 ${
        theme === "dark"
          ? "bg-gray-900/50 border-gray-800"
          : "bg-white border-gray-200"
      } border`}>
      <div
        className={`grid gap-4 ${
          userRole === "admin"
            ? "grid-cols-1 md:grid-cols-5"
            : "grid-cols-1 md:grid-cols-4"
        }`}>
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search participants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-10 pr-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
              theme === "dark"
                ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600"
                : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20"
            }`}
          />
        </div>

        {/* Event Filter */}
        <select
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
          className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
            theme === "dark"
              ? "bg-gray-800/50 text-white focus:ring-gray-600"
              : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
          }`}>
          <option value="">All Events</option>
          {events.map((event) => (
            <option key={event._id} value={event.eventname}>
              {event.eventname}
            </option>
          ))}
        </select>

        {/* Gender Filter */}
        <select
          value={selectedGender}
          onChange={(e) => setSelectedGender(e.target.value)}
          className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
            theme === "dark"
              ? "bg-gray-800/50 text-white focus:ring-gray-600"
              : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
          }`}>
          <option value="">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        {/* Level Filter */}
        <select
          value={selectedLevel}
          onChange={(e) => setSelectedLevel(e.target.value)}
          className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
            theme === "dark"
              ? "bg-gray-800/50 text-white focus:ring-gray-600"
              : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
          }`}>
          <option value="">All Levels</option>
          <option value="UG">UG</option>
          <option value="PG">PG</option>
          <option value="PhD">PhD</option>
        </select>

        {/* Coordinator Filter - Only show for admins */}
        {userRole === "admin" && (
          <select
            value={selectedCoordinator}
            onChange={(e) => setSelectedCoordinator(e.target.value)}
            className={`px-4 py-3 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
              theme === "dark"
                ? "bg-gray-800/50 text-white focus:ring-gray-600"
                : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
            }`}>
            <option value="">All Coordinators</option>
            <option value={currentUserId}>My Registrations</option>
            {coordinators
              .filter((coord) => coord._id !== currentUserId)
              .map((coordinator) => (
                <option key={coordinator._id} value={coordinator._id}>
                  {coordinator.name} ({coordinator.club})
                </option>
              ))}
          </select>
        )}
      </div>
    </div>
  );
};

export default FiltersSection;

import React, { useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  Award,
  Trophy,
  Target,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

// EventCard: clean component that displays event summary and grouped registrations for team events.
export default function EventCard({
  event = {},
  eventStats = {},
  onViewRegistrations = () => {},
  showRegistrations = false,
  onToggleRegistrations = () => {},
  registrationOpen = true,
}) {
  const { theme } = useTheme();
  const [registrationSearch, setRegistrationSearch] = useState("");

  const registrations = Array.isArray(event.registrations)
    ? event.registrations
    : [];

  const filteredRegistrations = useMemo(() => {
    const q = (registrationSearch || "").trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter((r) => {
      // If already grouped (team object with members), search inside members
      if (r.members && Array.isArray(r.members)) {
        return r.members.some((m) => {
          const name = (
            m.userName ||
            m.name ||
            (m.user && m.user.name) ||
            ""
          ).toLowerCase();
          const email = (
            m.userEmail ||
            m.email ||
            (m.user && m.user.email) ||
            ""
          ).toLowerCase();
          const dept = (
            m.userDept ||
            m.dept ||
            (m.user && m.user.dept) ||
            ""
          ).toLowerCase();
          const roll = (m.rollNo || m.roll || "").toString().toLowerCase();
          return (
            name.includes(q) ||
            email.includes(q) ||
            dept.includes(q) ||
            roll.includes(q)
          );
        });
      }
      const name = (
        r.userName ||
        r.name ||
        (r.user && r.user.name) ||
        ""
      ).toLowerCase();
      const email = (
        r.userEmail ||
        r.email ||
        (r.user && r.user.email) ||
        ""
      ).toLowerCase();
      const dept = (
        r.userDept ||
        r.dept ||
        (r.user && r.user.dept) ||
        ""
      ).toLowerCase();
      const roll = (r.rollNo || r.roll || "").toString().toLowerCase();
      return (
        name.includes(q) ||
        email.includes(q) ||
        dept.includes(q) ||
        roll.includes(q)
      );
    });
  }, [registrations, registrationSearch]);

  const groupedForDisplay = useMemo(() => {
    if (!eventStats.isGroupEvent) return filteredRegistrations;
    // If entries already have members array, assume pre-grouped from backend
    const alreadyGrouped = filteredRegistrations.every(
      (r) => r.members && Array.isArray(r.members)
    );
    if (alreadyGrouped) return filteredRegistrations;

    const map = new Map();
    filteredRegistrations.forEach((r) => {
      const key =
        r.teamId ||
        r.team_id ||
        r.groupId ||
        r.group_id ||
        r._id ||
        (r.user && r.user._id) ||
        Symbol();
      const teamName =
        r.teamName ||
        r.groupName ||
        r.team ||
        r.team_name ||
        (r.userName ? `${r.userName}'s Team` : "Team");
      if (!map.has(key))
        map.set(key, { teamId: r.teamId || null, teamName, members: [] });
      const entry = map.get(key);
      entry.members.push({
        userName: r.userName || r.name || (r.user && r.user.name) || "",
        userEmail: r.userEmail || r.email || (r.user && r.user.email) || "",
        userDept: r.userDept || r.dept || (r.user && r.user.dept) || "",
        rollNo: r.rollNo || r.roll || "",
      });
    });
    return Array.from(map.values());
  }, [filteredRegistrations, eventStats.isGroupEvent]);

  const rootId = event._id || event.event_id || event.id || "";

  // Determine fee label for UI
  const fee = parseFloat(event.registrationAmount || 0);
  const feeLabel = !fee || fee === 0 ? "Free" : `₹${fee}`;

  return (
    <div
      className={`group rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] cursor-pointer ${
        theme === "dark"
          ? "bg-gray-900/80 border-gray-800/50 hover:bg-gray-900/90 hover:border-gray-700"
          : "bg-white/90 border-gray-200/50 hover:bg-white hover:border-gray-300 hover:shadow-lg"
      }`}>
        <div className="space-y-4 flex-col items-stretch justify-center h-full">
        {/* Event Header */}
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <h3
              className={`text-lg font-semibold leading-tight line-clamp-2 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              {event.title || event.name}
            </h3>
            <div className="flex items-center gap-2">
              {/* Fee badge */}
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  fee === 0
                    ? theme === "dark"
                      ? "bg-green-800/50 text-green-300"
                      : "bg-green-100 text-green-700"
                    : theme === "dark"
                    ? "bg-blue-800/50 text-blue-300"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {feeLabel}
              </span>
              <Award
                className={`w-5 h-5 flex-shrink-0 ${
                  theme === "dark" ? "text-gray-400" : "text-gray-500"
                }`}
                strokeWidth={1.5}
              />
            </div>
          </div>
          {event.description && (
            <p
              className={`text-sm line-clamp-2 ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              {event.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h5
              className={`text-xl font-semibold ${
                theme === "dark" ? "text-gray-100" : "text-gray-900"
              }`}>
              {event.name || event.title}
            </h5>
            <p
              className={`text-sm ${
                theme === "dark" ? "text-gray-300" : "text-gray-500"
              }`}>
              {event.clubName || event.club || ""} •{" "}
              {eventStats.isGroupEvent ? "Team Event" : "Individual Event"}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={event.onRegister}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold shadow transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 ${
                theme === "dark"
                  ? "bg-green-700 text-white hover:bg-green-800"
                  : "bg-green-500 text-white hover:bg-green-600"
              }`}
            >
              Register
            </button>
            <button
              onClick={() => onViewRegistrations(rootId)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold shadow transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                theme === "dark"
                  ? "bg-blue-700 text-white hover:bg-blue-800"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}>
              <ExternalLink className="w-4 h-4" />
              View Registrations
            </button>
            {registrations && registrations.length > 0 && (
              <button
                onClick={() => onToggleRegistrations(rootId)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold shadow transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  theme === "dark"
                    ? "bg-gray-700 text-white hover:bg-gray-600"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                }`}>
                {showRegistrations ? (
                  <>
                    <ChevronUp className="w-4 h-4" /> Hide
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" /> Show
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div
            className={`p-3 rounded-lg border text-center ${
              theme === "dark"
                ? "bg-blue-950/50 border-blue-800 ring-1 ring-blue-800/50"
                : "bg-blue-50 border-blue-100"
            }`}>
            <div className="flex items-center justify-center mb-1">
              <Users
                className={`w-4 h-4 mr-1 ${
                  theme === "dark" ? "text-blue-300" : "text-blue-600"
                }`}
              />
            </div>
            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {eventStats.totalParticipants || 0}
            </p>
            <p className="text-xs text-blue-700 dark:text-blue-300">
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
                    theme === "dark" ? "text-purple-300" : "text-purple-600"
                  }`}
                />
              </div>
              <p className="text-lg font-bold text-purple-600 dark:text-purple-400">
                {eventStats.totalTeams || eventStats.totalGroups || 0}
              </p>
              <p className="text-xs text-purple-700 dark:text-purple-300">
                Teams
              </p>
            </div>
          )}

          <div
            className={`p-3 rounded-lg border text-center ${
              theme === "dark"
                ? "bg-green-950/50 border-green-800 ring-1 ring-green-800/50"
                : "bg-green-50 border-green-100"
            }`}>
            <div className="flex items-center justify-center mb-1">
              <Target
                className={`w-4 h-4 mr-1 ${
                  theme === "dark" ? "text-green-300" : "text-green-600"
                }`}
              />
            </div>
            <p className="text-lg font-bold text-green-600 dark:text-green-400">
              {eventStats.occupancyRate || 0}%
            </p>
            <p className="text-xs text-green-700 dark:text-green-300">Filled</p>
          </div>
        </div>

        {/* Registrations list (expandable) */}
        {showRegistrations && (
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-3">
              <Search
                className={`w-4 h-4 ${
                  theme === "dark" ? "text-gray-300" : "text-gray-500"
                }`}
              />
              <input
                value={registrationSearch}
                onChange={(e) => setRegistrationSearch(e.target.value)}
                placeholder="Search registrations..."
                className={`input input-sm w-full ${
                  theme === "dark"
                    ? "input-bordered bg-gray-800 text-white border-gray-700"
                    : "input-bordered bg-white"
                }`}
              />
            </div>

            <div className="space-y-3">
              {eventStats.isGroupEvent ? (
                groupedForDisplay.length === 0 ? (
                  <p className="text-sm text-gray-500">No teams found.</p>
                ) : (
                  groupedForDisplay.map((team, idx) => (
                    <div
                      key={`team-${team.teamId || idx}`}
                      className="p-3 border rounded-md">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-semibold">
                          {team.teamName || `Team ${idx + 1}`}
                        </div>
                        <div className="text-sm text-gray-500">
                          {team.members.length} members
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        {team.members.map((m, mi) => (
                          <div key={`m-${mi}`} className="text-sm">
                            <div className="font-medium">
                              {m.userName || "Unknown"}
                            </div>
                            <div className="text-xs text-gray-500">
                              {m.userDept || ""} • {m.userEmail || ""}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )
              ) : filteredRegistrations.length === 0 ? (
                <p className="text-sm text-gray-500">No registrations found.</p>
              ) : (
                filteredRegistrations.map((r, i) => (
                  <div
                    key={r._id || r.id || i}
                    className="p-3 border rounded-md">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">
                          {r.userName ||
                            r.name ||
                            (r.user && r.user.name) ||
                            "Unknown"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {r.userDept ||
                            r.dept ||
                            (r.user && r.user.dept) ||
                            ""}
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {r.userEmail ||
                          r.email ||
                          (r.user && r.user.email) ||
                          ""}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

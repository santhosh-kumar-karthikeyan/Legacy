import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../contexts/ThemeContext";
import { useToast } from "../hooks/useToast";
import { adminAPI } from "../services/adminAPI";

export default function EventRegistrations() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  const { error } = useToast();
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [attendanceMode, setAttendanceMode] = useState(false);
  const [attendance, setAttendance] = useState({}); // { [userId]: true/false }
  const [isEventDate, setIsEventDate] = useState(false);

  useEffect(() => {
    if (!user || !user.isAdmin) {
      navigate("/");
      return;
    }
    fetchEventAndRegistrations();
    checkIfEventDate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, user, navigate]);

  const fetchEventAndRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch event details (public endpoint)
      const eventRes = await adminAPI.getEventDetails(eventId);
      setEvent(eventRes.data.event || eventRes.data);

      // Fetch aggregated event with registrations (new endpoint)
      const regRes = await adminAPI.getEventWithRegistrations(eventId);
      const fetchedEvent = regRes.data.event || regRes.data;
      // Normalize registrations for group vs solo events
      if (fetchedEvent.event_type === "group") {
        const regs = fetchedEvent.registrations || [];
        const teamsFromBackend =
          Array.isArray(fetchedEvent.teams) && fetchedEvent.teams.length
            ? fetchedEvent.teams
            : null;

        const grouped = [];
        const initialAttendance = {};

        if (teamsFromBackend) {
          for (const t of teamsFromBackend) {
            const tid = t._id ? t._id.toString() : t._id;
            // prefer registration records for members (they contain rollNum and teamName);
            // build members by looking up registrations for this team id first
            const regsForTeam = regs.filter((r) => {
              const rawId =
                r.teamId ||
                (r.team && r.team._id) ||
                r.groupId ||
                (r.group && r.group._id) ||
                null;
              const rid =
                rawId && rawId._id
                  ? rawId._id.toString()
                  : rawId && rawId.toString
                  ? rawId.toString()
                  : rawId;
              return rid === tid;
            });
            const members = regsForTeam.length
              ? regsForTeam.map((r) => {
                  const uid = r.userId || (r.user && r.user._id) || r._id;
                  const mid =
                    uid && (uid._id ? uid._id.toString() : uid.toString());
                  const isPresent = !!r.isPresent;
                  return {
                    _id: mid,
                    name: r.userName || r.user?.name || r.name || "Unknown",
                    email: r.userEmail || r.user?.email || r.email || "",
                    dept: r.userDept || r.user?.dept || r.dept || "-",
                    year: r.userYear || r.user?.year || r.year || "-",
                    isPresent,
                    rollNum:
                      r.rollNum ||
                      r.roll ||
                      r.rollNo ||
                      r.rollNumber ||
                      r.user?.rollNum ||
                      r.user?.roll ||
                      undefined,
                    winnerRank: r.winnerRank || undefined,
                    isWinner: r.isWinner,
                  };
                })
              : (t.members || []).map((m) => {
                  const mid =
                    m._id || m._id || (m.userId && m.userId._id) || null;
                  // find registration for this member to get isPresent if exists
                  const reg = regs.find((r) => {
                    const uid = r.userId || (r.user && r.user._id) || r._id;
                    return (
                      uid &&
                      mid &&
                      (uid.toString ? uid.toString() : uid) ===
                        (mid.toString ? mid.toString() : mid)
                    );
                  });
                  const isPresent = !!(reg && reg.isPresent);
                  if (mid) initialAttendance[mid] = isPresent;
                  return {
                    _id: mid,
                    name: m.name || (m.userId && m.userId.name) || "Unknown",
                    email: m.email || (m.userId && m.userId.email) || "",
                    dept: m.dept || (m.userId && m.userId.dept) || "-",
                    year: m.year || (m.userId && m.userId.year) || "-",
                    isPresent,
                  };
                });
            // resolve teamName: prefer any teamName present in registrations for this team
            const regTeamName = regsForTeam.length
              ? regsForTeam[0].teamName || regsForTeam[0].teamName
              : null;
            grouped.push({
              teamId: tid,
              teamName: regTeamName || t.teamName || t.name || "Team",
              members,
            });
          }
        } else {
          // build from registrations when backend teams not present
          const map = new Map();
          for (const r of regs) {
            const rawId =
              r.teamId ||
              (r.team && r.team._id) ||
              r.groupId ||
              (r.group && r.group._id) ||
              null;
            const tid = rawId
              ? rawId._id
                ? rawId._id.toString()
                : rawId.toString()
              : `solo-${r._id || r._id}`;
            if (!map.has(tid))
              map.set(tid, {
                teamId: tid,
                teamName: r.teamName || r.team?.name || `Team`,
                members: [],
              });
            const uid = r.userId || (r.user && r.user._id) || r._id;
            const mid = uid && (uid._id ? uid._id.toString() : uid.toString());
            const member = {
              _id: mid,
              name: r.userName || r.user?.name || r.name || "Unknown",
              email: r.userEmail || r.user?.email || r.email || "",
              dept: r.userDept || r.user?.dept || r.dept || "-",
              year: r.userYear || r.user?.year || r.year || "-",
              isPresent: !!r.isPresent,
            };
            if (mid) initialAttendance[mid] = !!r.isPresent;
            map.get(tid).members.push(member);
          }
          grouped.push(...Array.from(map.values()));
        }

        setRegistrations(grouped);
        setAttendance(initialAttendance);
      } else {
        setRegistrations(fetchedEvent.registrations || []);

        // Initialize attendance state from the registrations data
        const initialAttendance = {};
        (fetchedEvent.registrations || []).forEach((reg) => {
          // registration may have userId or user._id depending on shape
          const uid = reg.userId || (reg.user && reg.user._id) || reg._id;
          const uidStr = uid && (uid._id ? uid._id.toString() : uid.toString());
          initialAttendance[uidStr || uid] = reg.isPresent || false;
        });
        setAttendance(initialAttendance);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      error("Failed to fetch event and registrations");
    } finally {
      setLoading(false);
    }
  }, [eventId, error]);

  const checkIfEventDate = useCallback(async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/v1/events/${eventId}`
      );
      const eventDate = new Date(res.data.event.date);
      const currentDate = new Date();
      setIsEventDate(eventDate.toDateString() === currentDate.toDateString());
    } catch (err) {
      console.error("Error checking event date:", err);
    }
  }, [eventId]);

  const handleAttendanceToggle = useCallback(
    async (userId) => {
      const currentStatus = attendance[userId] || false;
      const newStatus = !currentStatus;

      try {
        await axios.put(
          `${
            import.meta.env.VITE_API_BASE_URL
          }/api/v1/admin/events/${eventId}/registrations/${userId}/attendance`,
          { attended: newStatus },
          { withCredentials: true }
        );

        // Update local state
        setAttendance((prev) => ({
          ...prev,
          [userId]: newStatus,
        }));

        // Update the registrations list
        setRegistrations((prev) =>
          prev.map((reg) =>
            reg._id === userId ? { ...reg, attended: newStatus } : reg
          )
        );

        error("Attendance updated successfully!");
      } catch (err) {
        console.error("Error updating attendance:", err);
        error("Failed to update attendance");
      }
    },
    [eventId, attendance, error]
  );

  const confirmAttendance = async () => {
    try {
      // adminAPI.updateAttendance expects { eventId, attendance }
      await adminAPI.updateAttendance({ eventId, attendance });
      error("Attendance updated successfully!");
      setAttendanceMode(false);
    } catch (err) {
      console.error("Error updating attendance:", err);
      error("Failed to update attendance");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div
          className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
            theme === "dark" ? "border-blue-400" : "border-blue-600"
          }`}></div>
      </div>
    );
  }

  if (!event) {
    return (
      <p
        className={`text-center ${
          theme === "dark" ? "text-gray-400" : "text-gray-600"
        }`}>
        Event not found or access denied.
      </p>
    );
  }

  return (
    <div
      className={`min-h-screen py-8 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1
            className={`text-3xl font-bold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            Registrations for {event.name}
          </h1>
          <p
            className={`mt-2 ${
              theme === "dark" ? "text-gray-300" : "text-gray-600"
            }`}>
            Manage registrations and attendance
          </p>
        </div>

        <div className="flex flex-col items-end mb-4">
          <button
            className={`px-4 py-2 rounded-lg font-semibold shadow transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              theme === "dark"
                ? "bg-blue-700 text-white hover:bg-blue-800"
                : "bg-blue-500 text-white hover:bg-blue-600"
            } ${!isEventDate ? "opacity-50 cursor-not-allowed" : ""}`}
            onClick={() => isEventDate && setAttendanceMode((prev) => !prev)}
            disabled={!isEventDate}>
            {attendanceMode ? "Hide Attendance" : "Mark Attendance"}
          </button>
          {!isEventDate && (
            <span
              className={`mt-2 text-xs ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              Attendance can be marked only on the event date.
            </span>
          )}
          {attendanceMode && (
            <button
              className={`mt-4 px-4 py-2 rounded-lg font-semibold shadow transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 ${
                theme === "dark"
                  ? "bg-green-700 text-white hover:bg-green-800"
                  : "bg-green-500 text-white hover:bg-green-600"
              }`}
              onClick={confirmAttendance}>
              Confirm Attendance
            </button>
          )}
        </div>

        <div
          className={`rounded-lg shadow-sm border ${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}>
          <div className="overflow-x-auto">
            {event.event_type === "group" ? (
              <div className="space-y-4">
                {registrations.map((team) => (
                  <div
                    key={team.teamId}
                    className={`p-3 rounded-lg ${
                      theme === "dark"
                        ? "bg-gray-800 border border-gray-700"
                        : "bg-white border border-gray-100"
                    }`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium">{team.teamName}</div>
                      <div className="text-sm text-gray-400">
                        {team.members.length} members
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table
                        className={`min-w-full divide-y ${
                          theme === "dark"
                            ? "divide-gray-700"
                            : "divide-gray-200"
                        }`}>
                        <thead
                          className={
                            theme === "dark" ? "bg-gray-700" : "bg-gray-50"
                          }>
                          <tr>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Name
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Email
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Dept
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Year
                            </th>
                            {attendanceMode && (
                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                Attendance
                              </th>
                            )}
                          </tr>
                        </thead>
                        <tbody
                          className={`${
                            theme === "dark" ? "bg-gray-800" : "bg-white"
                          }`}>
                          {team.members.map((m, idx) => (
                            <tr
                              key={m._id || idx}
                              className={
                                idx % 2 === 0
                                  ? theme === "dark"
                                    ? "bg-gray-800"
                                    : "bg-white"
                                  : theme === "dark"
                                  ? "bg-gray-900"
                                  : "bg-gray-50"
                              }>
                              <td
                                className={`px-3 py-2 whitespace-nowrap text-sm ${
                                  theme === "dark"
                                    ? "text-white"
                                    : "text-gray-900"
                                }`}>
                                {m.name}
                              </td>
                              <td
                                className={`px-3 py-2 whitespace-nowrap text-sm ${
                                  theme === "dark"
                                    ? "text-gray-300"
                                    : "text-gray-600"
                                }`}>
                                {m.email}
                              </td>
                              <td
                                className={`px-3 py-2 whitespace-nowrap text-sm ${
                                  theme === "dark"
                                    ? "text-gray-300"
                                    : "text-gray-600"
                                }`}>
                                {m.dept || "-"}
                              </td>
                              <td
                                className={`px-3 py-2 whitespace-nowrap text-sm ${
                                  theme === "dark"
                                    ? "text-gray-300"
                                    : "text-gray-600"
                                }`}>
                                {m.year || "-"}
                              </td>
                              {attendanceMode && (
                                <td className="px-3 py-2 whitespace-nowrap text-sm">
                                  <button
                                    className={`px-3 py-1 rounded-full font-semibold focus:outline-none transition-colors duration-200 ${
                                      attendance[m._id]
                                        ? theme === "dark"
                                          ? "bg-green-700 text-white"
                                          : "bg-green-500 text-white"
                                        : theme === "dark"
                                        ? "bg-red-700 text-white"
                                        : "bg-red-500 text-white"
                                    }`}
                                    onClick={() =>
                                      handleAttendanceToggle(m._id)
                                    }>
                                    {attendance[m._id] ? "Present" : "Absent"}
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <table
                className={`min-w-full divide-y ${
                  theme === "dark" ? "divide-gray-700" : "divide-gray-200"
                }`}>
                <thead
                  className={theme === "dark" ? "bg-gray-700" : "bg-gray-50"}>
                  <tr>
                    <th
                      className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                        theme === "dark" ? "text-gray-300" : "text-gray-500"
                      }`}>
                      Name
                    </th>
                    <th
                      className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                        theme === "dark" ? "text-gray-300" : "text-gray-500"
                      }`}>
                      Email
                    </th>
                    <th
                      className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                        theme === "dark" ? "text-gray-300" : "text-gray-500"
                      }`}>
                      Department
                    </th>
                    <th
                      className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                        theme === "dark" ? "text-gray-300" : "text-gray-500"
                      }`}>
                      Year
                    </th>
                    <th
                      className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                        theme === "dark" ? "text-gray-300" : "text-gray-500"
                      }`}>
                      Roll Number
                    </th>
                    {attendanceMode && (
                      <th
                        className={`px-3 py-2 text-left text-xs font-medium uppercase ${
                          theme === "dark" ? "text-gray-300" : "text-gray-500"
                        }`}>
                        Attendance
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody
                  className={`divide-y ${
                    theme === "dark"
                      ? "bg-gray-800 divide-gray-700"
                      : "bg-white divide-gray-200"
                  }`}>
                  {registrations.map((reg) => (
                    <tr key={reg._id}>
                      <td
                        className={`px-3 py-2 whitespace-nowrap text-sm font-medium ${
                          theme === "dark" ? "text-white" : "text-gray-900"
                        }`}>
                        {reg.name}
                      </td>
                      <td
                        className={`px-3 py-2 whitespace-nowrap text-sm ${
                          theme === "dark" ? "text-gray-300" : "text-gray-600"
                        }`}>
                        {reg.email}
                      </td>
                      <td
                        className={`px-3 py-2 whitespace-nowrap text-sm ${
                          theme === "dark" ? "text-gray-300" : "text-gray-600"
                        }`}>
                        {reg.dept}
                      </td>
                      <td
                        className={`px-3 py-2 whitespace-nowrap text-sm ${
                          theme === "dark" ? "text-gray-300" : "text-gray-600"
                        }`}>
                        {reg.year}
                      </td>
                      <td
                        className={`px-3 py-2 whitespace-nowrap text-sm ${
                          theme === "dark" ? "text-gray-300" : "text-gray-600"
                        }`}>
                        {reg.rollNo}
                      </td>
                      {attendanceMode && (
                        <td className="px-3 py-2 whitespace-nowrap text-sm">
                          <button
                            className={`px-3 py-1 rounded-full font-semibold focus:outline-none transition-colors duration-200 ${
                              attendance[reg._id]
                                ? theme === "dark"
                                  ? "bg-green-700 text-white hover:bg-green-800"
                                  : "bg-green-500 text-white hover:bg-green-600"
                                : theme === "dark"
                                ? "bg-red-700 text-white hover:bg-red-800"
                                : "bg-red-500 text-white hover:bg-red-600"
                            }`}
                            onClick={() => handleAttendanceToggle(reg._id)}>
                            {attendance[reg._id] ? "Present" : "Absent"}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

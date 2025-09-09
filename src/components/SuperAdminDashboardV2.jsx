import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../contexts/ThemeContext";
import { useToast } from "../hooks/useToast";
import { adminAPI } from "../services/adminAPI";
import { Users, TrendingUp, Users2 } from "lucide-react";
import StatCard from "./ui/StatCard";
import DeptBarChart from "./ui/DeptBarChart";
export default function SuperAdminDashboardV2() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { error } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [clubFilter, setClubFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    if (!user || !user.isSuperAdmin) {
      navigate("/");
      return;
    }

    const load = async () => {
      try {
        setLoading(true);
        const statsResp = await adminAPI.getDashboardStats();
        if (statsResp && statsResp.stats)
          setStats((prev) => ({
            ...(statsResp.stats || {}),
            deptStats: prev?.deptStats ?? statsResp.stats?.deptStats,
          }));
        // try to fetch department breakdown if available
        try {
          const deptResp = await adminAPI.getDeptStats();
          // axios response shape: { data: { success: true, data: [...] } }
          const deptData = deptResp?.data?.data ?? deptResp?.data ?? null;
          if (deptData) {
            setStats((s) => ({ ...(s || {}), deptStats: deptData }));
          }
        } catch {
          // ignore department fetch errors
        }

        const eventsResp = await adminAPI.getEventsWithRegistrations();
        if (eventsResp) {
          // Normalize possible shapes returned by the backend
          const payload =
            eventsResp.clubs ||
            eventsResp.events ||
            eventsResp.data?.clubs ||
            eventsResp.data?.events ||
            eventsResp.data ||
            eventsResp;

          let eventList = [];

          if (Array.isArray(payload)) {
            // Could be an array of clubs or an array of events
            if (payload.length > 0 && payload[0].events) {
              // Array of clubs
              eventList = payload.flatMap((c) => c.events || []);
            } else {
              // Assume array of events
              eventList = payload;
            }
          } else if (payload && typeof payload === "object") {
            // payload may be { clubs: [...] } or { events: [...] }
            if (Array.isArray(payload.clubs)) {
              eventList = payload.clubs.flatMap((c) => c.events || []);
            } else if (Array.isArray(payload.events)) {
              eventList = payload.events;
            }
          }

          // Prefer event-level participantCount and genderStats if present
          const normalized = eventList.map((ev) => ({
            ...ev,
            participantCount: ev.participantCount ?? ev.registrationCount ?? 0,
            genderStats: ev.genderStats ?? { male: 0, female: 0, unknown: 0 },
          }));
          setEvents(normalized);
        }
      } catch (err) {
        console.error("Error loading superadmin dashboard:", err);
        if (error) error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    load();

    // Refresh dashboard stats periodically for near-real-time numbers
    const interval = setInterval(() => {
      adminAPI
        .getDashboardStats()
        .then((r) => {
          if (r && r.stats)
            setStats((prev) => ({
              ...(r.stats || {}),
              deptStats: prev?.deptStats ?? r.stats?.deptStats,
            }));
        })
        .catch(() => {});
      adminAPI
        .getDeptStats()
        .then((r) => {
          const deptData = r?.data?.data ?? r?.data ?? null;
          if (deptData)
            setStats((s) => ({ ...(s || {}), deptStats: deptData }));
        })
        .catch(() => {});
    }, 30000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Ensure department stats are fetched as early as possible so the chart
  // renders data on first load. This runs independently of the main loader
  // to avoid timing issues where `stats` might be set after the chart mounts.
  useEffect(() => {
    if (!user || !user.isSuperAdmin) return;
    let mounted = true;
    const fetchDept = async () => {
      try {
        const r = await adminAPI.getDeptStats();
        if (!mounted) return;
        const deptData = r?.data?.data ?? r?.data ?? null;
        if (deptData) {
          setStats((s) => ({ ...(s || {}), deptStats: deptData }));
        }
      } catch {
        // ignore dept fetch errors
      }
    };
    fetchDept();
    return () => {
      mounted = false;
    };
  }, [user, theme]);

  // Fallback: compute department stats from loaded events if endpoint missing or returns invalid shape
  useEffect(() => {
    if (!events || events.length === 0) return;
    // If server provided deptStats is present and looks valid, don't override
    const serverDept = stats?.deptStats;
    const isValidServer =
      Array.isArray(serverDept) &&
      serverDept.every((d) => d && typeof d.dept === "string");
    if (isValidServer) return;

    const counts = {};
    for (const ev of events) {
      const regs = ev.registrations || [];
      for (const r of regs) {
        const dept = (r.user?.dept || r.userDept || r.dept || "Unknown") + "";
        const rawGender = r.user?.gender || r.userGender || r.gender || "";
        const g = String(rawGender || "")
          .trim()
          .toLowerCase();
        if (!counts[dept])
          counts[dept] = { male: 0, female: 0, unknown: 0, total: 0 };
        if (g === "male" || g === "m" || g === "man") counts[dept].male++;
        else if (g === "female" || g === "f" || g === "woman")
          counts[dept].female++;
        else counts[dept].unknown++;
        counts[dept].total++;
      }
    }

    const computedDeptStats = Object.keys(counts)
      .map((dept) => ({ dept, ...counts[dept] }))
      .sort((a, b) => b.total - a.total);

    setStats((s) => ({ ...(s || {}), deptStats: computedDeptStats }));
  }, [events, stats?.deptStats]);

  const computed = useMemo(() => {
    const totalRegistrations = events.reduce(
      (sum, e) => sum + (e.participantCount || e.registrationCount || 0),
      0
    );
    // Prefer server-provided boys/girls counts when available
    let male = stats?.boys ?? 0;
    let female = stats?.girls ?? 0;
    let unknown = 0;

    if (!stats?.boys && !stats?.girls) {
      // Fallback to computing from loaded events
      for (const ev of events) {
        // Prefer using event-level aggregated genderStats when available
        if (ev.genderStats) {
          male += ev.genderStats.male || 0;
          female += ev.genderStats.female || 0;
          unknown += ev.genderStats.unknown || 0;
        } else {
          const regs = ev.registrations || [];
          for (const r of regs) {
            const raw = r.user?.gender || r.userGender || r.gender;
            if (!raw) {
              unknown++;
              continue;
            }
            const g = String(raw).trim().toLowerCase();
            // Accept common aliases
            if (g === "male" || g === "m" || g === "man") {
              male++;
            } else if (g === "female" || g === "f" || g === "woman") {
              female++;
            } else {
              unknown++;
            }
          }
        }
      }
    }

    const topClubs = {};
    for (const e of events) {
      const club = e.clubInCharge || e.club || "Unknown";
      topClubs[club] = (topClubs[club] || 0) + (e.registrationCount || 0);
    }
    const topClubsArr = Object.entries(topClubs)
      .map(([club, count]) => ({ club, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return { totalRegistrations, male, female, unknown, topClubsArr };
  }, [events, stats]);

  const clubOptions = useMemo(() => {
    const s = new Set();
    for (const e of events) s.add(e.clubInCharge || e.club || "Unknown");
    return ["all", ...Array.from(s)];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = (searchTerm || "").trim().toLowerCase();
    return events.filter((e) => {
      if (clubFilter !== "all") {
        const club = (e.clubInCharge || e.club || "Unknown") + "";
        if (club !== clubFilter) return false;
      }
      if (typeFilter !== "all") {
        const t = (e.event_type || e.type || "solo") + "";
        if (typeFilter === "solo" && t !== "solo") return false;
        if (typeFilter === "group" && t !== "group") return false;
      }
      if (!q) return true;
      const hay = `${e.name || ""} ${e.event_id || ""} ${
        e.clubInCharge || ""
      } ${e.club || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [events, searchTerm, clubFilter, typeFilter]);

  // Use StatCard for cleaner look

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "dark" ? "bg-black" : "bg-gray-50"
        }`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen min-w-screen p-6 ${
        theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      } overflow-x-hidden`}>
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Super Admin — Insights</h1>
            <p className="text-sm text-gray-500">
              Overview of registrations, demographics and top clubs
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/admin/invite")}
              className={`px-4 py-2 rounded-lg ${
                theme === "dark"
                  ? "bg-gray-800 text-white"
                  : "bg-gray-200 text-gray-800"
              } text-sm`}>
              Admin Invites
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <StatCard
            title="Total Registrations"
            value={computed.totalRegistrations}
            icon={<Users className="w-6 h-6" />}
            subtitle={
              stats?.totalApplications
                ? `as of ${new Date().toLocaleDateString()}`
                : null
            }
            theme={theme}
          />

          <div className="flex gap-4">
            <StatCard
              title="Boys Enrolled"
              value={stats?.boys ?? computed.male}
              icon={<Users2 className="w-6 h-6" />}
              theme={theme}
              subtitle="Registrations (enrolled in events)"
            />
            <StatCard
              title="Girls Enrolled"
              value={stats?.girls ?? computed.female}
              icon={<Users2 className="w-6 h-6" />}
              theme={theme}
              subtitle="Registrations (enrolled in events)"
            />
          </div>

          {/* removed pie chart */}
        </section>

        <section className="grid grid-cols-1 gap-4 mb-6">
          <div
            className={`p-4 rounded-lg ${
              theme === "dark"
                ? "bg-gray-800 border border-gray-700 shadow"
                : "bg-white border border-gray-100 shadow-sm"
            }`}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold mb-2">Events</h3>
              <div className="text-sm text-gray-400">
                Showing {filteredEvents.length} events
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2 items-start">
              <input
                className={`col-span-1 md:col-span-2 w-full px-3 py-2 rounded border focus:outline-none ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                    : "bg-white border-gray-200 text-gray-900"
                }`}
                placeholder="Search events by name, id or club..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <div className="flex flex-col md:flex-row md:items-center gap-2 w-full md:w-auto">
                <select
                  className={`px-2 py-2 rounded border w-full md:w-auto ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-200 text-gray-900"
                  }`}
                  value={clubFilter}
                  onChange={(e) => setClubFilter(e.target.value)}>
                  {clubOptions.map((c, i) => (
                    <option key={i} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className={`px-2 py-2 rounded border ${
                    theme === "dark"
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-200 text-gray-900"
                  }`}>
                  <option value="all">All</option>
                  <option value="solo">Solo</option>
                  <option value="group">Group</option>
                </select>
              </div>
            </div>

            <div className="mt-4 overflow-y-auto" style={{ maxHeight: "48vh" }}>
              <div className="space-y-3 px-1">
                {filteredEvents.slice(0, 50).map((e, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between cursor-pointer px-3 py-2 rounded-lg transition transform hover:-translate-y-0.5 hover:shadow-md ${
                      theme === "dark"
                        ? "hover:bg-gray-800 bg-gray-900/30"
                        : "hover:bg-gray-50 bg-white"
                    }`}
                    onClick={() =>
                      navigate(`/super-admin/event/${e._id || e.event_id}`)
                    }>
                    <div className="max-w-[70%]">
                      <div className="font-medium truncate">
                        {e.name || e.event_id}
                      </div>
                      <div
                        className={`text-xs ${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}>
                        {e.clubInCharge || "—"}
                      </div>
                    </div>
                    <div className="text-sm font-semibold flex-shrink-0">
                      {e.registrationCount || 0}
                    </div>
                  </div>
                ))}
                {filteredEvents.length === 0 && (
                  <div className="text-sm text-gray-400 p-3">
                    No events match your filters.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* removed demographics panel */}
        </section>

        <section className="mb-6">
          <div
            className={`p-4 rounded-lg ${
              theme === "dark"
                ? "bg-gray-800 border border-gray-700 shadow"
                : "bg-white border border-gray-100 shadow-sm"
            }`}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold">
                  Registrations by Department
                </h3>
                <p className="text-sm text-gray-400">
                  Department-wise registration counts from the server
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm text-gray-500">Boys Enrolled</div>
                <div className="text-2xl font-semibold">
                  {stats?.boys ?? computed.male}
                </div>
                <div className="ml-4 text-sm text-gray-500">Girls Enrolled</div>
                <div className="text-2xl font-semibold">
                  {stats?.girls ?? computed.female}
                </div>
              </div>
            </div>

            <div className="mb-3 text-sm text-gray-500">
              Total enrolled across events: {computed.totalRegistrations}
            </div>
            <div style={{ minHeight: 220 }}>
              <DeptBarChart data={stats?.deptStats || []} theme={theme} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

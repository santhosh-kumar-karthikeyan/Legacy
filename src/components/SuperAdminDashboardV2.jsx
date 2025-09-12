import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../contexts/ThemeContext";
import { useToast } from "../hooks/useToast";
import { adminAPI } from "../services/adminAPI";
import {
  Users,
  Users2,
  Sparkles,
  ArrowRight,
  Filter,
  Search,
} from "lucide-react";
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

        try {
          const deptResp = await adminAPI.getDeptStats();
          const deptData = deptResp?.data?.data ?? deptResp?.data ?? null;
          if (deptData) setStats((s) => ({ ...(s || {}), deptStats: deptData }));
        } catch {}

        const eventsResp = await adminAPI.getEventsWithRegistrations();
        if (eventsResp) {
          const payload =
            eventsResp.clubs ||
            eventsResp.events ||
            eventsResp.data?.clubs ||
            eventsResp.data?.events ||
            eventsResp.data ||
            eventsResp;

          let eventList = [];
          if (Array.isArray(payload)) {
            if (payload.length > 0 && payload[0].events) {
              eventList = payload.flatMap((c) => c.events || []);
            } else {
              eventList = payload;
            }
          } else if (payload && typeof payload === "object") {
            if (Array.isArray(payload.clubs)) {
              eventList = payload.clubs.flatMap((c) => c.events || []);
            } else if (Array.isArray(payload.events)) {
              eventList = payload.events;
            }
          }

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
          if (deptData) setStats((s) => ({ ...(s || {}), deptStats: deptData }));
        })
        .catch(() => {});
    }, 30000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!user || !user.isSuperAdmin) return;
    let mounted = true;
    const fetchDept = async () => {
      try {
        const r = await adminAPI.getDeptStats();
        if (!mounted) return;
        const deptData = r?.data?.data ?? r?.data ?? null;
        if (deptData) setStats((s) => ({ ...(s || {}), deptStats: deptData }));
      } catch {}
    };
    fetchDept();
    return () => {
      mounted = false;
    };
  }, [user, theme]);

  // Compute dept stats if backend doesn’t provide
  useEffect(() => {
    if (!events || events.length === 0) return;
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
        const g = String(rawGender || "").trim().toLowerCase();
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
    let male = stats?.boys ?? 0;
    let female = stats?.girls ?? 0;
    let unknown = 0;

    if (!stats?.boys && !stats?.girls) {
      for (const ev of events) {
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
            if (g === "male" || g === "m" || g === "man") male++;
            else if (g === "female" || g === "f" || g === "woman") female++;
            else unknown++;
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

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "dark" ? "bg-[#0b0d22]" : "bg-gray-50"
        }`}
      >
        <div className="relative">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-transparent border-t-blue-500" />
          <div className="absolute inset-0 blur-xl opacity-30 bg-gradient-to-tr from-fuchsia-500 via-blue-500 to-cyan-400 rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen p-6 overflow-x-hidden overflow-y-visible ${
        theme === "dark"
          ? "text-white bg-[#0b0d22]"
          : "text-gray-900 bg-gray-50"
      }`}
    >
      {/* Ambient, non-rotating glows (static) */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-32 -left-24 w-[38rem] h-[38rem] rounded-full bg-gradient-to-tr from-cyan-500/20 via-indigo-500/15 to-fuchsia-500/20 blur-3xl" />
        <div className="absolute bottom-[-18rem] right-[-10rem] w-[32rem] h-[32rem] rounded-full bg-gradient-to-tr from-fuchsia-500/15 via-rose-400/15 to-amber-400/15 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
             
              <h1
                className={`mt-3 text-3xl md:text-4xl font-extrabold leading-tight bg-clip-text text-transparent ${
                  theme === "dark"
                    ? "bg-gradient-to-r from-white via-cyan-200 to-fuchsia-200"
                    : "bg-gradient-to-r from-gray-900 via-sky-700 to-fuchsia-700"
                }`}
              >
                Super Admin — Insights
              </h1>
              <p
                className={`mt-1 text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Live overview of registrations, demographics & top clubs.
              </p>
            </div>

            <button
              onClick={() => navigate("/admin/invite")}
              className={`cursor-pointer superbtn rounded-lg px-4 py-2 text-sm font-medium ${
                theme === "dark"
                  ? "text-white"
                  : "text-gray-900"
              }`}
            >
              Admin Invites
              <ArrowRight className="ml-2 w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Stat cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="superglass rounded-2xl p-5">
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
          </div>

          <div className="flex gap-4">
            <div className="superglass rounded-2xl p-5 flex-1">
              <StatCard
                title="Boys Enrolled"
                value={stats?.boys ?? computed.male}
                icon={<Users2 className="w-6 h-6" />}
                theme={theme}
                subtitle="Across all events"
              />
            </div>
            <div className="superglass rounded-2xl p-5 flex-1">
              <StatCard
                title="Girls Enrolled"
                value={stats?.girls ?? computed.female}
                icon={<Users2 className="w-6 h-6" />}
                theme={theme}
                subtitle="Across all events"
              />
            </div>
          </div>
        </section>

        {/* Events panel */}
        <section className="grid grid-cols-1 gap-4 mb-6">
          <div className="superglass rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Events
              </h3>
              <div className="text-sm text-gray-400">
                Showing {filteredEvents.length} events
              </div>
            </div>

            {/* Filters */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-start">
              {/* Search with icon */}
              <div className="relative md:col-span-2">
                <Search
                  className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <input
                  className={`w-full pl-9 pr-3 py-2 rounded-lg border focus:outline-none focus:ring-2 ring-offset-0 cursor-text ${
                    theme === "dark"
                      ? "bg-[#0f1226]/70 border-white/10 text-white placeholder-gray-400 focus:ring-cyan-500/30"
                      : "bg-white border-gray-200 text-gray-900 placeholder-gray-500 focus:ring-cyan-600/20"
                  }`}
                  placeholder="Search events by name, id or club…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex flex-col md:flex-row md:items-center gap-2 w-full md:w-auto">
                <select
                  className={`px-3 py-2 rounded-lg border cursor-pointer ${
                    theme === "dark"
                      ? "bg-[#0f1226]/70 border-white/10 text-white"
                      : "bg-white border-gray-200 text-gray-900"
                  }`}
                  value={clubFilter}
                  onChange={(e) => setClubFilter(e.target.value)}
                >
                  {["all", ...new Set(events.map((e) => e.clubInCharge || e.club || "Unknown"))].map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className={`px-3 py-2 rounded-lg border cursor-pointer ${
                    theme === "dark"
                      ? "bg-[#0f1226]/70 border-white/10 text-white"
                      : "bg-white border-gray-200 text-gray-900"
                  }`}
                >
                  <option value="all">All</option>
                  <option value="solo">Solo</option>
                  <option value="group">Group</option>
                </select>
              </div>
            </div>

            {/* List — keep INNER scroll only (thin scrollbar) */}
            <div
              className="mt-4 super-thin-scroll overflow-y-auto"
              style={{ maxHeight: "48vh" }}
            >
              <div className="space-y-3 px-1">
                {filteredEvents.slice(0, 100).map((e, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all cursor-pointer group
                      ${theme === "dark"
                        ? "bg-white/5 hover:bg-white/10 border border-white/10"
                        : "bg-white hover:bg-gray-50 border border-gray-200"
                      } shadow-sm hover:shadow-md hover:-translate-y-0.5`}
                    onClick={() =>
                      navigate(`/super-admin/event/${e._id || e.event_id}`)
                    }
                    title="View event details"
                  >
                    <div className="max-w-[70%]">
                      <div className="font-medium truncate flex items-center gap-2">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        {e.name || e.event_id}
                      </div>
                      <div
                        className={`text-xs ${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {e.clubInCharge || e.club || "—"}
                      </div>
                    </div>
                    <div className="text-sm font-semibold flex items-center gap-2">
                      {e.registrationCount || 0}
                      <ArrowRight className="w-4 h-4 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                    </div>
                  </div>
                ))}
                {filteredEvents.length === 0 && (
                  <div className="text-sm text-gray-400 p-3">No events match your filters.</div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Dept chart */}
        <section className="mb-6">
          <div className="superglass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold">Registrations by Department</h3>
                <p className="text-sm text-gray-400">Department-wise registration counts</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm text-gray-500">Boys</div>
                <div className="text-2xl font-semibold">{stats?.boys ?? computed.male}</div>
                <div className="ml-4 text-sm text-gray-500">Girls</div>
                <div className="text-2xl font-semibold">{stats?.girls ?? computed.female}</div>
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

      {/* Super skin (no rotation keyframes used) */}
      <style>{`
        .superglass {
          position: relative;
          border: 1px solid ${theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(17,24,39,0.08)"};
          background: ${theme === "dark"
            ? "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03))"
            : "linear-gradient(180deg, rgba(255,255,255,0.9), rgba(255,255,255,0.85))"};
          backdrop-filter: blur(12px);
          box-shadow:
            0 0 0 1px ${theme === "dark" ? "rgba(255,255,255,0.03)" : "rgba(17,24,39,0.03)"} inset,
            0 10px 30px -12px rgba(0,0,0,0.35),
            0 8px 40px ${theme === "dark" ? "rgba(56,189,248,0.12)" : "rgba(59,130,246,0.12)"};
        }

        .superbtn {
          display:inline-flex; align-items:center;
          gap:.5rem; border:1px solid ${theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(17,24,39,0.1)"};
          background:${theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.9)"};
          backdrop-filter: blur(10px);
          transition: transform .15s ease, box-shadow .2s ease, background .2s ease, border-color .2s ease;
          box-shadow: 0 6px 16px -8px rgba(0,0,0,0.4), 0 8px 20px ${theme === "dark" ? "rgba(34,211,238,0.12)" : "rgba(14,165,233,0.12)"};
        }
        .superbtn:hover { transform: translateY(-1px); border-color: ${theme === "dark" ? "rgba(34,211,238,0.35)" : "rgba(14,165,233,0.35)"}; }
        .superbtn:active { transform: translateY(0); }

        /* Thin, elegant scrollbar just for the inner list */
        .super-thin-scroll {
          scrollbar-width: thin;
          scrollbar-color: ${theme === "dark" ? "#22d3ee66 transparent" : "#38bdf866 transparent"};
        }
        .super-thin-scroll::-webkit-scrollbar { width: 8px; }
        .super-thin-scroll::-webkit-scrollbar-track { background: transparent; }
        .super-thin-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, ${theme === "dark" ? "#22d3ee66" : "#38bdf866"}, transparent);
          border-radius: 9999px;
        }
      `}</style>
    </div>
  );
}

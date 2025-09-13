import React, { useEffect, useMemo, useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useNavigate } from "react-router-dom";
import {
  Search,
  GraduationCap,
  User,
  ArrowLeft,
  LayoutGrid,
  Rows,
} from "lucide-react";
import { apiService } from "../services/api";
import LiveAuroraWavesBackground from "../components/LiveAuroraWavesBackground";

export default function CoordinatorsPage() {
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, []);
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [coordinators, setCoordinators] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState("");
  const [userCollege, setUserCollege] = useState("");
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");
  const [view, setView] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("coordinatorsView") || "grid"; // "grid" | "list"
    }
    return "grid";
  });

  useEffect(() => {
    localStorage.setItem("coordinatorsView", view);
  }, [view]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Try to fetch all coordinators
        const res = await apiService.get("/api/v1/coordinators");
        if (mounted && res?.success) {
          const coordinators = res.coordinators || [];
          const colleges = res.colleges || [];
          const userCollege = res.userCollege || "";
          
          console.log('API Response - Coordinators count:', coordinators.length);
          console.log('Available colleges:', colleges.length);
          
          if (coordinators.length > 0) {
            console.log('Sample coordinator fields:', {
              name: coordinators[0].name,
              degree: coordinators[0].degree,
              department: coordinators[0].department,
              year: coordinators[0].year,
              college: coordinators[0].college
            });
          }
          
          setCoordinators(coordinators);
          setColleges(colleges);
          setUserCollege(userCollege);
          setSelectedCollege(userCollege); // Default to user's college
          
          // If no coordinators found, show a helpful message
          if (coordinators.length === 0) {
            setError(`No coordinators found. Check back later as more people register!`);
          }
        } else if (mounted) {
          setError(res?.message || "Failed to fetch coordinators");
        }
      } catch (error) {
        if (!mounted) return;
        console.error("Error fetching coordinators:", error);
        setError("Failed to fetch coordinators. Please make sure you're logged in and try again.");
      } finally {
        mounted && setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    let result = coordinators;
    
    // Filter by college if selected
    if (selectedCollege) {
      result = result.filter((c) => c.college === selectedCollege);
    }
    
    // Filter by search query
    if (q.trim()) {
      const s = q.toLowerCase();
      result = result.filter((c) =>
        (c.name || "").toLowerCase().includes(s) ||
        (c.college || "").toLowerCase().includes(s) ||
        (c.degree || "").toLowerCase().includes(s) ||
        (c.department || "").toLowerCase().includes(s) ||
        (c.year || "").toLowerCase().includes(s)
      );
    }
    
    return result;
  }, [q, coordinators, selectedCollege]);

  const wrapperBg =
    theme === "dark" ? "bg-gray-900/80 border-gray-800/50" : "bg-white/90 border-gray-200/50";
  const subText = theme === "dark" ? "text-gray-400" : "text-gray-600";
  const mainText = theme === "dark" ? "text-white" : "text-gray-900";

  return (
    <main className={`relative min-h-screen ${theme === "dark" ? "bg-black/40" : "bg-gray-50/60"}`}>
      <LiveAuroraWavesBackground theme={theme === "dark" ? "dark" : "light"} intensity={1} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className={`inline-flex items-center px-4 py-2 rounded-lg font-medium transition-all ${
              theme === "dark"
                ? "text-gray-300 hover:text-white hover:bg-gray-800/60"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/80"
            }`}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </button>

          <div className="flex items-center gap-3">
            <h1 className={`text-2xl font-bold ${mainText}`}>All Coordinators</h1>
            <span
              className={`text-xs px-2.5 py-1 rounded-full border ${
                theme === "dark"
                  ? "text-gray-300 border-gray-700 bg-gray-800/60"
                  : "text-gray-700 border-gray-200 bg-gray-100"
              }`}
              title="Shown results"
            >
              {filtered.length}
            </span>
          </div>

          {/* View toggle */}
          <div
            className={`inline-flex rounded-xl border ${wrapperBg} overflow-hidden`}
            role="tablist"
            aria-label="Toggle view"
          >
            <button
              role="tab"
              aria-selected={view === "grid"}
              onClick={() => setView("grid")}
              className={`px-3 py-2 inline-flex items-center gap-2 text-sm ${
                view === "grid"
                  ? theme === "dark"
                    ? "bg-white text-black"
                    : "bg-gray-900 text-white"
                  : theme === "dark"
                  ? "text-gray-300 hover:bg-gray-800/60"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <LayoutGrid className="w-4 h-4" /> Grid
            </button>
            <button
              role="tab"
              aria-selected={view === "list"}
              onClick={() => setView("list")}
              className={`px-3 py-2 inline-flex items-center gap-2 text-sm ${
                view === "list"
                  ? theme === "dark"
                    ? "bg-white text-black"
                    : "bg-gray-900 text-white"
                  : theme === "dark"
                  ? "text-gray-300 hover:bg-gray-800/60"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Rows className="w-4 h-4" /> List
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className={`rounded-2xl p-4 border backdrop-blur-md mb-6 ${wrapperBg}`}>
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                  theme === "dark" ? "text-gray-500" : "text-gray-400"
                }`}
              />
              <input
                aria-label="Search coordinators"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name, college, degree, department, or year..."
                className={`w-full pl-12 pr-4 py-3 rounded-xl border-0 transition-all focus:outline-none focus:ring-2 text-sm ${
                  theme === "dark"
                    ? "bg-gray-800/60 text-white placeholder-gray-500 focus:ring-gray-600"
                    : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20"
                }`}
              />
            </div>
            
            {/* College Filter */}
            <div className="md:w-80">
              <select
                aria-label="Filter by college"
                value={selectedCollege}
                onChange={(e) => setSelectedCollege(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border-0 transition-all focus:outline-none focus:ring-2 text-sm ${
                  theme === "dark"
                    ? "bg-gray-800/60 text-white focus:ring-gray-600"
                    : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20"
                }`}
              >
                <option value="">All Colleges ({coordinators.length})</option>
                {colleges.map((college) => (
                  <option key={college} value={college}>
                    {college} ({coordinators.filter(c => c.college === college).length})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* List/Grid wrapper */}
        <div className={`rounded-2xl p-6 border backdrop-blur-md ${wrapperBg}`}>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-xl border animate-pulse ${
                    theme === "dark" ? "bg-gray-800/40 border-gray-700/50" : "bg-gray-50/70 border-gray-200/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full ${theme === "dark" ? "bg-gray-700/60" : "bg-gray-200"}`} />
                    <div className="flex-1 space-y-2">
                      <div className={`h-3 w-40 rounded ${theme === "dark" ? "bg-gray-700/60" : "bg-gray-200"}`} />
                      <div className={`h-3 w-64 rounded ${theme === "dark" ? "bg-gray-700/60" : "bg-gray-200"}`} />
                    </div>
                    <div className={`h-8 w-28 rounded ${theme === "dark" ? "bg-gray-700/60" : "bg-gray-200"}`} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {error && (
                <div
                  className={`mb-4 rounded-lg p-3 text-sm border ${
                    theme === "dark"
                      ? "bg-red-900/20 border-red-900/30 text-red-300"
                      : "bg-red-50 border-red-200 text-red-700"
                  }`}
                >
                    {error}
                </div>
              )}

              {filtered.length === 0 ? (
                <p className={`text-center ${subText}`}>No coordinators match your search.</p>
              ) : view === "grid" ? (
                // ---------- GRID VIEW ----------
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filtered.map((c) => (
                    <li
                      key={c._id}
                      className={`p-4 rounded-xl border transition-all hover:shadow-md ${
                        theme === "dark"
                          ? "bg-gray-800/50 border-gray-700/50 hover:bg-gray-800/70"
                          : "bg-gray-50/70 border-gray-200/50 hover:bg-gray-50/90"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar name={c.name} theme={theme} />
                        <div className="flex-1">
                          <div className={`font-semibold ${mainText}`}>{c.name}</div>
                          <div className={`flex items-center gap-2 text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                            <GraduationCap size={16} />
                            <span>{c.college}</span>
                          </div>

                          <div className={`text-xs mt-2 ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                            <div>{c.degree || 'Not specified'} • {c.department || 'Not specified'}</div>
                            <div>Year {c.year || 'Not specified'}</div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                // ---------- LIST VIEW ----------
                <div className="overflow-hidden rounded-xl border">
                  <div
                    className={`hidden md:grid grid-cols-12 gap-3 px-4 py-2 text-xs font-semibold tracking-wide border-b ${
                      theme === "dark"
                        ? "bg-gray-800/60 border-gray-700 text-gray-300"
                        : "bg-gray-100 border-gray-200 text-gray-700"
                    }`}
                  >
                    <div className="col-span-3">Name</div>
                    <div className="col-span-3">College</div>
                    <div className="col-span-2">Degree</div>
                    <div className="col-span-2">Department</div>
                    <div className="col-span-2">Year</div>
                  </div>

                  <ul className="divide-y divide-gray-200/40 dark:divide-gray-700/50">
                    {filtered.map((c) => (
                      <li
                        key={c._id}
                        className={`grid grid-cols-1 md:grid-cols-12 gap-4 items-center px-4 py-3 transition ${
                          theme === "dark"
                            ? "hover:bg-gray-800/40"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <div className="md:col-span-3 flex items-center gap-3">
                          <Avatar name={c.name} theme={theme} />
                          <div>
                            <div className={`font-medium ${mainText}`}>{c.name}</div>
                            <div className={`md:hidden text-sm ${subText}`}>{c.college}</div>
                            <div className={`md:hidden text-xs ${subText}`}>
                              {c.degree || 'Not specified'} • {c.department || 'Not specified'} • Year {c.year || 'Not specified'}
                            </div>
                          </div>
                        </div>

                        <div className={`hidden md:block md:col-span-3 text-sm ${subText}`}>
                          {c.college}
                        </div>

                        <div className={`hidden md:block md:col-span-2 text-sm ${subText}`}>
                          {c.degree || 'Not specified'}
                        </div>

                        <div className={`hidden md:block md:col-span-2 text-sm ${subText}`}>
                          {c.department || 'Not specified'}
                        </div>

                        <div className={`hidden md:block md:col-span-2 text-sm ${subText}`}>
                          Year {c.year || 'Not specified'}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footnote / UX hint */}
        <p className={`mt-4 text-xs text-center ${subText}`}>
          Showing coordinators from all colleges. Use the college filter to view specific colleges and the view toggle to switch between card grid and compact list.
        </p>
      </div>
    </main>
  );
}

/* ---------- Helpers ---------- */

function Avatar({ name = "", theme }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  return (
    <div
      className={`w-10 h-10 rounded-full grid place-items-center border ${
        theme === "dark"
          ? "bg-gray-900/40 border-gray-700 text-gray-200"
          : "bg-white border-gray-200 text-gray-700"
      }`}
    >
      <User className="w-4 h-4 opacity-60 md:hidden" />
      <span className="hidden md:block text-xs font-semibold">{initials || "CC"}</span>
    </div>
  );
}



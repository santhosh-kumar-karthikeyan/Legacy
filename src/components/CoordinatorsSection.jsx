import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import {
  Phone,
  GraduationCap,
  ArrowRight,
  Info,
  Users,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CoordinatorsSection({ sample = [], className = "" }) {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const preview = sample.slice(0, 3);

  return (
    <div
      className={`w-full ${className} rounded-2xl p-6 border backdrop-blur-md cursor-pointer group transition-all ${
        theme === "dark"
          ? "bg-gray-900/80 border-gray-800/50 hover:bg-gray-900/90"
          : "bg-white/90 border-gray-200/50 hover:bg-white"
      }`}
      onClick={() => navigate("/coordinators")}
      title="View all coordinators"
      role="button"
      tabIndex={0}
      onKeyDown={(e) =>
        (e.key === "Enter" || e.key === " ") && navigate("/coordinators")
      }
    >
      <div className="flex items-center justify-between mb-4">
        <h3
          className={`text-xl font-semibold ${
            theme === "dark" ? "text-white" : "text-gray-900"
          }`}
        >
          College Coordinators
        </h3>
        <ArrowRight
          className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${
            theme === "dark" ? "text-gray-400" : "text-gray-500"
          }`}
        />
      </div>

      {preview.length === 0 ? (
        <p className={theme === "dark" ? "text-gray-400" : "text-gray-600"}>
          Click to view all coordinators.
        </p>
      ) : (
        <ul className="space-y-3">
          {preview.map((c) => (
            <li key={c._id} className="flex items-center justify-between">
              <div>
                <div
                  className={`font-medium ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  {c.name}
                </div>
                <div
                  className={`flex items-center gap-2 text-sm ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  <GraduationCap size={16} />
                  <span>{c.college}</span>
                </div>
              </div>
              <a
                href={`tel:${c.mobile}`}
                onClick={(e) => e.stopPropagation()}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${
                  theme === "dark"
                    ? "bg-blue-900/20 text-blue-300 hover:bg-blue-900/30"
                    : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                }`}
              >
                <Phone size={16} />
                {c.mobile}
              </a>
            </li>
          ))}
        </ul>
      )}

      <div
        className={`mt-4 text-sm underline underline-offset-4 ${
          theme === "dark" ? "text-gray-300" : "text-gray-700"
        }`}
      >
        Click to view all
      </div>

      {/* Registration note embedded in the section */}
      <div
        className={`mt-5 rounded-2xl p-4 md:p-5 border ${
          theme === "dark"
            ? "bg-amber-900/10 border-amber-900/30"
            : "bg-amber-50 border-amber-200"
        }`}
        onClick={(e) => e.stopPropagation()} // keep card click from firing when interacting here
      >
        <div className="flex items-start gap-3">
          <div
            className={
              theme === "dark"
                ? "mt-1 rounded-full p-2 bg-amber-900/30"
                : "mt-1 rounded-full p-2 bg-amber-100"
            }
          >
            <Info
              size={18}
              className={theme === "dark" ? "text-amber-300" : "text-amber-700"}
            />
          </div>

          <div className="flex-1">
            <h4
              className={`font-semibold mb-1 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              Registration via College Coordinators
            </h4>

            <ul
              className={`space-y-1.5 text-sm leading-relaxed ${
                theme === "dark" ? "text-amber-200/90" : "text-amber-900/90"
              }`}
            >
              <li className="flex items-start gap-2">
                <Users size={16} className="mt-0.5 flex-shrink-0" />
                <span>
                  To register for any Legacy ’25 event,{" "}
                  <strong>contact your college coordinator</strong>. They submit
                  registrations on behalf of students.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck size={16} className="mt-0.5 flex-shrink-0" />
                <span>
                  Keep ready: Name, Dept & Year, College, Event(s), team name &
                  member IDs (for group events), mobile, and college email.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CalendarCheck size={16} className="mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Deadlines & seat limits apply.</strong> Changes must
                  go through your coordinator. Carry college ID on event day.
                </span>
              </li>
            </ul>

            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate("/coordinators");
              }}
              className={`mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100"
                  : "bg-gray-900 text-white hover:bg-gray-800"
              }`}
            >
              Find Your Coordinator
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

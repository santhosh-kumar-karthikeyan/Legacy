import { useState, useEffect } from "react";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { adminAPI } from "../services/adminAPI";
import { Users, Crown, Mail, Building2, Loader2 } from "lucide-react";

export default function AdminsByClub() {
  const { error } = useToast();
  const { theme } = useTheme();
  const [adminsByClub, setAdminsByClub] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAdminsByClub = async () => {
      try {
        const response = await adminAPI.getAdminsByClub();
        if (response.success) {
          setAdminsByClub(response.adminsByClub);
        } else {
          if (error) {
            error("Failed to fetch admins by club");
          }
        }
      } catch (err) {
        console.error("Error fetching admins by club:", err);
        if (error) {
          error("An error occurred while fetching admin data");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminsByClub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  if (isLoading) {
    return (
      <div
        className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
          theme === "dark"
            ? "bg-gradient-to-br from-slate-900 via-gray-900 to-black"
            : "bg-gradient-to-br from-gray-50 via-white to-purple-50"
        }`}>
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="animate-pulse">
            <div
              className={`h-8 rounded w-1/3 mb-6 ${
                theme === "dark" ? "bg-gray-700" : "bg-gray-200"
              }`}></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`p-6 rounded-3xl backdrop-blur-xl border-2 shadow-lg transition-all duration-300 ${
                    theme === "dark"
                      ? "bg-white/5 border-white/20 shadow-black/20"
                      : "bg-white/90 border-white/40 shadow-gray-900/5"
                  }`}>
                  <div
                    className={`h-6 rounded w-1/4 mb-4 ${
                      theme === "dark" ? "bg-gray-600" : "bg-gray-200"
                    }`}></div>
                  <div className="space-y-2">
                    <div
                      className={`h-4 rounded w-3/4 ${
                        theme === "dark" ? "bg-gray-700" : "bg-gray-100"
                      }`}></div>
                    <div
                      className={`h-4 rounded w-1/2 ${
                        theme === "dark" ? "bg-gray-700" : "bg-gray-100"
                      }`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-800 mb-2">
            Admins by Club
          </h1>
          <p className="text-slate-600">
            View all admin users organized by their respective clubs
          </p>
        </header>

        {adminsByClub.length === 0 ? (
          <div className="bg-white rounded-lg shadow border border-slate-200 p-8 text-center">
            <svg
              className="w-12 h-12 text-slate-400 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <h3 className="text-lg font-medium text-slate-800 mb-2">
              No Club Admins Found
            </h3>
            <p className="text-slate-600">
              No admin users with club assignments found in the system.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {adminsByClub.map((club) => (
              <div
                key={club._id}
                className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
                <div className="bg-slate-700 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-white">
                      {club._id}
                    </h2>
                    <span className="bg-slate-600 text-white text-sm px-3 py-1 rounded-full">
                      {club.count} admin{club.count !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {club.admins.map((admin) => (
                      <div
                        key={admin.id}
                        className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-slate-600 font-medium text-sm">
                              {admin.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-medium text-slate-800 truncate">
                              {admin.name}
                            </h3>
                            <p className="text-xs text-slate-500 truncate">
                              {admin.email}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-xs text-slate-500">
                                {admin.dept} •{" "}
                                {admin.year === "0"
                                  ? "Staff"
                                  : `${admin.year}th Year`}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">
                              Joined{" "}
                              {new Date(admin.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

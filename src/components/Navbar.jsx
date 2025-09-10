import { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import {
  Moon,
  Sun,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
  UserPlus,
  Calendar,
  Info,
} from "lucide-react";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import Notifications from "./NotificationsSimple";
import ChangePassword from "./ChangePassword";
import RulebookPDF from "../assets/Legacy'25_Rulebook.pdf";
  // Brochure section for rulebook download
  const BrochureSection = () => (
    <section className="brochure-section" style={{ padding: '1.5rem 0', textAlign: 'center' }}>
      <h2 className="text-lg font-semibold mb-2">Event Rulebook</h2>
      <p className="mb-3 text-sm text-gray-600 dark:text-gray-300">Download the official event rulebook for all details and guidelines.</p>
      <a
        href={RulebookPDF}
        download
        className="inline-block px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Download Rulebook (PDF)
      </a>
    </section>
  );

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const result = await logout();
    setIsLoggingOut(false);
    setShowDropdown(false);
    if (result.success) {
      navigate("/");
    }
  };

  const handleEventsClick = () => {
    setShowDropdown(false);
    setShowMobileMenu(false);

    // If we're not on the home page, navigate to it first
    if (window.location.pathname !== "/") {
      navigate("/");
      // Wait for navigation to complete, then scroll to events
      setTimeout(() => {
        const eventsSection = document.getElementById("events-section");
        if (eventsSection) {
          eventsSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);
    } else {
      // We're already on home page, just scroll to events
      const eventsSection = document.getElementById("events-section");
      if (eventsSection) {
        eventsSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  };

  const handleAboutClick = () => {
    setShowDropdown(false);
    setShowMobileMenu(false);

    // If we're not on the home page, navigate to it first
    if (window.location.pathname !== "/") {
      navigate("/");
      // Wait for navigation to complete, then scroll to about section
      setTimeout(() => {
        const aboutSection = document.getElementById("about-section");
        if (aboutSection) {
          aboutSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);
    } else {
      // We're already on home page, just scroll to about section
      const aboutSection = document.getElementById("about-section");
      if (aboutSection) {
        aboutSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu);
  };

  if (isLoading) {
    return (
      <nav
        className={`sticky top-0 z-50 border-b backdrop-blur-sm transition-all duration-300 ${
          theme === "dark"
            ? "bg-black/90 border-gray-800/50"
            : "bg-white/90 border-gray-200/50"
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link
                to="/"
                className={`text-xl font-bold tracking-tight ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Legacy 2025 🎉
              </Link>
            </div>
            <div className="animate-pulse">
              <div
                className={`h-8 w-20 rounded-lg ${
                  theme === "dark" ? "bg-gray-800" : "bg-gray-200"
                }`}></div>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <>
      <nav
        className={`sticky top-0 z-50 border-b backdrop-blur-sm transition-all duration-300 ${
          theme === "dark"
            ? "bg-black/90 border-gray-800/50"
            : "bg-white/90 border-gray-200/50"
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className={`text-xl font-bold tracking-tight transition-colors ${
                  theme === "dark"
                    ? "text-white hover:text-gray-300"
                    : "text-gray-900 hover:text-gray-700"
                }`}>
                Legacy 2025
              </Link>
              {/* Brochure Download Button: To update the rulebook, replace the file at src/assets/Road Map to FSD .pdf */}
              <a
                href={RulebookPDF}
                download
                className={`ml-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border shadow-sm ${
                  theme === "dark"
                    ? "bg-blue-700 text-white border-blue-800 hover:bg-blue-800 hover:text-white"
                    : "bg-blue-500 text-white border-blue-600 hover:bg-blue-600 hover:text-white"
                }`}
                style={{ textDecoration: 'none' }}
              >
          <PictureAsPdfIcon fontSize="small" />
                Download Rulebook
              </a>
            </div>

            {/* Center Navigation Links */}
            <div className="hidden md:flex items-center space-x-6">

            
              <button
                onClick={handleEventsClick}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  theme === "dark"
                    ? "text-gray-300 hover:text-white hover:bg-gray-800 focus:ring-gray-600 focus:ring-offset-black"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:ring-gray-400 focus:ring-offset-white"
                }`}>
                <Calendar className="w-4 h-4" strokeWidth={1.5} />
                <span>Events</span>
              </button>

              <button
                onClick={handleAboutClick}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  theme === "dark"
                    ? "text-gray-300 hover:text-white hover:bg-gray-800 focus:ring-gray-600 focus:ring-offset-black"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:ring-gray-400 focus:ring-offset-white"
                }`}>
                <Info className="w-4 h-4" strokeWidth={1.5} />
                <span>About</span>
              </button>
              {isAuthenticated && user.isAdmin && !user.isSuperAdmin && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setShowDropdown(false)}
                  className={`flex items-center px-4 py-2 text-sm transition-colors ${
                    theme === "dark"
                      ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`}>
                    <Settings className="w-4 h-4 mr-3" strokeWidth={1.5} />
                    Admin Dashboard
                </Link>
              )}
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  theme === "dark"
                    ? "text-gray-300 hover:text-white hover:bg-gray-800 focus:ring-gray-600 focus:ring-offset-black"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:ring-gray-400 focus:ring-offset-white"
                }`}
                aria-label="Toggle theme">
                {theme === "dark" ? (
                  <Sun className="w-5 h-5" strokeWidth={1.5} />
                ) : (
                  <Moon className="w-5 h-5" strokeWidth={1.5} />
                )}
              </button>

              {isAuthenticated ? (
                <>
                  {/* Notifications */}
                  <Notifications />

                  {/* User Profile Dropdown */}
                  <div className="relative">
                    <button
                      onClick={toggleDropdown}
                      className={`flex items-center space-x-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        theme === "dark"
                          ? "bg-gray-800/50 hover:bg-gray-800 text-gray-300 focus:ring-gray-600 focus:ring-offset-black"
                          : "bg-gray-100/80 hover:bg-gray-100 text-gray-700 focus:ring-gray-400 focus:ring-offset-white"
                      }`}>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold ${
                          theme === "dark" ? "bg-gray-700" : "bg-gray-600"
                        }`}>
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <span className="hidden sm:block truncate max-w-24">
                        {user.name || "User"}
                      </span>
                      <svg
                        className={`w-4 h-4 transition-transform duration-200 ${
                          showDropdown ? "rotate-180" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    {/* Dropdown Menu */}
                    {showDropdown && (
                      <div
                        className={`absolute right-0 mt-2 w-64 sm:w-72 rounded-xl shadow-xl border backdrop-blur-sm z-50 ${
                          theme === "dark"
                            ? "bg-gray-900/95 border-gray-800/50"
                            : "bg-white/95 border-gray-200/50"
                        }`}>
                        {/* User Info Section */}
                        <div
                          className={`px-4 py-3 border-b ${
                            theme === "dark"
                              ? "border-gray-800/50"
                              : "border-gray-200/50"
                          }`}>
                          <p
                            className={`text-sm font-medium truncate ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}>
                            {user.name || "User"}
                          </p>
                          <p
                            className={`text-xs truncate ${
                              theme === "dark"
                                ? "text-gray-400"
                                : "text-gray-600"
                            }`}>
                            {user.email}
                          </p>
                          {user.isAdmin && (
                            <span
                              className={`inline-block mt-1 px-2 py-1 text-xs rounded-full ${
                                theme === "dark"
                                  ? "bg-green-900/20 text-green-400"
                                  : "bg-green-100 text-green-800"
                              }`}>
                              {user.isSuperAdmin ? "Super Admin" : "Admin"}
                            </span>
                          )}
                        </div>
                        {/* Menu Items */}
                        <div className="py-2">
                          {/* Events Link */}
                          <button
                            onClick={handleEventsClick}
                            className={`w-full flex items-center px-4 py-2 text-sm transition-colors ${
                              theme === "dark"
                                ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                            }`}>
                            <Calendar
                              className="w-4 h-4 mr-3"
                              strokeWidth={1.5}
                            />
                            Events
                          </button>

                          {/* About Link */}
                          <button
                            onClick={handleAboutClick}
                            className={`w-full flex items-center px-4 py-2 text-sm transition-colors ${
                              theme === "dark"
                                ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                            }`}>
                            <Info className="w-4 h-4 mr-3" strokeWidth={1.5} />
                            About
                          </button>

                          {user.isSuperAdmin && (
                            <>
                              <Link
                                to="/super-admin/dashboard"
                                onClick={() => setShowDropdown(false)}
                                className={`flex items-center px-4 py-2 text-sm transition-colors ${
                                  theme === "dark"
                                    ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                                }`}>
                                <Shield
                                  className="w-4 h-4 mr-3"
                                  strokeWidth={1.5}
                                />
                                Super Admin Dashboard
                              </Link>
                              <Link
                                to="/admin/invite"
                                onClick={() => setShowDropdown(false)}
                                className={`flex items-center px-4 py-2 text-sm transition-colors ${
                                  theme === "dark"
                                    ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                                }`}>
                                <UserPlus
                                  className="w-4 h-4 mr-3"
                                  strokeWidth={1.5}
                                />
                                Invite Admin
                              </Link>
                            </>
                          )}
                          {user.isAdmin && !user.isSuperAdmin && (
                            <Link
                              to="/admin/dashboard"
                              onClick={() => setShowDropdown(false)}
                              className={`flex items-center px-4 py-2 text-sm transition-colors ${
                                theme === "dark"
                                  ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                              }`}>
                              <Settings
                                className="w-4 h-4 mr-3"
                                strokeWidth={1.5}
                              />
                              Admin Dashboard
                            </Link>
                          )}

                          <Link
                            to="/my-registrations"
                            onClick={() => setShowDropdown(false)}
                            className={`flex items-center px-4 py-2 text-sm transition-colors ${
                              theme === "dark"
                                ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                            }`}>
                            <User className="w-4 h-4 mr-3" strokeWidth={1.5} />
                            My Registrations
                          </Link>

                          <button
                            onClick={() => {
                              setShowChangePassword(true);
                              setShowDropdown(false);
                            }}
                            className={`w-full flex items-center px-4 py-2 text-sm transition-colors ${
                              theme === "dark"
                                ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                            }`}>
                            <Settings
                              className="w-4 h-4 mr-3"
                              strokeWidth={1.5}
                            />
                            Change Password
                          </button>

                          <div
                            className={`my-1 h-px ${
                              theme === "dark" ? "bg-gray-800" : "bg-gray-200"
                            }`}></div>

                          <button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className={`w-full flex items-center px-4 py-2 text-sm transition-colors ${
                              theme === "dark"
                                ? "text-red-400 hover:bg-red-900/20 hover:text-red-300"
                                : "text-red-600 hover:bg-red-50 hover:text-red-700"
                            } ${
                              isLoggingOut
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }`}>
                            <LogOut
                              className="w-4 h-4 mr-3"
                              strokeWidth={1.5}
                            />
                            {isLoggingOut ? "Logging out..." : "Logout"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/auth/signin"
                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      theme === "dark"
                        ? "border-gray-700 text-gray-300 hover:border-gray-600 hover:bg-gray-800 focus:ring-gray-600 focus:ring-offset-black"
                        : "border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50 focus:ring-gray-400 focus:ring-offset-white"
                    }`}>
                    Sign In
                  </Link>
                  {/* <Link
                    to="/auth/signup"
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      theme === "dark"
                        ? "bg-white text-black hover:bg-gray-100 focus:ring-white focus:ring-offset-black"
                        : "bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-900 focus:ring-offset-white"
                    }`}>
                    Sign Up
                  </Link> */}
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center space-x-2">
              {/* Theme Toggle for Mobile */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  theme === "dark"
                    ? "text-gray-300 hover:text-white hover:bg-gray-800 focus:ring-gray-600 focus:ring-offset-black"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:ring-gray-400 focus:ring-offset-white"
                }`}
                aria-label="Toggle theme">
                {theme === "dark" ? (
                  <Sun className="w-5 h-5" strokeWidth={1.5} />
                ) : (
                  <Moon className="w-5 h-5" strokeWidth={1.5} />
                )}
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={toggleMobileMenu}
                className={`p-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  theme === "dark"
                    ? "text-gray-300 hover:text-white hover:bg-gray-800 focus:ring-gray-600 focus:ring-offset-black"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:ring-gray-400 focus:ring-offset-white"
                }`}
                aria-label="Toggle mobile menu">
                {showMobileMenu ? (
                  <X className="w-5 h-5" strokeWidth={1.5} />
                ) : (
                  <Menu className="w-5 h-5" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div
            className={`md:hidden border-t backdrop-blur-sm ${
              theme === "dark"
                ? "bg-black/95 border-gray-800/50"
                : "bg-white/95 border-gray-200/50"
            }`}>
            <div className="px-4 py-4 space-y-3">
              {isAuthenticated ? (
                <>
                  {/* User Info */}
                  <div
                    className={`pb-3 border-b ${
                      theme === "dark" ? "border-gray-800" : "border-gray-200"
                    }`}>
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                          theme === "dark" ? "bg-gray-700" : "bg-gray-600"
                        }`}>
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <div>
                        <p
                          className={`font-medium ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}>
                          {user.name || "User"}
                        </p>
                        <p
                          className={`text-sm ${
                            theme === "dark" ? "text-gray-400" : "text-gray-600"
                          }`}>
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Menu Items */}
                  {/* Events Link */}
                  <button
                    onClick={handleEventsClick}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                      theme === "dark"
                        ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}>
                    <Calendar className="w-4 h-4 mr-3" strokeWidth={1.5} />
                    Events
                  </button>

                  {/* About Link */}
                  <button
                    onClick={handleAboutClick}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                      theme === "dark"
                        ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}>
                    <Info className="w-4 h-4 mr-3" strokeWidth={1.5} />
                    About
                  </button>

                  {user.isSuperAdmin && (
                    <>
                      <Link
                        to="/super-admin/dashboard"
                        onClick={() => setShowMobileMenu(false)}
                        className={`flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                          theme === "dark"
                            ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                        }`}>
                        <Shield className="w-4 h-4 mr-3" strokeWidth={1.5} />
                        Super Admin Dashboard
                      </Link>
                      <Link
                        to="/admin/invite"
                        onClick={() => setShowMobileMenu(false)}
                        className={`flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                          theme === "dark"
                            ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                        }`}>
                        <UserPlus className="w-4 h-4 mr-3" strokeWidth={1.5} />
                        Invite Admin
                      </Link>
                    </>
                  )}
                  {user.isAdmin && !user.isSuperAdmin && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setShowMobileMenu(false)}
                      className={`flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                        theme === "dark"
                          ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                      }`}>
                      <Settings className="w-4 h-4 mr-3" strokeWidth={1.5} />
                      Admin Dashboard
                    </Link>
                  )}

                  <Link
                    to="/my-registrations"
                    onClick={() => setShowMobileMenu(false)}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                      theme === "dark"
                        ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}>
                    <User className="w-4 h-4 mr-3" strokeWidth={1.5} />
                    My Registrations
                  </Link>

                  <button
                    onClick={() => {
                      setShowChangePassword(true);
                      setShowMobileMenu(false);
                    }}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                      theme === "dark"
                        ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}>
                    <Settings className="w-4 h-4 mr-3" strokeWidth={1.5} />
                    Change Password
                  </button>

                  <button
                    onClick={() => {
                      handleLogout();
                      setShowMobileMenu(false);
                    }}
                    disabled={isLoggingOut}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                      theme === "dark"
                        ? "text-red-400 hover:bg-red-900/20 hover:text-red-300"
                        : "text-red-600 hover:bg-red-50 hover:text-red-700"
                    } ${isLoggingOut ? "opacity-50 cursor-not-allowed" : ""}`}>
                    <LogOut className="w-4 h-4 mr-3" strokeWidth={1.5} />
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                </>
              ) : (
                <div className="space-y-3">
                  {/* Events Link for unauthenticated users */}
                  <button
                    onClick={handleEventsClick}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                      theme === "dark"
                        ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}>
                    <Calendar className="w-4 h-4 mr-3" strokeWidth={1.5} />
                    Events
                  </button>

                  {/* About Link for unauthenticated users */}
                  <button
                    onClick={handleAboutClick}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                      theme === "dark"
                        ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}>
                    <Info className="w-4 h-4 mr-3" strokeWidth={1.5} />
                    About
                  </button>

                  <div className="pt-3 border-t border-gray-700">
                    <Link
                      to="/auth/signin"
                      onClick={() => setShowMobileMenu(false)}
                      className={`block w-full text-center px-4 py-2 text-sm font-medium rounded-lg border transition-all duration-200 ${
                        theme === "dark"
                          ? "border-gray-700 text-gray-300 hover:border-gray-600 hover:bg-gray-800"
                          : "border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50"
                      }`}>
                      Sign In
                    </Link>
                    <Link
                      to="/auth/signup"
                      onClick={() => setShowMobileMenu(false)}
                      className={`block w-full text-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 mt-3 ${
                        theme === "dark"
                          ? "bg-white text-black hover:bg-gray-100"
                          : "bg-gray-900 text-white hover:bg-gray-800"
                      }`}>
                      Sign Up
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Dropdown Backdrop */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}></div>
      )}

      {/* Change Password Modal */}
      {showChangePassword && (
        <ChangePassword
          isOpen={showChangePassword}
          onClose={() => setShowChangePassword(false)}
        />
      )}

  {/* Brochure Section: Place this where you want the download to appear, e.g., below the navbar or in your Home page */}
  {/* To update the rulebook, replace the file at: src/assets/Road Map to FSD.pdf */}
  {/* Example usage below the navbar: */}
  {/* <BrochureSection /> */}
    </>
  );
}

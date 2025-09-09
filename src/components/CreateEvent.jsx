import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../contexts/ThemeContext";
import { adminAPI } from "../services/adminAPI";
import AdminSearch from "./AdminSearch";
import { Calendar, Users, FileText, Clock, ArrowLeft } from "lucide-react";

export default function CreateEvent() {
  const navigate = useNavigate();
  const { success, error } = useToast();
  const { user } = useAuth();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIncharges, setSelectedIncharges] = useState([]);

  // Check if user is super admin or club admin
  const isSuperAdmin = user?.isSuperAdmin || false;
  const userClub = user?.club || "";

  // Handler functions for AdminSearch component
  const handleAddIncharge = (admin) => {
    if (!selectedIncharges.some((selected) => selected._id === admin._id)) {
      setSelectedIncharges((prev) => [...prev, admin]);
    }
  };

  const handleRemoveIncharge = (adminId) => {
    setSelectedIncharges((prev) =>
      prev.filter((admin) => admin._id !== adminId)
    );
  };

  const formik = useFormik({
    initialValues: {
      name: "",
      event_type: "group",
      clubInCharge: isSuperAdmin ? "" : userClub, // Auto-fill for club admins
      description: "",
      maxApplications: "",
      applicationDeadline: "",
      isActive: true,
    },
    validate: validate,
    onSubmit: handleCreateEvent,
  });

  function validate(values) {
    const errors = {};

    if (!values.name.trim()) {
      errors.name = "Event name is required";
    } else if (values.name.trim().length < 3) {
      errors.name = "Event name must be at least 3 characters";
    }

    if (values.description && values.description.length > 1000) {
      errors.description = "Description must not exceed 1000 characters";
    }

    if (
      values.maxApplications &&
      (isNaN(values.maxApplications) || values.maxApplications < 1)
    ) {
      errors.maxApplications = "Max applications must be a positive number";
    }

    if (values.applicationDeadline) {
      const deadline = new Date(values.applicationDeadline);
      const now = new Date();
      if (deadline <= now) {
        errors.applicationDeadline =
          "Application deadline must be in the future";
      }
    }

    return errors;
  }

  async function handleCreateEvent(values) {
    setIsLoading(true);

    try {
      // Validate that at least one in-charge is selected
      if (selectedIncharges.length === 0) {
        error("Please select at least one staff in-charge");
        setIsLoading(false);
        return;
      }

      // Process staff_incharges from selected admins
      const staff_incharges = selectedIncharges.map((admin) => ({
        adminId: admin._id,
        name: admin.name,
        email: admin.email,
        club: admin.club || "",
      }));

      const eventData = {
        name: values.name.trim(),
        event_type: values.event_type,
        clubInCharge: values.clubInCharge.trim(),
        description: values.description.trim(),
        staff_incharges,
        isActive: values.isActive,
      };

      // Add optional fields only if they have values
      if (values.maxApplications) {
        eventData.maxApplications = parseInt(values.maxApplications);
      }

      if (values.applicationDeadline) {
        eventData.applicationDeadline = new Date(
          values.applicationDeadline
        ).toISOString();
      }

      const response = await adminAPI.createEvent(eventData);

      if (response.success) {
        success("Event created successfully!");
        setTimeout(() => {
          navigate("/admin/events");
        }, 1500);
      } else {
        error(response.message || "Failed to create event");
      }
    } catch (err) {
      console.error("Error creating event:", err);
      error("An error occurred while creating the event");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main
      className={`min-h-screen py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        theme === "dark"
          ? "bg-gradient-to-br from-slate-900 via-gray-900 to-black"
          : "bg-gradient-to-br from-gray-50 via-white to-purple-50"
      }`}>
      {/* Background patterns and effects */}
      <div
        className={`absolute inset-0 ${
          theme === "dark"
            ? "bg-gradient-to-br from-slate-900/80 via-purple-950/20 to-gray-950/30"
            : "bg-gradient-to-br from-white/40 via-gray-50/60 to-purple-100/40"
        }`}></div>

      <div
        className={`absolute inset-0 bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_70%,transparent_110%)] ${
          theme === "dark"
            ? "bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] opacity-25"
            : "bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] opacity-30"
        }`}></div>

      <div className="max-w-2xl mx-auto relative z-10">
        <div
          className={`rounded-3xl backdrop-blur-xl shadow-2xl border-2 overflow-hidden transition-all duration-300 ${
            theme === "dark"
              ? "bg-white/5 border-white/20 shadow-black/50"
              : "bg-white/90 border-white/40 shadow-gray-900/10"
          }`}>
          {/* Header */}
          <div className="bg-slate-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <svg
                  className="w-6 h-6 text-white mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                <h1 className="text-xl font-semibold text-white">
                  Create New Event
                </h1>
              </div>
              <button
                onClick={() => navigate(-1)}
                className="text-slate-300 hover:text-white transition-colors">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="p-6 sm:p-8">
            <form onSubmit={formik.handleSubmit} className="space-y-6">
              {/* Event Name */}
              <fieldset className="space-y-2">
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-slate-700">
                  Event Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="e.g., Dance Competition, Quiz Contest"
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  onChange={formik.handleChange}
                  value={formik.values.name}
                  onBlur={formik.handleBlur}
                  disabled={isLoading}
                />
                {formik.touched.name && formik.errors.name && (
                  <small className="text-red-600 text-xs font-medium">
                    {formik.errors.name}
                  </small>
                )}
              </fieldset>

              {/* Event Type and Club In-Charge */}
              <div
                className={`grid grid-cols-1 ${
                  isSuperAdmin ? "md:grid-cols-2" : ""
                } gap-4`}>
                <fieldset className="space-y-2">
                  <label
                    htmlFor="event_type"
                    className="block text-sm font-medium text-slate-700">
                    Event Type
                  </label>
                  <select
                    id="event_type"
                    name="event_type"
                    className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    onChange={formik.handleChange}
                    value={formik.values.event_type}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}>
                    <option value="solo">Solo</option>
                    <option value="group">Group</option>
                    <option value="workshop">Workshop</option>
                    <option value="competition">Competition</option>
                    <option value="seminar">Seminar</option>
                    <option value="other">Other</option>
                  </select>
                </fieldset>

                {/* Only show Club In-Charge field for super admin */}
                {isSuperAdmin && (
                  <fieldset className="space-y-2">
                    <label
                      htmlFor="clubInCharge"
                      className="block text-sm font-medium text-slate-700">
                      Club In-Charge
                    </label>
                    <select
                      id="clubInCharge"
                      name="clubInCharge"
                      className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      onChange={formik.handleChange}
                      value={formik.values.clubInCharge}
                      onBlur={formik.handleBlur}
                      disabled={isLoading}>
                      <option value="">Select Club</option>
                      <option value="Blue Sky Forum">Blue Sky Forum</option>
                      <option value="Readers' Club">Readers' Club</option>
                      <option value="Photography Club">Photography Club</option>
                      <option value="Dance Club">Dance Club</option>
                      <option value="Music Club">Music Club</option>
                      <option value="Drama Club">Drama Club</option>
                      <option value="Tech Club">Tech Club</option>
                      <option value="Literary Club">Literary Club</option>
                      <option value="Sports Club">Sports Club</option>
                      <option value="Cultural Club">Cultural Club</option>
                    </select>
                  </fieldset>
                )}

                {/* Show club info for club admins */}
                {!isSuperAdmin && userClub && (
                  <fieldset className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Your Club
                    </label>
                    <div className="w-full bg-slate-100 border border-slate-300 rounded-lg p-3 text-sm text-slate-600">
                      {userClub}
                    </div>
                    <p className="text-xs text-slate-500">
                      Events will be created for your club automatically
                    </p>
                  </fieldset>
                )}
              </div>

              {/* Event Description */}
              <fieldset className="space-y-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-slate-700">
                  Event Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  placeholder="Describe the event, its purpose, and what participants can expect..."
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-vertical"
                  onChange={formik.handleChange}
                  value={formik.values.description}
                  onBlur={formik.handleBlur}
                  disabled={isLoading}
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Optional field</span>
                  <span>
                    {formik.values.description.length}/1000 characters
                  </span>
                </div>
                {formik.touched.description && formik.errors.description && (
                  <small className="text-red-600 text-xs font-medium">
                    {formik.errors.description}
                  </small>
                )}
              </fieldset>

              {/* Staff In-charges */}
              <AdminSearch
                selectedAdmins={selectedIncharges}
                onAddAdmin={handleAddIncharge}
                onRemoveAdmin={handleRemoveIncharge}
                placeholder="Search for staff members to assign as in-charges..."
              />

              {/* Settings Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Max Applications */}
                <fieldset className="space-y-2">
                  <label
                    htmlFor="maxApplications"
                    className="block text-sm font-medium text-slate-700">
                    Max Applications
                  </label>
                  <input
                    type="number"
                    id="maxApplications"
                    name="maxApplications"
                    min="1"
                    placeholder="e.g., 50"
                    className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    onChange={formik.handleChange}
                    value={formik.values.maxApplications}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  />
                  <p className="text-xs text-slate-500">
                    Leave empty for unlimited applications
                  </p>
                  {formik.touched.maxApplications &&
                    formik.errors.maxApplications && (
                      <small className="text-red-600 text-xs font-medium">
                        {formik.errors.maxApplications}
                      </small>
                    )}
                </fieldset>

                {/* Application Deadline */}
                <fieldset className="space-y-2">
                  <label
                    htmlFor="applicationDeadline"
                    className="block text-sm font-medium text-slate-700">
                    Application Deadline
                  </label>
                  <input
                    type="datetime-local"
                    id="applicationDeadline"
                    name="applicationDeadline"
                    className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    onChange={formik.handleChange}
                    value={formik.values.applicationDeadline}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  />
                  <p className="text-xs text-slate-500">
                    Leave empty for no deadline
                  </p>
                  {formik.touched.applicationDeadline &&
                    formik.errors.applicationDeadline && (
                      <small className="text-red-600 text-xs font-medium">
                        {formik.errors.applicationDeadline}
                      </small>
                    )}
                </fieldset>
              </div>

              {/* Event Status */}
              <fieldset className="space-y-3">
                <label className="block text-sm font-medium text-slate-700">
                  Event Status
                </label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="isActive"
                      value="true"
                      checked={formik.values.isActive === true}
                      onChange={() => formik.setFieldValue("isActive", true)}
                      disabled={isLoading}
                      className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500 focus:ring-2"
                    />
                    <span className="ml-2 text-sm text-slate-700">
                      Active (Open for applications)
                    </span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="isActive"
                      value="false"
                      checked={formik.values.isActive === false}
                      onChange={() => formik.setFieldValue("isActive", false)}
                      disabled={isLoading}
                      className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500 focus:ring-2"
                    />
                    <span className="ml-2 text-sm text-slate-700">
                      Inactive (Closed for applications)
                    </span>
                  </label>
                </div>
              </fieldset>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="w-full sm:w-auto px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 transition-colors font-medium">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:flex-1 bg-slate-700 hover:bg-slate-800 disabled:bg-slate-300 text-white font-semibold py-3 px-6 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 active:bg-slate-900 disabled:cursor-not-allowed flex items-center justify-center">
                  {isLoading ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-3 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Event...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                      Create Event
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Info Section */}
            <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="flex items-start">
                <svg
                  className="w-5 h-5 text-slate-400 mt-0.5 mr-2 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="text-sm text-slate-600">
                  <p className="font-medium text-slate-700 mb-1">
                    Event Creation Guidelines:
                  </p>
                  <ul className="space-y-1 text-xs">
                    <li>• Event name must be unique across all events</li>
                    <li>• Staff in-charges can be added later if needed</li>
                    <li>
                      • Active events will be visible to students for
                      applications
                    </li>
                    <li>• You can modify these details after creation</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { adminAPI } from "../services/adminAPI";
import AdminSearch from "./AdminSearch";

export default function EditEvent() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingEvent, setIsLoadingEvent] = useState(true);
  const [event, setEvent] = useState(null);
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
      clubInCharge: "",
      description: "",
      maxApplications: "",
      applicationDeadline: "",
      isActive: true,
    },
    validate: validate,
    onSubmit: handleUpdateEvent,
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

  // Fetch event details
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setIsLoadingEvent(true);
        const response = await adminAPI.getEventDetails(eventId);

        if (response.success) {
          const eventData = response.event;
          setEvent(eventData);

          // Check if user has permission to edit this event
          if (
            !isSuperAdmin &&
            userClub &&
            eventData.clubInCharge !== userClub
          ) {
            if (error) {
              error("You don't have permission to edit this event");
            }
            navigate(-1);
            return;
          }

          // Pre-fill the form with event data
          const formValues = {
            name: eventData.name || "",
            event_type: eventData.event_type || "group",
            clubInCharge: eventData.clubInCharge || "",
            description: eventData.description || "",
            maxApplications: eventData.maxApplications || "",
            applicationDeadline: eventData.applicationDeadline
              ? new Date(eventData.applicationDeadline)
                  .toISOString()
                  .slice(0, 16)
              : "",
            isActive:
              eventData.isActive !== undefined ? eventData.isActive : true,
          };

          // Handle staff_incharges - support both old string format and new object format
          if (eventData.staff_incharges) {
            if (Array.isArray(eventData.staff_incharges)) {
              if (
                eventData.staff_incharges.length > 0 &&
                typeof eventData.staff_incharges[0] === "object"
              ) {
                // New format: array of objects with adminId, name, email, club
                setSelectedIncharges(
                  eventData.staff_incharges.map((incharge) => ({
                    _id: incharge.adminId,
                    name: incharge.name,
                    email: incharge.email,
                    club: incharge.club || "",
                  }))
                );
              } else {
                // Old format: array of strings - we'll need to convert these somehow
                // For now, we'll just clear the selection and let user re-select
                setSelectedIncharges([]);
              }
            }
          }

          Object.keys(formValues).forEach((key) => {
            formik.setFieldValue(key, formValues[key]);
          });
        } else {
          if (error) {
            error(response.message || "Failed to fetch event details");
          }
          navigate(-1);
        }
      } catch (err) {
        console.error("Error fetching event:", err);
        if (error) {
          error("An error occurred while fetching event details");
        }
        navigate(-1);
      } finally {
        setIsLoadingEvent(false);
      }
    };

    if (eventId) {
      fetchEvent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]); // Only depend on eventId to avoid infinite loops

  async function handleUpdateEvent(values) {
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
        description: values.description.trim(),
        staff_incharges,
        isActive: values.isActive,
      };

      // Only super admin can change club
      if (isSuperAdmin) {
        eventData.clubInCharge = values.clubInCharge.trim();
      }

      // Add optional fields only if they have values
      if (values.maxApplications) {
        eventData.maxApplications = parseInt(values.maxApplications);
      } else {
        eventData.maxApplications = null;
      }

      if (values.applicationDeadline) {
        eventData.applicationDeadline = new Date(
          values.applicationDeadline
        ).toISOString();
      } else {
        eventData.applicationDeadline = null;
      }

      const response = await adminAPI.updateEvent(eventId, eventData);

      if (response.success) {
        success("Event updated successfully!");
        setTimeout(() => {
          navigate(-1);
        }, 1500);
      } else {
        error(response.message || "Failed to update event");
      }
    } catch (err) {
      console.error("Error updating event:", err);
      error("An error occurred while updating the event");
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoadingEvent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-slate-700"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Event not found
          </h2>
          <button
            onClick={() => navigate(-1)}
            className="bg-slate-700 hover:bg-slate-800 text-white font-medium py-2 px-6 rounded-lg">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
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
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                <h1 className="text-xl font-semibold text-white">Edit Event</h1>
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
                {!isSuperAdmin && event && (
                  <fieldset className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Event Club
                    </label>
                    <div className="w-full bg-slate-100 border border-slate-300 rounded-lg p-3 text-sm text-slate-600">
                      {event.clubInCharge || "No club assigned"}
                    </div>
                    <p className="text-xs text-slate-500">
                      Club cannot be changed by club admins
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
                      Updating Event...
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
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                      Update Event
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
                    Event Update Guidelines:
                  </p>
                  <ul className="space-y-1 text-xs">
                    <li>• Event name must remain unique across all events</li>
                    {!isSuperAdmin && (
                      <li>• Club admins cannot change the club assignment</li>
                    )}
                    <li>• Existing applications will remain unaffected</li>
                    <li>• Changes take effect immediately</li>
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

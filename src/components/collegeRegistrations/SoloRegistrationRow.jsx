import React from "react";
import { Edit } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

const SoloRegistrationRow = ({
  registration,
  index,
  userRole,
  currentUserId,
  coordinators,
  onEdit,
  showCoordinatorColumn = false,
  showActionsColumn = false,
}) => {
  const { theme } = useTheme();

  return (
    <tr
      key={registration._id}
      className={`border-t transition-colors hover:bg-opacity-50 ${
        theme === "dark"
          ? "border-gray-800 hover:bg-gray-800/30"
          : "border-gray-200 hover:bg-gray-50/80"
      }`}>
      {/* Serial Number Column */}
      <td
        className={`px-4 py-4 text-center ${
          theme === "dark" ? "text-gray-400" : "text-gray-500"
        }`}>
        <span className="font-mono text-sm">{index + 1}</span>
      </td>

      {/* Participant Column */}
      <td
        className={`px-4 py-4 ${
          theme === "dark" ? "text-white" : "text-gray-900"
        }`}>
        <div>
          <p className="font-medium">{registration.participantName}</p>
          {registration.participantEmail && (
            <p
              className={`text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              {registration.participantEmail}
            </p>
          )}
        </div>
      </td>

      {/* Event Column */}
      <td
        className={`px-4 py-4 ${
          theme === "dark" ? "text-white" : "text-gray-900"
        }`}>
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              index % 4 === 0
                ? "bg-blue-500"
                : index % 4 === 1
                ? "bg-green-500"
                : index % 4 === 2
                ? "bg-purple-500"
                : "bg-orange-500"
            }`}></div>
          <span className="font-medium">{registration.eventName}</span>
        </div>
      </td>

      {/* Contact Column */}
      <td
        className={`px-4 py-4 ${
          theme === "dark" ? "text-white" : "text-gray-900"
        }`}>
        <div>
          <p className="font-medium">
            {registration.participantMobile || "N/A"}
          </p>
          <p
            className={`text-sm ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
            Mobile
          </p>
        </div>
      </td>

      {/* Department Column */}
      <td
        className={`px-4 py-4 ${
          theme === "dark" ? "text-white" : "text-gray-900"
        }`}>
        <div>
          <p className="font-medium">{registration.department}</p>
          <p
            className={`text-sm ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
            {registration.degree}
          </p>
        </div>
      </td>

      {/* Year & Level Column */}
      <td
        className={`px-4 py-4 ${
          theme === "dark" ? "text-white" : "text-gray-900"
        }`}>
        <div className="text-center">
          <div
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
              registration.level === "UG"
                ? theme === "dark"
                  ? "bg-blue-900/30 text-blue-300"
                  : "bg-blue-100 text-blue-700"
                : registration.level === "PG"
                ? theme === "dark"
                  ? "bg-purple-900/30 text-purple-300"
                  : "bg-purple-100 text-purple-700"
                : theme === "dark"
                ? "bg-orange-900/30 text-orange-300"
                : "bg-orange-100 text-orange-700"
            }`}>
            {registration.year}
            {registration.year === "1"
              ? "st"
              : registration.year === "2"
              ? "nd"
              : registration.year === "3"
              ? "rd"
              : "th"}{" "}
            {registration.level}
          </div>
        </div>
      </td>

      {/* Gender Column */}
      <td
        className={`px-4 py-4 ${
          theme === "dark" ? "text-white" : "text-gray-900"
        }`}>
        <div className="text-center">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
              registration.gender === "Male"
                ? theme === "dark"
                  ? "bg-blue-900/30 text-blue-300"
                  : "bg-blue-100 text-blue-700"
                : registration.gender === "Female"
                ? theme === "dark"
                  ? "bg-pink-900/30 text-pink-300"
                  : "bg-pink-100 text-pink-700"
                : theme === "dark"
                ? "bg-gray-800 text-gray-300"
                : "bg-gray-100 text-gray-700"
            }`}>
            {registration.gender}
          </span>
        </div>
      </td>

      {/* Coordinator Column - Show for admin and coordinator view of others */}
      {showCoordinatorColumn &&
        (userRole === "admin" || userRole === "coordinator") && (
          <td
            className={`px-4 py-4 ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  registration.registrantId === currentUserId
                    ? theme === "dark"
                      ? "bg-green-400"
                      : "bg-green-500"
                    : theme === "dark"
                    ? "bg-blue-400"
                    : "bg-blue-500"
                }`}></div>
              <span
                className={`text-sm ${
                  registration.registrantId === currentUserId
                    ? theme === "dark"
                      ? "text-green-300"
                      : "text-green-700"
                    : theme === "dark"
                    ? "text-blue-300"
                    : "text-blue-700"
                }`}>
                {registration.registrantId === currentUserId
                  ? "You"
                  : registration.registrantName ||
                    coordinators.find(
                      (c) => c._id === registration.registrantId
                    )?.name ||
                    "Unknown"}
              </span>
            </div>
          </td>
        )}

      {/* Actions Column - Only show edit button for own registrations */}
      {showActionsColumn && registration.registrantId === currentUserId && (
        <td className="px-4 py-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(registration, "solo")}
              className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${
                theme === "dark"
                  ? "bg-blue-900/30 text-blue-400 hover:bg-blue-800/50"
                  : "bg-blue-100 text-blue-600 hover:bg-blue-200"
              }`}
              title="Edit Participant">
              <Edit className="w-4 h-4" />
            </button>
          </div>
        </td>
      )}

      {/* Empty Actions Column for other's registrations when showActionsColumn is true */}
      {showActionsColumn && registration.registrantId !== currentUserId && (
        <td className="px-4 py-4">
          <div className="flex items-center gap-2">
            <span
              className={`text-sm ${
                theme === "dark" ? "text-gray-500" : "text-gray-400"
              }`}>
              View Only
            </span>
          </div>
        </td>
      )}

      {/* Registration Date Column */}
      <td
        className={`px-4 py-4 text-sm ${
          theme === "dark" ? "text-gray-300" : "text-gray-600"
        }`}>
        {new Date(registration.registrationDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </td>
    </tr>
  );
};

export default SoloRegistrationRow;

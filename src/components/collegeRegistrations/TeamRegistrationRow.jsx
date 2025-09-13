import React from "react";
import { Edit, Trash2 } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

const TeamRegistrationRow = ({
  team,
  teamIndex,
  userRole,
  currentUserId,
  coordinators,
  onEdit,
  onRemoveMember,
  showCoordinatorColumn = false,
  showActionsColumn = false,
}) => {
  const { theme } = useTheme();

  return (
    <>
      {team.members.map((member, memberIndex) => (
        <tr
          key={`${team._id || team.teamId}-member-${memberIndex}-${
            member._id || memberIndex
          }`}
          className={`border-t transition-colors hover:bg-opacity-50 ${
            theme === "dark"
              ? "border-gray-800 hover:bg-gray-800/30"
              : "border-gray-200 hover:bg-gray-50/80"
          }`}>
          {/* Serial & Team Info Column */}
          <td
            className={`px-4 py-4 ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            {memberIndex === 0 && (
              <div className="space-y-2">
                {/* Team Number */}
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono text-sm px-2 py-1 rounded ${
                      theme === "dark"
                        ? "bg-gray-800 text-gray-300"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                    T{teamIndex + 1}
                  </span>
                  {showActionsColumn && team.registrantId === currentUserId && (
                    <button
                      onClick={() => onEdit(team, "team")}
                      className={`p-1.5 rounded-lg transition-all duration-200 hover:scale-105 ${
                        theme === "dark"
                          ? "bg-blue-900/30 text-blue-400 hover:bg-blue-800/50"
                          : "bg-blue-100 text-blue-600 hover:bg-blue-200"
                      }`}
                      title="Edit Team">
                      <Edit className="w-3 h-3" />
                    </button>
                  )}
                  {showActionsColumn && team.registrantId !== currentUserId && (
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        theme === "dark" ? "text-gray-500" : "text-gray-400"
                      }`}>
                      View Only
                    </span>
                  )}
                </div>

                {/* Team Name */}
                <div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        teamIndex % 4 === 0
                          ? "bg-blue-500 shadow-sm shadow-blue-500/50"
                          : teamIndex % 4 === 1
                          ? "bg-green-500 shadow-sm shadow-green-500/50"
                          : teamIndex % 4 === 2
                          ? "bg-purple-500 shadow-sm shadow-purple-500/50"
                          : "bg-orange-500 shadow-sm shadow-orange-500/50"
                      }`}></div>
                    <p className="font-bold text-sm">{team.teamName}</p>
                  </div>
                  <p
                    className={`text-xs mt-1 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}>
                    {team.eventName}
                  </p>
                </div>
              </div>
            )}
          </td>

          {/* Participant Name Column */}
          <td
            className={`px-4 py-4 ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {memberIndex === 0 ? (
                  <div
                    className={`w-2 h-2 rounded-full ${
                      teamIndex % 4 === 0
                        ? "bg-blue-500 shadow-sm shadow-blue-500/50"
                        : teamIndex % 4 === 1
                        ? "bg-green-500 shadow-sm shadow-green-500/50"
                        : teamIndex % 4 === 2
                        ? "bg-purple-500 shadow-sm shadow-purple-500/50"
                        : "bg-orange-500 shadow-sm shadow-orange-500/50"
                    }`}
                    title="Team Leader"></div>
                ) : (
                  <div
                    className={`w-2 h-2 rounded-full ${
                      teamIndex % 4 === 0
                        ? "bg-blue-400/70"
                        : teamIndex % 4 === 1
                        ? "bg-green-400/70"
                        : teamIndex % 4 === 2
                        ? "bg-purple-400/70"
                        : "bg-orange-400/70"
                    }`}></div>
                )}
                <div className="flex-1">
                  <p className="font-medium">
                    {member.participantName}
                    {memberIndex === 0 && (
                      <span
                        className={`ml-2 text-xs px-2 py-1 rounded-full ${
                          theme === "dark"
                            ? "bg-yellow-900/40 text-yellow-300 border border-yellow-800/50"
                            : "bg-yellow-100/80 text-yellow-700 border border-yellow-200"
                        }`}>
                        Leader
                      </span>
                    )}
                  </p>
                </div>

                {/* Individual Member Actions - Only for team owner */}
                {showActionsColumn && team.registrantId === currentUserId && (
                  <div className="flex gap-1">
                    <button
                      onClick={() =>
                        onEdit(
                          {
                            ...member,
                            eventId: team.eventId,
                            eventName: team.eventName,
                            registrationId: team._id,
                            teamId: team._id,
                            _id: member._id || member.id, // Ensure we have the member ID
                            memberId: member._id || member.id, // Also provide as memberId for clarity
                          },
                          "team-member"
                        )
                      }
                      className={`p-1.5 rounded-lg transition-all duration-200 hover:scale-105 ${
                        theme === "dark"
                          ? "bg-blue-900/30 text-blue-400 hover:bg-blue-800/50"
                          : "bg-blue-100 text-blue-600 hover:bg-blue-200"
                      }`}
                      title="Edit Member">
                      <Edit className="w-3 h-3" />
                    </button>
                    {team.members.length > 1 && (
                      <button
                        onClick={() =>
                          onRemoveMember &&
                          onRemoveMember(
                            team._id,
                            member._id || member.id,
                            member.participantName
                          )
                        }
                        className={`p-1.5 rounded-lg transition-all duration-200 hover:scale-105 ${
                          theme === "dark"
                            ? "bg-red-900/30 text-red-400 hover:bg-red-800/50"
                            : "bg-red-100 text-red-600 hover:bg-red-200"
                        }`}
                        title="Remove Member">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
              {member.participantEmail && (
                <p
                  className={`text-sm ml-4 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }`}>
                  {member.participantEmail}
                </p>
              )}
              {/* Member position indicator */}
              <div className="ml-4">
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    theme === "dark"
                      ? "bg-gray-800/60 text-gray-400"
                      : "bg-gray-100/60 text-gray-500"
                  }`}>
                  Member {memberIndex + 1}/{team.members.length}
                </span>
              </div>
            </div>
          </td>

          {/* Department Column */}
          <td
            className={`px-4 py-4 ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            <div>
              <p className="font-medium">{member.department}</p>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                {member.degree}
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
                  member.level === "UG"
                    ? theme === "dark"
                      ? "bg-blue-900/30 text-blue-300"
                      : "bg-blue-100 text-blue-700"
                    : member.level === "PG"
                    ? theme === "dark"
                      ? "bg-purple-900/30 text-purple-300"
                      : "bg-purple-100 text-purple-700"
                    : theme === "dark"
                    ? "bg-orange-900/30 text-orange-300"
                    : "bg-orange-100 text-orange-700"
                }`}>
                {member.year}
                {member.year === "1"
                  ? "st"
                  : member.year === "2"
                  ? "nd"
                  : member.year === "3"
                  ? "rd"
                  : "th"}{" "}
                {member.level}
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
                  member.gender === "Male"
                    ? theme === "dark"
                      ? "bg-blue-900/30 text-blue-300"
                      : "bg-blue-100 text-blue-700"
                    : member.gender === "Female"
                    ? theme === "dark"
                      ? "bg-pink-900/30 text-pink-300"
                      : "bg-pink-100 text-pink-700"
                    : theme === "dark"
                    ? "bg-gray-800 text-gray-300"
                    : "bg-gray-100 text-gray-700"
                }`}>
                {member.gender}
              </span>
            </div>
          </td>

          {/* Contact Column */}
          <td
            className={`px-4 py-4 ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            <div>
              <p className="font-medium text-sm">
                {member.mobile || member.contact || "N/A"}
              </p>
            </div>
          </td>

          {/* Coordinator Column - Show for admins and coordinators */}
          {showCoordinatorColumn &&
            (userRole === "admin" || userRole === "coordinator") &&
            memberIndex === 0 && (
              <td
                rowSpan={team.members.length}
                className={`px-4 py-4 align-middle ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      team.registrantId === currentUserId
                        ? theme === "dark"
                          ? "bg-green-400"
                          : "bg-green-500"
                        : theme === "dark"
                        ? "bg-blue-400"
                        : "bg-blue-500"
                    }`}></div>
                  <span
                    className={`text-sm ${
                      team.registrantId === currentUserId
                        ? theme === "dark"
                          ? "text-green-300"
                          : "text-green-700"
                        : theme === "dark"
                        ? "text-blue-300"
                        : "text-blue-700"
                    }`}>
                    {team.registrantId === currentUserId
                      ? "You"
                      : team.registrantName ||
                        coordinators.find((c) => c._id === team.registrantId)
                          ?.name ||
                        "Unknown"}
                  </span>
                </div>
              </td>
            )}

          {/* Actions Column */}
          {showActionsColumn && memberIndex === 0 && (
            <td
              rowSpan={team.members.length}
              className={`px-4 py-4 align-middle ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              <div className="flex items-center justify-center gap-2">
                {team.registrantId === currentUserId ? (
                  <button
                    onClick={() => onEdit(team, "team")}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 ${
                      theme === "dark"
                        ? "bg-blue-900/30 text-blue-400 hover:bg-blue-800/50 border border-blue-800"
                        : "bg-blue-100 text-blue-600 hover:bg-blue-200 border border-blue-200"
                    }`}>
                    Edit Team
                  </button>
                ) : (
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}>
                    View Only
                  </span>
                )}
              </div>
            </td>
          )}

          {/* Registration Date Column */}
          {memberIndex === 0 && (
            <td
              rowSpan={team.members.length}
              className={`px-4 py-4 text-sm align-middle ${
                theme === "dark" ? "text-gray-300" : "text-gray-600"
              }`}>
              <div className="text-center">
                {new Date(member.registrationDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
            </td>
          )}
        </tr>
      ))}
    </>
  );
};

export default TeamRegistrationRow;

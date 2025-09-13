import React from "react";
import { useTheme } from "../../contexts/ThemeContext";
import TeamRegistrationRow from "./TeamRegistrationRow";

const TeamRegistrationTable = ({
  teams,
  title,
  userRole,
  currentUserId,
  coordinators,
  onEdit,
  onRemoveMember,
  showCoordinatorColumn = false,
  showActionsColumn = false,
}) => {
  const { theme } = useTheme();

  if (!teams || teams.length === 0) return null;

  return (
    <div className="mb-6">
      <h3
        className={`text-lg font-semibold mb-4 px-6 py-2 ${
          theme === "dark" ? "text-white" : "text-gray-900"
        }`}>
        {title} ({teams.length} teams,{" "}
        {teams.reduce((total, team) => total + team.members.length, 0)}{" "}
        participants)
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className={theme === "dark" ? "bg-gray-800/50" : "bg-gray-50"}>
              <th
                className={`px-4 py-4 text-left text-sm font-semibold ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Team Info
              </th>
              <th
                className={`px-4 py-4 text-left text-sm font-semibold ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Participant
              </th>
              <th
                className={`px-4 py-4 text-left text-sm font-semibold ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Department
              </th>
              <th
                className={`px-4 py-4 text-left text-sm font-semibold ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Year & Level
              </th>
              <th
                className={`px-4 py-4 text-left text-sm font-semibold ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Gender
              </th>
              <th
                className={`px-4 py-4 text-left text-sm font-semibold ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Contact
              </th>
              {showCoordinatorColumn &&
                (userRole === "admin" || userRole === "coordinator") && (
                  <th
                    className={`px-4 py-4 text-left text-sm font-semibold ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                    Coordinator
                  </th>
                )}
              {showActionsColumn && (
                <th
                  className={`px-4 py-4 text-left text-sm font-semibold ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Actions
                </th>
              )}
              <th
                className={`px-4 py-4 text-left text-sm font-semibold ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}>
                Registered
              </th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team, teamIndex) => (
              <TeamRegistrationRow
                key={`${title}-${team._id || team.teamId}-${teamIndex}`}
                team={team}
                teamIndex={teamIndex}
                userRole={userRole}
                currentUserId={currentUserId}
                coordinators={coordinators}
                onEdit={onEdit}
                onRemoveMember={onRemoveMember}
                showCoordinatorColumn={showCoordinatorColumn}
                showActionsColumn={showActionsColumn}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamRegistrationTable;

import React, { useState, useEffect } from "react";
import { teamAPI, userAPI } from "../services/api";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";

const TeamManagement = ({ eventId, eventName }) => {
  const [teamsWithDetails, setTeamsWithDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createTeamOpen, setCreateTeamOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [teamName, setTeamName] = useState("");
  const [searchQueries, setSearchQueries] = useState([""]);
  const [searchResults, setSearchResults] = useState([[]]);
  const [dropdownVisible, setDropdownVisible] = useState([false]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const { showToast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    loadUserTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const loadUserTeams = async () => {
    try {
      const response = await teamAPI.getUserTeams();
      if (response.success) {
        // Filter teams for current event
        const eventTeams = response.teams.filter(
          (team) => team.eventId._id === eventId
        );

        // Load detailed information for each team including pending invites
        await loadTeamDetails(eventTeams);
      }
    } catch (error) {
      console.error("Error loading teams:", error);
    }
  };

  const loadTeamDetails = async (teamsList) => {
    try {
      const teamsWithDetailsData = await Promise.all(
        teamsList.map(async (team) => {
          const teamDetailsResponse = await teamAPI.getTeam(team._id);
          if (teamDetailsResponse.success) {
            return teamDetailsResponse.team;
          }
          return team;
        })
      );
      setTeamsWithDetails(teamsWithDetailsData);
    } catch (error) {
      console.error("Error loading team details:", error);
    }
  };

  const handleCreateTeam = async () => {
    if (!teamName.trim()) {
      showToast("Please enter a team name", "error");
      return;
    }

    try {
      setLoading(true);
      const response = await teamAPI.createTeam(eventId, teamName);
      if (response.success) {
        showToast("Team created successfully!", "success");
        setCreateTeamOpen(false);
        setTeamName("");
        await loadUserTeams(); // Reload teams
      }
    } catch (error) {
      console.error("Error creating team:", error);
      showToast(error.message || "Failed to create team", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterTeam = async (team) => {
    try {
      setLoading(true);
      const response = await teamAPI.registerTeam(team._id);
      if (response.success) {
        showToast("Team registered successfully!", "success");
        await loadUserTeams(); // Reload teams
      }
    } catch (error) {
      console.error("Error registering team:", error);
      showToast(error.message || "Failed to register team", "error");
    } finally {
      setLoading(false);
    }
  };

  const updateSearchField = async (index, value) => {
    const newQueries = [...searchQueries];
    newQueries[index] = value;
    setSearchQueries(newQueries);

    if (value.trim()) {
      try {
        const response = await userAPI.searchUsers(value);
        if (response.success && response.users) {
          const newResults = [...searchResults];
          const newVisible = [...dropdownVisible];
          newResults[index] = response.users.filter(
            (user) => !selectedUsers.some((u) => u._id === user._id)
          );
          newVisible[index] = newResults[index].length > 0;
          setSearchResults(newResults);
          setDropdownVisible(newVisible);
        }
      } catch (error) {
        console.error("Error searching users:", error);
      }
    } else {
      const newResults = [...searchResults];
      const newVisible = [...dropdownVisible];
      newResults[index] = [];
      newVisible[index] = false;
      setSearchResults(newResults);
      setDropdownVisible(newVisible);
    }
  };

  const addSearchField = () => {
    setSearchQueries([...searchQueries, ""]);
    setSearchResults([...searchResults, []]);
    setDropdownVisible([...dropdownVisible, false]);
  };

  const removeSearchField = (index) => {
    const newQueries = searchQueries.filter((_, i) => i !== index);
    const newResults = searchResults.filter((_, i) => i !== index);
    const newVisible = dropdownVisible.filter((_, i) => i !== index);
    setSearchQueries(newQueries);
    setSearchResults(newResults);
    setDropdownVisible(newVisible);
  };

  const selectUser = (user, searchIndex) => {
    if (selectedUsers.some((u) => u._id === user._id)) {
      showToast("User already selected", "error");
      return;
    }

    setSelectedUsers([...selectedUsers, user]);

    // Clear the search field and results, hide dropdown
    const newQueries = [...searchQueries];
    const newResults = [...searchResults];
    const newVisible = [...dropdownVisible];
    newQueries[searchIndex] = "";
    newResults[searchIndex] = [];
    newVisible[searchIndex] = false;
    setSearchQueries(newQueries);
    setSearchResults(newResults);
    setDropdownVisible(newVisible);
  };

  const hideDropdown = (index) => {
    // Use setTimeout to allow click events to fire before hiding
    setTimeout(() => {
      const newVisible = [...dropdownVisible];
      newVisible[index] = false;
      setDropdownVisible(newVisible);
    }, 150);
  };

  const showDropdown = (index) => {
    if (searchResults[index] && searchResults[index].length > 0) {
      const newVisible = [...dropdownVisible];
      newVisible[index] = true;
      setDropdownVisible(newVisible);
    }
  };

  const removeSelectedUser = (userId) => {
    setSelectedUsers(selectedUsers.filter((user) => user._id !== userId));
  };

  const handleInviteUsers = async () => {
    if (selectedUsers.length === 0) {
      showToast("Please select users to invite", "error");
      return;
    }

    try {
      setLoading(true);
      const userIds = selectedUsers.map((user) => user._id);
      const response = await teamAPI.inviteToTeam(selectedTeam._id, userIds);

      if (response.success) {
        showToast(
          `Successfully invited ${selectedUsers.length} user(s)!`,
          "success"
        );
        setInviteOpen(false);
        resetInviteForm();
        await loadUserTeams(); // Reload teams to show pending invites
      }
    } catch (error) {
      console.error("Error inviting users:", error);
      showToast(error.message || "Failed to invite users", "error");
    } finally {
      setLoading(false);
    }
  };

  const resetInviteForm = () => {
    setSelectedUsers([]);
    setSearchQueries([""]);
    setSearchResults([[]]);
    setDropdownVisible([false]);
    setSelectedTeam(null);
  };

  const handleCancelInvite = async (inviteId) => {
    try {
      setLoading(true);
      await teamAPI.cancelInvite(inviteId);
      showToast("Invite cancelled successfully", "success");
      // Reload teams to update the display
      await loadUserTeams();
    } catch (error) {
      console.error("Error cancelling invite:", error);
      showToast(error.message || "Failed to cancel invite", "error");
    } finally {
      setLoading(false);
    }
  };

  // Check if user is already registered for this event
  const isUserRegistered = teamsWithDetails.some((team) => team.isRegistered);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">
          My Teams for {eventName}
        </h2>
        {/* Only show Create Team button if user is not registered */}
        {!isUserRegistered && (
          <button
            onClick={() => setCreateTeamOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Create Team
          </button>
        )}
      </div>

      {teamsWithDetails.length === 0 ? (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-6">
          You haven't created or joined any teams for this event yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {teamsWithDetails.map((team) => (
            <div
              key={team._id}
              className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">
                  {team.teamName}
                </h3>
                {team.isRegistered && (
                  <span className="bg-green-500/20 px-3 py-1 rounded-full text-sm font-medium text-green-700">
                    Registered
                  </span>
                )}
              </div>

              <p className="text-gray-700 mb-4">
                Team Members (
                {team.members.length + (team.pendingInvites?.length || 0)}/
                {team.maxMembers}):
              </p>

              <div className="space-y-3 mb-4">
                {/* Team Leader */}
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                      <span className="text-white text-sm font-bold">L</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {team.leader.name}
                      </p>
                      <p className="text-sm text-blue-600">Team Leader</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                    Leader
                  </span>
                </div>

                {/* Current Members */}
                {team.members
                  .filter((member) => member.userId._id !== team.leader._id)
                  .map((member) => (
                    <div
                      key={member.userId._id}
                      className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-white text-sm font-bold">
                            {member.userId.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {member.userId.name}
                          </p>
                          <p className="text-sm text-green-600">Team Member</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                        Joined
                      </span>
                    </div>
                  ))}

                {/* Pending Invites */}
                {team.pendingInvites &&
                  team.pendingInvites.map((invite) => (
                    <div
                      key={invite._id}
                      className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-white text-sm font-bold">
                            {(invite.inviteeId?.name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {invite.inviteeId?.name || "Unknown User"}
                          </p>
                          <p className="text-sm text-yellow-600">
                            Invitation Sent
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">
                          Pending
                        </span>
                        {/* Only show cancel button if user is team leader and team is not registered */}
                        {team.leader._id === user?._id &&
                          !team.isRegistered && (
                            <button
                              onClick={() => handleCancelInvite(invite._id)}
                              className="w-6 h-6 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center text-red-600 hover:text-red-700 transition-colors"
                              title="Cancel invitation">
                              <svg
                                className="w-3 h-3"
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
                          )}
                      </div>
                    </div>
                  ))}
              </div>

              <div className="flex gap-2">
                {!team.isRegistered && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedTeam(team);
                        setInviteOpen(true);
                      }}
                      disabled={
                        team.members.length +
                          (team.pendingInvites?.length || 0) >=
                        team.maxMembers
                      }
                      className="px-3 py-1 text-sm border border-blue-600 text-blue-600 rounded hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      Invite Members
                    </button>
                    <button
                      onClick={() => handleRegisterTeam(team)}
                      disabled={
                        team.members.length < (team.eventId?.minTeamSize || 2)
                      }
                      className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      Register Team
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Team Modal */}
      {createTeamOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Create New Team
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Team Name
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Enter team name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setCreateTeamOpen(false);
                    setTeamName("");
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleCreateTeam}
                  disabled={!teamName.trim() || loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {loading ? "Creating..." : "Create Team"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite Members Modal */}
      {inviteOpen && selectedTeam && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Invite Members to {selectedTeam.teamName}
            </h3>

            <div className="space-y-4">
              {/* Selected Users Display */}
              {selectedUsers.length > 0 && (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Selected Users:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedUsers.map((user) => (
                      <div
                        key={user._id}
                        className="flex items-center bg-blue-100 px-3 py-1 rounded-full text-sm">
                        <span>{user.name}</span>
                        <button
                          onClick={() => removeSelectedUser(user._id)}
                          className="ml-2 text-red-600 hover:text-red-800">
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Search Fields */}
              <div className="space-y-3 mb-4">
                {searchQueries.map((query, index) => (
                  <div key={index} className="relative">
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={query}
                          onChange={(e) =>
                            updateSearchField(index, e.target.value)
                          }
                          onFocus={() => showDropdown(index)}
                          onBlur={() => hideDropdown(index)}
                          placeholder="Type name or email to search..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        />

                        {/* Search Results Dropdown */}
                        {dropdownVisible[index] &&
                          searchResults[index] &&
                          searchResults[index].length > 0 && (
                            <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
                              {searchResults[index].map((user) => (
                                <button
                                  key={user._id}
                                  onMouseDown={(e) => e.preventDefault()} // Prevent blur
                                  onClick={() => selectUser(user, index)}
                                  className="w-full text-left px-3 py-2 hover:bg-gray-100 flex flex-col">
                                  <span className="font-medium">
                                    {user.name}
                                  </span>
                                  <span className="text-sm text-gray-600">
                                    {user.email}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                      </div>

                      {searchQueries.length > 1 && (
                        <button
                          onClick={() => removeSearchField(index)}
                          className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={addSearchField}
                className="w-full px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors mb-4">
                + Search Another User
              </button>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setInviteOpen(false);
                    resetInviteForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleInviteUsers}
                  disabled={selectedUsers.length === 0 || loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {loading
                    ? "Sending..."
                    : `Send Invites (${selectedUsers.length})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;

import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Chip,
  Grid,
  Alert,
  Autocomplete,
} from "@mui/material";
import { teamAPI, apiService } from "../services/api";

const TeamManagement = ({ eventId, eventName, eventType }) => {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createTeamOpen, setCreateTeamOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [teamName, setTeamName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      await loadUserTeams();
      await loadUsers();
    };
    loadData();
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
        setTeams(eventTeams);
      }
    } catch (error) {
      console.error("Error loading teams:", error);
    }
  };

  const loadUsers = useCallback(async () => {
    try {
      const response = await apiService.get("/api/v1/users");
      if (response.success) {
        setUsers(response.users || []);
      }
    } catch (error) {
      console.error("Error loading users:", error);
    }
  }, []);

  const handleCreateTeam = async () => {
    if (!teamName.trim()) return;

    try {
      setLoading(true);
      const response = await teamAPI.createTeam(eventId, teamName);
      if (response.success) {
        setTeams((prev) => [...prev, response.team]);
        setCreateTeamOpen(false);
        setTeamName("");
      }
    } catch (error) {
      console.error("Error creating team:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteUsers = async () => {
    if (selectedUsers.length === 0) return;

    try {
      setLoading(true);
      const userIds = selectedUsers.map((user) => user._id);
      const response = await teamAPI.inviteToTeam(selectedTeam._id, userIds);
      if (response.success) {
        setInviteOpen(false);
        setSelectedUsers([]);
        setSelectedTeam(null);
        // Optionally reload team details
      }
    } catch (error) {
      console.error("Error inviting users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterTeam = async (team) => {
    try {
      const response = await teamAPI.registerTeam(team._id);
      if (response.success) {
        // Update team in local state
        setTeams((prev) =>
          prev.map((t) =>
            t._id === team._id ? { ...t, isRegistered: true } : t
          )
        );
      }
    } catch (error) {
      console.error("Error registering team:", error);
    }
  };

  if (eventType !== "group") {
    return null; // Only show for group events
  }

  // Check if user is already registered for this event
  const isUserRegistered = teams.some((team) => team.isRegistered);

  return (
    <Box p={3}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}>
        <Typography variant="h5">My Teams for {eventName}</Typography>
        {/* Only show Create Team button if user is not registered */}
        {!isUserRegistered && (
          <Button
            variant="contained"
            color="primary"
            onClick={() => setCreateTeamOpen(true)}>
            Create Team
          </Button>
        )}
      </Box>

      {teams.length === 0 ? (
        <Alert severity="info">
          You haven't created or joined any teams for this event yet.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {teams.map((team) => (
            <Grid item xs={12} md={6} key={team._id}>
              <Card>
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}>
                    <Typography variant="h6">{team.teamName}</Typography>
                    {team.isRegistered && (
                      <Chip label="Registered" color="success" size="small" />
                    )}
                  </Box>

                  <Typography
                    variant="body2"
                    color="textSecondary"
                    gutterBottom>
                    Members: {team.members?.length || 0} /{" "}
                    {team.maxMembers || 6}
                  </Typography>

                  <List dense>
                    {team.members?.map((member, index) => (
                      <ListItem key={index}>
                        <ListItemText
                          primary={member.userId?.name || "Unknown"}
                          secondary={member.userId?.email || ""}
                        />
                        {team.leader === member.userId?._id && (
                          <Chip label="Leader" size="small" />
                        )}
                      </ListItem>
                    ))}
                  </List>

                  <Box mt={2} display="flex" gap={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        setSelectedTeam(team);
                        setInviteOpen(true);
                      }}
                      disabled={team.isRegistered}>
                      Invite Members
                    </Button>
                    {!team.isRegistered && (
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => handleRegisterTeam(team)}>
                        Register Team
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Team Dialog */}
      <Dialog
        open={createTeamOpen}
        onClose={() => setCreateTeamOpen(false)}
        maxWidth="sm"
        fullWidth>
        <DialogTitle>Create New Team</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Team Name"
            fullWidth
            variant="outlined"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateTeamOpen(false)}>Cancel</Button>
          <Button
            onClick={handleCreateTeam}
            disabled={!teamName.trim() || loading}>
            Create Team
          </Button>
        </DialogActions>
      </Dialog>

      {/* Invite Users Dialog */}
      <Dialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        maxWidth="md"
        fullWidth>
        <DialogTitle>Invite Users to Team</DialogTitle>
        <DialogContent>
          <Autocomplete
            multiple
            options={users}
            getOptionLabel={(option) => `${option.name} (${option.email})`}
            value={selectedUsers}
            onChange={(event, newValue) => {
              setSelectedUsers(newValue);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="outlined"
                label="Select users to invite"
                placeholder="Start typing to search users..."
              />
            )}
            style={{ marginTop: 16 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInviteOpen(false)}>Cancel</Button>
          <Button
            onClick={handleInviteUsers}
            disabled={selectedUsers.length === 0 || loading}>
            Send Invites
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TeamManagement;

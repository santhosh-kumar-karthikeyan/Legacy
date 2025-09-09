import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Badge,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Chip,
  Alert,
} from "@mui/material";
import {
  Notifications as NotificationsIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { notificationAPI, teamAPI } from "../services/api";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationAPI.getNotifications();
      if (response.success) {
        setNotifications(response.invites);
      }
    } catch (error) {
      console.error("Error loading notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = async (inviteId, response) => {
    try {
      const result = await teamAPI.respondToInvite(inviteId, response);
      if (result.success) {
        // Remove the notification from the list
        setNotifications((prev) =>
          prev.filter((notif) => notif._id !== inviteId)
        );
        // Mark as read
        await notificationAPI.markAsRead(inviteId);
      }
    } catch (error) {
      console.error("Error responding to invite:", error);
    }
  };

  const unreadCount = notifications.filter((notif) => !notif.isRead).length;

  return (
    <>
      <IconButton color="inherit" onClick={() => setOpen(true)}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth>
        <DialogTitle>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center">
            <Typography variant="h6">Team Invitations</Typography>
            <IconButton onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          {loading ? (
            <Typography>Loading notifications...</Typography>
          ) : notifications.length === 0 ? (
            <Alert severity="info">No pending invitations</Alert>
          ) : (
            <List>
              {notifications.map((notification) => (
                <ListItem key={notification._id} divider>
                  <Card sx={{ width: "100%" }}>
                    <CardContent>
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        mb={2}>
                        <Typography variant="h6">Team Invitation</Typography>
                        {!notification.isRead && (
                          <Chip label="New" color="primary" size="small" />
                        )}
                      </Box>

                      <Typography variant="body1" gutterBottom>
                        <strong>{notification.inviterId.name}</strong>{" "}
                        {notification.message}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom>
                        Event:{" "}
                        <strong>{notification.teamId.eventId.name}</strong>
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom>
                        Team: <strong>{notification.teamId.teamName}</strong>
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                        mb={2}>
                        {new Date(notification.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </Typography>

                      <Box display="flex" gap={2}>
                        <Button
                          variant="contained"
                          color="success"
                          onClick={() =>
                            handleResponse(notification._id, "accept")
                          }>
                          Accept
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          onClick={() =>
                            handleResponse(notification._id, "decline")
                          }>
                          Decline
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Notifications;

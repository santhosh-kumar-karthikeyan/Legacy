import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { teamAPI } from "../services/api";

const TeamInvite = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(false);
  const [error, setError] = useState(null);

  const fetchInviteDetails = useCallback(async () => {
    try {
      setLoading(true);
      // We would need to add this endpoint to get invite details
      const response = await teamAPI.getInviteDetails(token);
      setInvite(response.data.invite);
    } catch (error) {
      setError(error.response?.data?.message || "Invalid or expired invite");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!user) {
      // Store the invite token to redirect back after login
      localStorage.setItem("pendingInviteToken", token);
      navigate("/login");
      return;
    }
    fetchInviteDetails();
  }, [token, user, navigate, fetchInviteDetails]);

  const handleResponse = async (response) => {
    setResponding(true);
    try {
      await teamAPI.respondToInvite(token, response);

      if (response === "accept") {
        showToast("Successfully joined the team!", "success");
        navigate("/events");
      } else {
        showToast("Invite declined", "info");
        navigate("/events");
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || `Failed to ${response} invite`,
        "error"
      );
    } finally {
      setResponding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading invite details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full mx-4 p-6 bg-white rounded-lg shadow-lg text-center">
          <div className="text-red-600 text-lg font-medium mb-4">{error}</div>
          <Link
            to="/events"
            className="text-blue-600 hover:text-blue-800 font-medium">
            Go to Events
          </Link>
        </div>
      </div>
    );
  }

  if (!invite) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-red-600">Invite not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-8">
      <div className="max-w-md w-full mx-4 p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Team Invitation
          </h1>
          <p className="text-gray-600">You've been invited to join a team!</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Event Details</h3>
            <p className="text-blue-800">{invite.eventId.name}</p>
            <p className="text-blue-600 text-sm">
              Team: {invite.teamId.teamName}
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Invited by</h3>
            <p className="text-gray-700">{invite.inviterId.name}</p>
            <p className="text-gray-600 text-sm">{invite.inviterId.email}</p>
          </div>

          {invite.status === "pending" && (
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="text-yellow-800 text-sm">
                This invitation expires on{" "}
                {new Date(invite.expiresAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        {invite.status === "pending" ? (
          <div className="flex space-x-3">
            <button
              onClick={() => handleResponse("decline")}
              disabled={responding}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 font-medium">
              {responding ? "Processing..." : "Decline"}
            </button>
            <button
              onClick={() => handleResponse("accept")}
              disabled={responding}
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium">
              {responding ? "Processing..." : "Accept & Join Team"}
            </button>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-gray-600 mb-4">
              You have already {invite.status} this invitation.
            </p>
            <Link
              to="/events"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
              Go to Events
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamInvite;

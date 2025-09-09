import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Alert,
  Typography,
  TextField,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { apiService } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

function Enroll() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [eventDetails, setEventDetails] = useState<any>(null);
  const [selectedEvent, setSelectedEvent] = useState<string>(searchParams.get("eventId") || "");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventDetails = async () => {
      if (!selectedEvent) {
        setError("No event selected.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.get(`/api/v1/events/${selectedEvent}`);
        if (response.success && response.event) {
          setEventDetails(response.event);
        } else {
          setError(response.message || "Event not found. Please select a valid event.");
        }
      } catch (err) {
        setError(err?.message || "Failed to fetch event");
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [selectedEvent]);

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4 py-12 transition-all duration-300 bg-black relative overflow-hidden 
        before:content-[''] before:absolute before:w-[200%] before:h-[200%] before:top-[-50%] before:left-[-50%] 
        before:bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(255,215,0,0.1)_2px,rgba(255,215,0,0.1)_4px)] 
        before:animate-[scan_10s_linear_infinite] after:content-[''] after:absolute after:inset-0 
        after:bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.8)_80%,rgba(0,0,0,0.9)_100%)]"
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-[linear-gradient(45deg,#000000_25%,transparent_25%,transparent_75%,#000000_75%,#000000),linear-gradient(45deg,#000000_25%,transparent_25%,transparent_75%,#000000_75%,#000000)] bg-[length:60px_60px] bg-[position:0_0,30px_30px] opacity-20"></div>
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-yellow-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl animate-float"></div>
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.03)_50%,rgba(0,0,0,0.03)_50%)] bg-[length:100%_4px] pointer-events-none"></div>

      <div className="w-full max-w-4xl relative z-10">
        {/* Retro-styled container */}
        <div
          className="relative rounded-lg p-8 space-y-8 border-4 border-double border-yellow-400/60 
          bg-gradient-to-br from-black/95 via-black/90 to-black/95
          shadow-[0_0_50px_0_rgba(250,204,21,0.3),inset_0_0_20px_0_rgba(250,204,21,0.2)] 
          before:content-[''] before:absolute before:inset-0 before:rounded-lg before:pointer-events-none 
          before:bg-[linear-gradient(45deg,transparent_25%,rgba(68,51,122,0.3)_50%,transparent_75%,transparent_100%)] 
          before:bg-[length:250%_250%] before:animate-retroGrid overflow-hidden
          after:content-[''] after:absolute after:inset-0 after:rounded-lg after:pointer-events-none
          after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,215,0,0.1),transparent_70%)] after:opacity-50"
        >
          {/* Header */}
          <div className="text-center space-y-6">
            <div className="relative">
              <h1 className="text-4xl font-['Press_Start_2P'] tracking-tight bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-transparent bg-clip-text drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)] animate-glitch">
                EVENT REGISTRATION
              </h1>
              <div className="absolute inset-0 pointer-events-none animate-[flicker_0.15s_infinite] opacity-0 bg-yellow-400/30"></div>
            </div>
            <p className="text-sm font-vt323 text-yellow-200/90 animate-typing overflow-hidden whitespace-nowrap">
              &lt; Choose Solo or Group • Follow the rules • Lock your spot &gt;
            </p>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <CircularProgress sx={{ color: "rgba(250,204,21,0.8)" }} />
            </div>
          ) : error ? (
            <Alert
              severity="error"
              className="mb-4 font-vt323"
              sx={{
                background: "rgba(0,0,0,0.6)",
                color: "#fecaca",
                border: "2px solid rgba(255,0,0,0.4)",
              }}
            >
              {error}
            </Alert>
          ) : eventDetails ? (
            <>
              {/* Event details card */}
              <div className="p-4 rounded border-2 border-yellow-400/60 bg-black/60 text-yellow-200 shadow-[inset_0_2px_6px_rgba(0,0,0,0.4)]">
                <h2 className="font-['Press_Start_2P'] text-lg text-yellow-300 mb-3">
                  {eventDetails.name}
                </h2>
                <p className="font-vt323 text-yellow-100/90 mb-2">
                  {eventDetails.description}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-vt323 text-yellow-200/90">
                  <p>Type: <span className="text-yellow-300">{eventDetails.event_type}</span></p>
                  <p>Club: <span className="text-yellow-300">{eventDetails.clubInCharge}</span></p>
                  <p>Staff Incharges: <span className="text-yellow-300">{eventDetails.staff_incharges?.join(", ")}</span></p>
                </div>
                <div className="mt-3">
                  <p className="font-['Press_Start_2P'] text-xs text-yellow-300 mb-2">Rules:</p>
                  <ul className="list-disc ml-5 font-vt323 text-yellow-100/90">
                    {(eventDetails.rules || []).map((rule, idx) => (
                      <li key={idx}>{rule}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Forms */}
              <div className="mt-6">
                {eventDetails.event_type === "solo" && (
                  <SoloForm event={eventDetails} user={user} />
                )}
                {eventDetails.event_type === "group" && (
                  <GroupForm event={eventDetails} user={user} />
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </main>
  );
}

function SoloForm({ event, user }) {
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        eventId: event?._id || event?.event_id || "",
        studentId: user?._id,
      };
      const res = await fetch("/api/v1/solo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Registration failed");
      }
      alert(data.message || "Registered successfully!");
    } catch (err) {
      alert(err.message || "Registration failed");
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      className="space-y-6"
      sx={{
        "& .MuiInputBase-root": {
          backgroundColor: "rgba(0,0,0,0.6)",
          color: "rgba(255,237,213,0.95)",
          borderRadius: "10px",
          border: "2px solid rgba(250,204,21,0.6)",
        },
        "& .MuiFormLabel-root": {
          color: "rgba(250,204,21,0.8)",
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "0.65rem",
        },
        "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: "rgba(250,204,21,0.9) !important",
        },
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: "rgba(250,204,21,0.4)",
        },
        "& .MuiInputBase-input": {
          fontFamily: "'VT323', monospace",
          fontSize: "1rem",
        },
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TextField name="eventId" label="Event" value={event?.name || ""} disabled fullWidth required />
        <TextField name="name" label="Name" value={user?.name || ""} disabled fullWidth required />
        <TextField name="email" label="Email" value={user?.email || ""} disabled fullWidth required />
      </div>
      <Button
        type="submit"
        variant="contained"
        fullWidth
        sx={{
          mt: 3,
          py: 1.25,
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "0.8rem",
          background: "linear-gradient(90deg, rgba(250,204,21,0.9), rgba(249,115,22,0.9))",
          color: "#000",
          border: "4px double rgba(250,204,21,0.6)",
          boxShadow: "0 0 20px 2px rgba(250,204,21,0.3)",
          textTransform: "none",
          transition: "all .2s ease",
          "&:hover": {
            background: "linear-gradient(90deg, rgba(249,115,22,0.9), rgba(250,204,21,0.9))",
            boxShadow: "0 0 25px 4px rgba(250,204,21,0.4)",
            transform: "translateY(-2px)",
          },
          "&:active": { transform: "translateY(0)" },
        }}
      >
        Register Solo
      </Button>
    </Box>
  );
}

function GroupForm({ event, user }) {
  const [form, setForm] = useState({
    eventId: event?._id || "",
    teamLeadName: user?.name || "",
    members: [{ name: "", year: "", branch: "", section: "", email: "" }],
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleMemberChange = (index, field, value) => {
    const newMembers = [...form.members];
    newMembers[index][field] = value ;
    setForm((prev) => ({ ...prev, members: newMembers }));
  };

  const addMember = () => {
    setForm((prev) => ({
      ...prev,
      members: [...prev.members, { name: "", year: "", branch: "", section: "", email: "" }],
    }));
  };

  const removeMember = (index) => {
    if (form.members.length > 1) {
      setForm((prev) => ({
        ...prev,
        members: prev.members.filter((_, i) => i !== index),
      }));
    }
  };

  const isTeamLead = user && form.teamLeadName === user.name;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isTeamLead) {
      alert("Only the team leader can register and invite members.");
      return;
    }
    try {
      const payload = {
        ...form,
        teamLeadEmail: user?.email || "",
        teamLeaderId: user?._id || "",
      };
      const res = await fetch("/api/v1/group", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Registration failed");
      }
      alert(data.message || "Team registered successfully!");
    } catch (err) {
      alert(err.message || "Registration failed");
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      className="space-y-6"
      sx={{
        "& .MuiInputBase-root": {
          backgroundColor: "rgba(0,0,0,0.6)",
          color: "rgba(255,237,213,0.95)",
          borderRadius: "10px",
          border: "2px solid rgba(250,204,21,0.6)",
        },
        "& .MuiFormLabel-root": {
          color: "rgba(250,204,21,0.8)",
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "0.65rem",
        },
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: "rgba(250,204,21,0.4)",
        },
        "& .MuiInputBase-input": {
          fontFamily: "'VT323', monospace",
          fontSize: "1rem",
        },
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TextField name="eventId" label="Event" value={event?.name || ""} disabled fullWidth />
        <TextField
          name="teamLeadName"
          label="Team Lead Name"
          value={form.teamLeadName}
          onChange={handleChange}
          fullWidth
          required
        />
      </div>

      {/* Team Members */}
      <div className="mt-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-['Press_Start_2P'] text-yellow-300">Team Members</h3>
          <Button
            type="button"
            onClick={addMember}
            variant="contained"
            sx={{
              fontFamily: "'Press Start 2P', monospace",
              fontSize: "0.65rem",
              background: "rgba(250,204,21,0.15)",
              border: "2px solid rgba(250,204,21,0.4)",
              color: "rgba(250,204,21,0.9)",
              textTransform: "none",
              "&:hover": {
                background: "rgba(250,204,21,0.25)",
              },
            }}
          >
            Add Member
          </Button>
        </div>

        {form.members.map((member, index) => (
          <div
            key={index}
            className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-4 items-center p-4 rounded border-2 border-yellow-400/40 bg-black/40"
          >
            <TextField
              label={`Member ${index + 1} Name`}
              value={member.name}
              onChange={(e) => handleMemberChange(index, "name", e.target.value)}
              fullWidth
              required
            />
            {/* Year */}
            <TextField
              select
              label="Year"
              value={member.year}
              onChange={(e) => handleMemberChange(index, "year", e.target.value)}
              SelectProps={{ native: true }}
              fullWidth
              required
            >
              <option value=""></option>
              <option value="1">I Year</option>
              <option value="2">II Year</option>
              <option value="3">III Year</option>
              <option value="4">IV Year</option>
            </TextField>
            {/* Branch */}
            <TextField
              select
              label="Branch"
              value={member.branch}
              onChange={(e) => handleMemberChange(index, "branch", e.target.value)}
              SelectProps={{ native: true }}
              fullWidth
              required
            >
              <option value=""></option>
              <option value="CSE">Computer Science and Engineering</option>
              <option value="IT">Information Technology</option>
              <option value="ECE">Electronics and Communication Engineering</option>
              <option value="EEE">Electrical and Electronics Engineering</option>
              <option value="MECH">Mechanical Engineering</option>
              <option value="CIVIL">Civil Engineering</option>
              <option value="AIDS">Artificial Intelligence and Data Science</option>
              <option value="BME">Bio Medical Engineering</option>
              <option value="BT">Bio Technology Engineering</option>
            </TextField>
            {/* Section */}
            <TextField
              select
              label="Section"
              value={member.section}
              onChange={(e) => handleMemberChange(index, "section", e.target.value)}
              SelectProps={{ native: true }}
              fullWidth
              required
            >
              <option value=""></option>
              <option value="A">A Section</option>
              <option value="B">B Section</option>
              <option value="C">C Section</option>
            </TextField>
            {/* Email */}
            <TextField
              label="Email"
              type="email"
              value={member.email}
              onChange={(e) => handleMemberChange(index, "email", e.target.value)}
              fullWidth
              required
            />
            {/* Remove */}
            {form.members.length > 1 && (
              <Button
                type="button"
                onClick={() => removeMember(index)}
                variant="contained"
                color="error"
                sx={{
                  fontFamily: "'Press Start 2P', monospace",
                  fontSize: "0.65rem",
                  textTransform: "none",
                }}
              >
                Remove
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button
        type="submit"
        variant="contained"
        fullWidth
        sx={{
          mt: 4,
          py: 1.5,
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "0.85rem",
          background: "linear-gradient(90deg, rgba(250,204,21,0.9), rgba(249,115,22,0.9))",
          border: "4px double rgba(250,204,21,0.6)",
          color: "#000",
          textTransform: "none",
          boxShadow: "0 0 20px 2px rgba(250,204,21,0.3)",
          "&:hover": {
            background: "linear-gradient(90deg, rgba(249,115,22,0.9), rgba(250,204,21,0.9))",
            boxShadow: "0 0 25px 4px rgba(250,204,21,0.4)",
            transform: "translateY(-2px)",
          },
        }}
      >
        Register Team
      </Button>
    </Box>
  );
}

export default Enroll;

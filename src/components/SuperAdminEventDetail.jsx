import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminAPI } from "../services/adminAPI";
import { useTheme } from "../contexts/ThemeContext";
import { useToast } from "../hooks/useToast";

export default function SuperAdminEventDetail() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { error } = useToast();

  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState(null);
  const [registrationSearch, setRegistrationSearch] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await adminAPI.getEventWithRegistrations(eventId);
        const ev = res.data?.event || res.event || res;
        setEvent(ev);
        // Log winners payload returned by backend for debugging
        try {
          console.log(
            "Backend winners (SuperAdminEventDetail):",
            ev.winners || ev.winners === null ? ev.winners : undefined
          );
        } catch (e) {
          console.log(
            "Backend winners (SuperAdminEventDetail): <unavailable>",
            e
          );
        }
      } catch (err) {
        console.error("Error fetching event:", err);
        if (error) error("Failed to load event");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  if (loading)
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "dark" ? "bg-black" : "bg-gray-50"
        }`}>
        Loading...
      </div>
    );
  if (!event)
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "dark" ? "bg-black text-white" : "bg-gray-50 text-gray-900"
        }`}>
        Event not found
      </div>
    );

  // winners - prefer authoritative winners array returned by backend (sorted by winnerRank)
  const winnersFromBackend =
    Array.isArray(event.winners) && event.winners.length ? event.winners : null;
  const winners = winnersFromBackend
    ? winnersFromBackend
    : (event.registrations || []).filter((r) => r.isWinner);

  // For group events, build teams map from full registrations and show only teams that have winners
  let groupedWinners = [];
  if (event.event_type === "group") {
    // prefer authoritative teams list from backend if available
    const teamsList =
      Array.isArray(event.teams) && event.teams.length ? event.teams : null;

    // If backend provided a winners payload shaped for teams (members/teamName/teamRank), use it directly
    if (winnersFromBackend && winnersFromBackend.length) {
      // detect team-shaped winner entries
      const first = winnersFromBackend[0];
      if (first && (first.members || first.teamName || first.teamId)) {
        groupedWinners = winnersFromBackend
          .map((w) => ({
            teamId: w.teamId || (w._id ? w._id.toString() : undefined) || null,
            teamName: w.teamName || w.name || w.team?.name || "Team",
            members: w.members || w.registrations || [],
            teamRank: w.teamRank ?? w.winnerRank ?? null,
          }))
          .sort((a, b) => (a.teamRank ?? Infinity) - (b.teamRank ?? Infinity));
        // we already have grouped winners from backend, skip fallback logic
      }
    }

    // build registrations by team id for quick lookup
    const regsByTeam = new Map();
    for (const reg of event.registrations || []) {
      const rawId =
        reg.teamId ||
        reg.team?._id ||
        reg.team?.id ||
        reg.groupId ||
        reg.group?._id ||
        null;
      const teamIdStr = rawId
        ? rawId._id
          ? rawId._id.toString()
          : rawId.toString()
        : `solo-${reg._id || reg.id || Math.random().toString(36).slice(2, 8)}`;
      if (!regsByTeam.has(teamIdStr)) regsByTeam.set(teamIdStr, []);
      regsByTeam.get(teamIdStr).push(reg);
    }

    if (teamsList && groupedWinners.length === 0) {
      // Create grouped winners from backend teams, using registrations to detect winners and ranks
      groupedWinners = teamsList
        .map((team) => {
          const tid = team._id ? team._id.toString() : team._id;
          const regs = regsByTeam.get(tid) || [];
          // respect backend winners list if present
          const hasWinner =
            regs.some((r) => r.isWinner) ||
            (winnersFromBackend &&
              winnersFromBackend.some((w) => {
                const wid = w._id || w.id || w.registrationId || null;
                return (
                  wid &&
                  regs.some(
                    (rr) =>
                      (rr._id || rr.id || rr.registrationId)?.toString() ===
                      (wid.toString ? wid.toString() : wid)
                  )
                );
              }));
          if (!hasWinner) return null;
          const ranks = regs
            .map((r) => r.winnerRank || r.rank)
            .filter((r) => r != null);
          const teamRank = ranks.length ? Math.min(...ranks) : null;
          // Prefer authoritative registration records when available (they contain rollNum),
          // fall back to backend team.members if registrations aren't present
          const members = regs.length
            ? regs.map((r) => ({
                name: r.user?.name || r.userName || r.name || "Unknown",
                email: r.user?.email || r.userEmail || "",
                rollNum:
                  r.rollNum ||
                  r.roll ||
                  r.rollNo ||
                  r.rollNumber ||
                  r.user?.rollNum ||
                  r.user?.roll ||
                  r.user?.rollNo ||
                  r.user?.rollNumber ||
                  undefined,
              }))
            : team.members && team.members.length
            ? team.members.map((m) => ({
                name: m.name || m.user?.name || "Unknown",
                email: m.email || m.user?.email || "",
                rollNum:
                  m.rollNum ||
                  m.roll ||
                  m.rollNo ||
                  m.rollNumber ||
                  m.user?.rollNum ||
                  m.user?.roll ||
                  m.user?.rollNo ||
                  m.user?.rollNumber ||
                  undefined,
              }))
            : [];
          return {
            teamId: tid,
            teamName: team.teamName || team.name || `Team`,
            members,
            teamRank,
          };
        })
        .filter(Boolean)
        .sort((a, b) => (a.teamRank ?? Infinity) - (b.teamRank ?? Infinity));
    } else {
      // fallback to previous registration-based grouping
      const teams = new Map();
      for (const reg of event.registrations || []) {
        const teamId =
          reg.teamId ||
          reg.team?.id ||
          reg.team?._id ||
          reg.groupId ||
          reg.group?._id ||
          null;
        const teamName =
          reg.teamName ||
          reg.team?.name ||
          reg.team?.teamName ||
          reg.groupName ||
          reg.group?.name ||
          null;
        const key =
          teamId ||
          `solo-${reg._id || reg.id || Math.random().toString(36).slice(2, 8)}`;
        if (!teams.has(key))
          teams.set(key, {
            teamId: teamId || null,
            teamName: teamName || null,
            members: [],
          });
        teams.get(key).members.push(reg);
      }
      groupedWinners = Array.from(teams.values())
        .filter((t) => t.members.some((m) => m.isWinner))
        .map((t) => {
          const ranks = t.members
            .map((m) => m.winnerRank || m.rank)
            .filter((r) => r != null);
          const teamRank = ranks.length ? Math.min(...ranks) : null;
          let resolvedName = t.teamName;
          try {
            const list = event.teams || event.groups || event.teamList;
            if (!resolvedName && Array.isArray(list)) {
              const found = list.find((x) => {
                const tid = x._id || x.id || x.teamId || x.team_id || x.team;
                return tid == t.teamId;
              });
              if (found)
                resolvedName =
                  found.name || found.teamName || found.displayName || null;
            }
          } catch {
            // ignore resolution errors
          }
          const teamNameFinal =
            resolvedName ||
            (t.teamId
              ? typeof t.teamId === "string" && t.teamId.length > 8
                ? t.teamId.slice(0, 8)
                : t.teamId
              : "Team");
          return { ...t, teamName: teamNameFinal, teamRank };
        })
        .sort((a, b) => (a.teamRank ?? Infinity) - (b.teamRank ?? Infinity));
    }
  }

  // Build grouped registrations for display (all teams, prefer backend teams payload)
  let groupedRegistrations = [];
  try {
    console.log("ACTUALLL TEAMS: ", event.teams);
    const teamsList =
      Array.isArray(event.teams) && event.teams.length ? event.teams : null;

    // build registrations by team id
    const regsByTeam = new Map();
    for (const reg of event.registrations || []) {
      const rawId =
        reg.teamId ||
        reg.team?._id ||
        reg.team?.id ||
        reg.groupId ||
        reg.group?._id ||
        null;
      const teamIdStr = rawId
        ? rawId._id
          ? rawId._id.toString()
          : rawId.toString()
        : `solo-${reg._id || reg.id || Math.random().toString(36).slice(2, 8)}`;
      if (!regsByTeam.has(teamIdStr)) regsByTeam.set(teamIdStr, []);
      regsByTeam.get(teamIdStr).push(reg);
    }

    if (teamsList) {
      groupedRegistrations = teamsList.map((team) => {
        const tid = team._id ? team._id.toString() : team._id;
        const regs = regsByTeam.get(tid) || [];
        console.log("TEAMMMM: ", team);
        // Prefer registration records for members (they include roll numbers),
        // otherwise use backend team.members if present
        const members = regs.length
          ? regs.map((r) => ({
              name: r.user?.name || r.userName || r.name || "Unknown",
              email: r.user?.email || r.userEmail || "",
              dept: r.user?.dept || r.userDept || "-",
              year: r.user?.year || r.userYear || "-",
              rollNum:
                r.rollNum ||
                r.roll ||
                r.rollNo ||
                r.rollNumber ||
                r.user?.rollNum ||
                r.user?.roll ||
                r.user?.rollNo ||
                r.user?.rollNumber ||
                undefined,
            }))
          : team.members && team.members.length
          ? team.members.map((m) => ({
              name: m.name || m.user?.name || "Unknown",
              email: m.email || m.user?.email || "",
              dept: m.dept || m.user?.dept || "-",
              year: m.year || m.user?.year || "-",
              rollNum:
                m.rollNum ||
                m.roll ||
                m.rollNo ||
                m.rollNumber ||
                m.user?.rollNum ||
                m.user?.roll ||
                m.user?.rollNo ||
                m.user?.rollNumber ||
                undefined,
            }))
          : [];
        return {
          teamId: tid,
          teamName: team.teamName || team.name || `Team`,
          members,
          memberCount: members.length,
        };
      });
      // include any solo/ungrouped registrations not present in teamsList
      for (const [key, regs] of regsByTeam.entries()) {
        if (teamsList.find((t) => (t._id ? t._id.toString() : t._id) === key))
          continue;
        const members = regs.map((r) => ({
          name: r.user?.name || r.userName || r.name || "Unknown",
          email: r.user?.email || r.userEmail || "",
          dept: r.user?.dept || r.userDept || "-",
          year: r.user?.year || r.userYear || "-",
          rollNum:
            r.rollNum ||
            r.roll ||
            r.rollNo ||
            r.rollNumber ||
            r.user?.rollNum ||
            r.user?.roll ||
            r.user?.rollNo ||
            r.user?.rollNumber ||
            undefined,
        }));
        groupedRegistrations.push({
          teamId: key,
          teamName: regs[0]?.teamName || `Team`,
          members,
          memberCount: members.length,
        });
      }
    } else {
      // fallback to registration-based grouping
      const teamsMap = new Map();
      for (const reg of event.registrations || []) {
        const teamId =
          reg.teamId ||
          reg.team?.id ||
          reg.team?._id ||
          reg.groupId ||
          reg.group?._id ||
          null;
        const teamName =
          reg.teamName ||
          reg.team?.name ||
          reg.team?.teamName ||
          reg.groupName ||
          reg.group?.name ||
          null;
        const key =
          teamId ||
          `solo-${reg._id || reg.id || Math.random().toString(36).slice(2, 8)}`;
        if (!teamsMap.has(key))
          teamsMap.set(key, {
            teamId: teamId || null,
            teamName: teamName || null,
            members: [],
          });
        teamsMap.get(key).members.push(reg);
      }

      groupedRegistrations = Array.from(teamsMap.values()).map((t) => {
        let resolvedName = t.teamName;
        try {
          const list = event.teams || event.groups || event.teamList;
          if (!resolvedName && Array.isArray(list)) {
            const found = list.find((x) => {
              const tid = x._id || x.id || x.teamId || x.team_id || x.team;
              return tid == t.teamId;
            });
            if (found)
              resolvedName =
                found.name || found.teamName || found.displayName || null;
          }
        } catch {
          // ignore resolution errors
        }
        const teamNameFinal =
          resolvedName ||
          (t.teamId
            ? typeof t.teamId === "string" && t.teamId.length > 8
              ? t.teamId.slice(0, 8)
              : t.teamId
            : "Team");
        const members = t.members.map((reg) => ({
          name: reg.user?.name || reg.userName || reg.name || "Unknown",
          email: reg.user?.email || reg.userEmail || "",
          dept: reg.user?.dept || reg.userDept || "-",
          year: reg.user?.year || reg.userYear || "-",
          rollNum:
            reg.rollNum ||
            reg.roll ||
            reg.rollNo ||
            reg.rollNumber ||
            reg.user?.rollNum ||
            reg.user?.roll ||
            reg.user?.rollNo ||
            reg.user?.rollNumber ||
            undefined,
        }));
        return {
          ...t,
          teamName: teamNameFinal,
          members,
          memberCount: members.length,
        };
      });
    }
  } catch {
    // fallback silently on grouping errors
    groupedRegistrations = [];
  }

  // Utility: CSV escaping and download
  const escapeCSV = (val) => {
    if (val == null) return "";
    const s = String(val);
    if (s.includes('"') || s.includes(",") || s.includes("\n")) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };

  // normalize roll number from different shapes
  const resolveRoll = (obj) => {
    console.log("OUTPUITTTTTT: ", obj);
    if (!obj) return "";
    return (
      obj.rollNumber ||
      obj.rollNo ||
      obj.rollNum ||
      obj.roll ||
      (obj.user &&
        (obj.user.rollNumber ||
          obj.user.rollNo ||
          obj.user.rollNum ||
          obj.user.roll)) ||
      ""
    );
  };

  // Robust field resolvers for exports (handle many shapes)
  const resolveName = (obj) => {
    if (!obj) return "";
    return (
      obj.name ||
      obj.userName ||
      obj.user?.name ||
      obj.leader?.name ||
      obj.userId?.name ||
      ""
    );
  };

  const resolveEmail = (obj) => {
    if (!obj) return "";
    return (
      obj.email || obj.userEmail || obj.user?.email || obj.leader?.email || ""
    );
  };

  const resolveDept = (obj) => {
    if (!obj) return "-";
    return (
      obj.dept || obj.userDept || obj.user?.dept || obj.leader?.dept || "-"
    );
  };

  const resolveYear = (obj) => {
    if (!obj) return "-";
    return (
      obj.year || obj.userYear || obj.user?.year || obj.leader?.year || "-"
    );
  };

  const resolveTeamName = (team) => {
    if (!team) return "";
    return team.teamName || team.name || team.groupName || "";
  };

  const resolveWinnerRank = (w) => {
    if (!w) return null;
    return w.winnerRank ?? w.rank ?? w.teamRank ?? null;
  };

  const downloadCSV = (filename, rows) => {
    const csv = rows.map((r) => r.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export winners (CSV)
  const exportWinnersCSV = () => {
    if (event.event_type === "group") {
      const header = [
        "Team Name",
        "Rank",
        "Member Name",
        "Email",
        "Dept",
        "Year",
        "Roll Number",
      ];
      const rows = [header];
      groupedWinners.forEach((g) => {
        const teamName = resolveTeamName(g) || "";
        const teamRank = resolveWinnerRank(g) ?? "";
        (g.members || []).forEach((m) => {
          rows.push([
            teamName,
            teamRank,
            resolveName(m) || resolveName(m.user) || "",
            resolveEmail(m) || resolveEmail(m.user) || "",
            resolveDept(m) || resolveDept(m.user) || "-",
            resolveYear(m) || resolveYear(m.user) || "-",
            resolveRoll(m) || "",
          ]);
        });
      });
      downloadCSV(`${event.name || "winners"}-winners.csv`, rows);
    } else {
      const header = ["Rank", "Name", "Email", "Dept", "Year", "Roll Number"];
      const rows = [header];
      winners
        .slice()
        .sort(
          (a, b) =>
            (resolveWinnerRank(a) ?? Infinity) -
            (resolveWinnerRank(b) ?? Infinity)
        )
        .forEach((w) => {
          rows.push([
            resolveWinnerRank(w) ?? "",
            resolveName(w) || resolveName(w.user) || "",
            resolveEmail(w) || resolveEmail(w.user) || "",
            resolveDept(w) || resolveDept(w.user) || "-",
            resolveYear(w) || resolveYear(w.user) || "-",
            resolveRoll(w) || "",
          ]);
        });
      downloadCSV(`${event.name || "winners"}-winners.csv`, rows);
    }
  };

  // Export registrations (CSV)
  const exportRegistrationsCSV = () => {
    if (event.event_type === "group") {
      const header = [
        "Team Name",
        "Rank",
        "Member Name",
        "Email",
        "Dept",
        "Year",
        "Roll Number",
      ];
      const rows = [header];
      groupedRegistrations.forEach((team) => {
        // apply same filter as UI
        const members = (team.members || []).filter((reg) => {
          const q = registrationSearch.toLowerCase();
          if (!q) return true;
          return (
            (resolveName(reg) || resolveName(reg.user) || "")
              .toLowerCase()
              .includes(q) ||
            (resolveEmail(reg) || resolveEmail(reg.user) || "")
              .toLowerCase()
              .includes(q) ||
            (resolveDept(reg) || resolveDept(reg.user) || "")
              .toLowerCase()
              .includes(q) ||
            String(resolveYear(reg) || resolveYear(reg.user) || "").includes(
              q
            ) ||
            (resolveTeamName(team) || "").toLowerCase().includes(q)
          );
        });
        // determine a team-level rank if any member has a rank
        const memberRanks = (members || [])
          .map((mm) => resolveWinnerRank(mm))
          .filter((r) => r != null);
        const teamRank = memberRanks.length ? Math.min(...memberRanks) : "";
        members.forEach((m) =>
          rows.push([
            resolveTeamName(team) || "",
            teamRank || resolveWinnerRank(m) || "",
            resolveName(m) || resolveName(m.user) || "",
            resolveEmail(m) || resolveEmail(m.user) || "",
            resolveDept(m) || resolveDept(m.user) || "-",
            resolveYear(m) || resolveYear(m.user) || "-",
            resolveRoll(m) || (m.teamId ? "" : ""),
          ])
        );
      });
      downloadCSV(`${event.name || "registrations"}-registrations.csv`, rows);
    } else {
      const header = ["Name", "Email", "Dept", "Year", "Roll Number/Team"];
      const rows = [header];
      (event.registrations || [])
        .filter((reg) => {
          const q = registrationSearch.toLowerCase();
          if (!q) return true;
          return (
            (resolveName(reg) || resolveName(reg.user) || "")
              .toLowerCase()
              .includes(q) ||
            (resolveEmail(reg) || resolveEmail(reg.user) || "")
              .toLowerCase()
              .includes(q) ||
            (resolveDept(reg) || resolveDept(reg.user) || "")
              .toLowerCase()
              .includes(q) ||
            String(resolveYear(reg) || resolveYear(reg.user) || "").includes(
              q
            ) ||
            (reg.role || "").toLowerCase().includes(q)
          );
        })
        .forEach((reg) => {
          rows.push([
            resolveName(reg) || resolveName(reg.user) || reg.name || "",
            resolveEmail(reg) || resolveEmail(reg.user) || "",
            resolveDept(reg) || resolveDept(reg.user) || "-",
            resolveYear(reg) || resolveYear(reg.user) || "-",
            resolveRoll(reg) || (reg.teamId ? "" : ""),
          ]);
        });
      downloadCSV(`${event.name || "registrations"}-registrations.csv`, rows);
    }
  };

  // Export section to PDF by opening a print window (no dependencies) - user can Save as PDF
  const exportSectionToPDF = (title, tableHtml) => {
    const styles = `
      body { font-family: Arial, Helvetica, sans-serif; padding: 20px; color: #111 }
      table { border-collapse: collapse; width: 100%; }
      th, td { border: 1px solid #ddd; padding: 8px; }
      th { background: #f3f4f6; font-weight: 600; }
      .title { margin-bottom: 12px; font-size: 18px; font-weight: 700; }
    `;
    const w = window.open("", "_blank");
    if (!w) return alert("Popup blocked - allow popups to print/download PDF");
    w.document.write(
      `<!doctype html><html><head><title>${title}</title><style>${styles}</style></head><body><div class="title">${title}</div>${tableHtml}</body></html>`
    );
    w.document.close();
    w.focus();
    // give browser a moment to render
    setTimeout(() => {
      w.print();
      // don't auto-close immediately; leave to user
    }, 250);
  };

  const exportWinnersPDF = () => {
    if (event.event_type === "group") {
      // build rows per member
      const rows = groupedWinners
        .flatMap((g) => {
          const teamName = resolveTeamName(g) || g.teamName || "";
          const teamRank = g.teamRank ?? "";
          return (g.members || []).map(
            (m) =>
              `<tr><td>${teamName}</td><td>${teamRank}</td><td>${
                m.name || m.user?.name || resolveName(m) || ""
              }</td><td>${
                m.email || m.user?.email || resolveEmail(m) || ""
              }</td><td>${
                m.dept || m.user?.dept || resolveDept(m) || "-"
              }</td><td>${
                m.year || m.user?.year || resolveYear(m) || "-"
              }</td><td>${resolveRoll(m) || ""}</td></tr>`
          );
        })
        .join("");
      const table = `<table><thead><tr><th>Team Name</th><th>Rank</th><th>Member Name</th><th>Email</th><th>Dept</th><th>Year</th><th>Roll Number</th></tr></thead><tbody>${rows}</tbody></table>`;
      exportSectionToPDF(`${event.name} - Winners`, table);
    } else {
      const rows = winners
        .slice()
        .sort((a, b) => (a.winnerRank ?? Infinity) - (b.winnerRank ?? Infinity))
        .map(
          (w) =>
            `<tr><td>${w.winnerRank ?? ""}</td><td>${
              w.userName || w.user?.name || ""
            }</td><td>${w.userEmail || w.user?.email || ""}</td><td>${
              w.userDept || w.user?.dept || ""
            }</td><td>${w.userYear || w.user?.year || ""}</td><td>${
              resolveRoll(w) || ""
            }</td></tr>`
        )
        .join("");
      const table = `<table><thead><tr><th>Rank</th><th>Name</th><th>Email</th><th>Dept</th><th>Year</th><th>Roll Number</th></tr></thead><tbody>${rows}</tbody></table>`;
      exportSectionToPDF(`${event.name} - Winners`, table);
    }
  };

  const exportRegistrationsPDF = () => {
    if (event.event_type === "group") {
      const rows = groupedRegistrations
        .flatMap((team) => {
          // apply UI filter
          const members = (team.members || []).filter((reg) => {
            const q = registrationSearch.toLowerCase();
            if (!q) return true;
            return (
              (reg.name || reg.user?.name || reg.userName || "")
                .toLowerCase()
                .includes(q) ||
              (reg.email || reg.user?.email || reg.userEmail || "")
                .toLowerCase()
                .includes(q) ||
              (reg.dept || reg.user?.dept || reg.userDept || "")
                .toLowerCase()
                .includes(q) ||
              String(reg.year || reg.user?.year || reg.userYear || "").includes(
                q
              ) ||
              (team.teamName || "").toLowerCase().includes(q)
            );
          });
          return members.map(
            (m) =>
              `<tr><td>${team.teamName}</td><td>${
                m.name || m.user?.name || ""
              }</td><td>${m.email || m.user?.email || ""}</td><td>${
                m.dept || m.user?.dept || ""
              }</td><td>${m.year || m.user?.year || ""}</td><td>${
                resolveRoll(m) || ""
              }</td></tr>`
          );
        })
        .join("");
      const table = `<table><thead><tr><th>Team</th><th>Name</th><th>Email</th><th>Dept</th><th>Year</th><th>Roll Number</th></tr></thead><tbody>${rows}</tbody></table>`;
      exportSectionToPDF(`${event.name} - Registrations`, table);
    } else {
      const rows = (event.registrations || [])
        .filter((reg) => {
          const q = registrationSearch.toLowerCase();
          if (!q) return true;
          return (
            (reg.userName || reg.user?.name || "").toLowerCase().includes(q) ||
            (reg.userEmail || reg.user?.email || "")
              .toLowerCase()
              .includes(q) ||
            (reg.userDept || reg.user?.dept || "").toLowerCase().includes(q) ||
            String(
              reg.userYear || reg.user?.year || reg.userYear || ""
            ).includes(q) ||
            (reg.role || "").toLowerCase().includes(q)
          );
        })
        .map((r) => {
          const team = resolveTeamName(r) || r.teamName || "";
          return `<tr><td>${team}</td><td>${
            r.userName || r.user?.name || ""
          }</td><td>${r.userEmail || r.user?.email || ""}</td><td>${
            r.userDept || r.user?.dept || ""
          }</td><td>${r.userYear || r.user?.year || ""}</td><td>${
            resolveRoll(r) || ""
          }</td></tr>`;
        })
        .join("");
      const table = `<table><thead><tr><th>Team</th><th>Name</th><th>Email</th><th>Dept</th><th>Year</th><th>Roll Number/Team</th></tr></thead><tbody>${rows}</tbody></table>`;
      exportSectionToPDF(`${event.name} - Registrations`, table);
    }
  };

  return (
    <div
      className={`min-h-screen p-6 ${
        theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">{event.name}</h2>
            <p className="text-sm text-gray-400">Event ID: {event.event_id}</p>
          </div>
          <div>
            <button
              onClick={() => navigate(-1)}
              className={`px-3 py-1 rounded ${
                theme === "dark"
                  ? "bg-gray-800 text-white"
                  : "bg-gray-200 text-gray-800"
              } text-sm`}>
              Back
            </button>
          </div>
        </div>

        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold">Winners</h3>
            <div className="flex gap-2">
              <button
                onClick={exportWinnersCSV}
                className={`px-3 py-1 rounded text-sm ${
                  theme === "dark"
                    ? "bg-gray-700 text-white"
                    : "bg-blue-600 text-white"
                }`}>
                Download CSV
              </button>
              <button
                onClick={exportWinnersPDF}
                className={`px-3 py-1 rounded text-sm ${
                  theme === "dark"
                    ? "bg-gray-700 text-white"
                    : "bg-gray-200 text-gray-800"
                }`}>
                Download PDF
              </button>
            </div>
          </div>
          {winners.length === 0 ? (
            <div
              className={`text-sm p-3 rounded-md border ${
                theme === "dark"
                  ? "text-gray-300 border-gray-700 bg-gray-900"
                  : "text-gray-600 border-gray-100 bg-white"
              }`}>
              Winners not decided yet.
            </div>
          ) : event.event_type === "group" ? (
            <div className="rounded-md overflow-hidden">
              <div
                className={`rounded-lg shadow-sm overflow-x-auto ${
                  theme === "dark"
                    ? "bg-gray-800 border border-gray-700"
                    : "bg-white border border-gray-100"
                }`}>
                <table
                  className={`min-w-full divide-y ${
                    theme === "dark" ? "divide-gray-700" : "divide-gray-200"
                  }`}>
                  <thead
                    className={theme === "dark" ? "bg-gray-700" : "bg-gray-50"}>
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Team Name
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Rank
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Member Name
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Email
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    className={`${
                      theme === "dark" ? "bg-gray-800" : "bg-white"
                    }`}>
                    {groupedWinners.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-3 py-3 text-sm text-gray-400">
                          No winning teams found.
                        </td>
                      </tr>
                    )}
                    {groupedWinners.map((g, tIdx) => {
                      const members = g.members || [];
                      if (members.length === 0) {
                        return (
                          <tr
                            key={`team-${tIdx}`}
                            className={
                              tIdx % 2 === 0
                                ? theme === "dark"
                                  ? "bg-gray-800"
                                  : "bg-white"
                                : theme === "dark"
                                ? "bg-gray-900"
                                : "bg-gray-50"
                            }>
                            <td
                              className={`px-3 py-2 whitespace-nowrap text-sm ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}>
                              {g.teamName}
                            </td>
                            <td
                              className={`px-3 py-2 whitespace-nowrap text-sm ${
                                theme === "dark"
                                  ? "text-gray-300"
                                  : "text-gray-600"
                              }`}>
                              {g.teamRank ?? "-"}
                            </td>
                            <td
                              className={`px-3 py-2 whitespace-nowrap text-sm ${
                                theme === "dark"
                                  ? "text-gray-300"
                                  : "text-gray-600"
                              }`}>
                              -
                            </td>
                            <td
                              className={`px-3 py-2 whitespace-nowrap text-sm ${
                                theme === "dark"
                                  ? "text-gray-300"
                                  : "text-gray-600"
                              }`}>
                              -
                            </td>
                          </tr>
                        );
                      }

                      return members.map((m, idx) => (
                        <tr
                          key={`${tIdx}-${idx}`}
                          className={
                            (tIdx + idx) % 2 === 0
                              ? theme === "dark"
                                ? "bg-gray-800"
                                : "bg-white"
                              : theme === "dark"
                              ? "bg-gray-900"
                              : "bg-gray-50"
                          }>
                          {idx === 0 && (
                            <td
                              rowSpan={members.length}
                              className={`px-3 py-2 align-top whitespace-nowrap text-sm font-semibold ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}
                              style={{ verticalAlign: "top" }}>
                              {g.teamName}
                            </td>
                          )}
                          {idx === 0 && (
                            <td
                              rowSpan={members.length}
                              className="px-3 py-2 align-top whitespace-nowrap text-sm text-gray-600 dark:text-gray-300"
                              style={{ verticalAlign: "top" }}>
                              {g.teamRank ?? "-"}
                            </td>
                          )}
                          <td
                            className={`px-3 py-2 whitespace-nowrap text-sm ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}>
                            {m.name || m.user?.name || m.userName || "Unknown"}
                          </td>
                          <td
                            className={`px-3 py-2 whitespace-nowrap text-sm ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-600"
                            }`}>
                            {m.email || m.user?.email || m.userEmail || ""}
                          </td>
                        </tr>
                      ));
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <ol className="space-y-2">
              {winners
                .slice()
                .sort(
                  (a, b) =>
                    (a.winnerRank ?? Infinity) - (b.winnerRank ?? Infinity)
                )
                .map((w, i) => (
                  <li
                    key={i}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      theme === "dark"
                        ? "bg-gray-800 border border-gray-700"
                        : "bg-white border border-gray-100"
                    }`}>
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                          theme === "dark"
                            ? "bg-gray-700 text-white"
                            : "bg-blue-50 text-blue-600"
                        }`}>
                        {w.winnerRank ?? i + 1}
                      </div>
                      <div>
                        <div className="font-medium">
                          {w.userName || w.user?.name || w.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {w.userEmail || w.user?.email}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">Solo</div>
                  </li>
                ))}
            </ol>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold">Registrations</h3>
            <div className="flex gap-2">
              <button
                onClick={exportRegistrationsCSV}
                className={`px-3 py-1 rounded text-sm ${
                  theme === "dark"
                    ? "bg-gray-700 text-white"
                    : "bg-blue-600 text-white"
                }`}>
                Download CSV
              </button>
              <button
                onClick={exportRegistrationsPDF}
                className={`px-3 py-1 rounded text-sm ${
                  theme === "dark"
                    ? "bg-gray-700 text-white"
                    : "bg-gray-200 text-gray-800"
                }`}>
                Download PDF
              </button>
            </div>
          </div>
          {/* Search/filter input for registrations */}
          <div className="mb-4 max-w-md">
            <input
              type="text"
              placeholder="Search by name, email, dept, year, or team..."
              value={registrationSearch}
              onChange={(e) => setRegistrationSearch(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                theme === "dark"
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
              }`}
            />
          </div>
          {event.event_type === "group" ? (
            <div className="rounded-lg shadow-sm border overflow-x-auto mb-4">
              <table
                className={`min-w-full divide-y ${
                  theme === "dark" ? "divide-gray-700" : "divide-gray-200"
                }`}>
                <thead
                  className={theme === "dark" ? "bg-gray-700" : "bg-gray-50"}>
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Team Name
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Member Name
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Email
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Dept
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Year
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      Roll Number
                    </th>
                  </tr>
                </thead>
                <tbody
                  className={`${
                    theme === "dark" ? "bg-gray-800" : "bg-white"
                  }`}>
                  {groupedRegistrations.flatMap((team, tIdx) => {
                    // Filter members by search
                    const filteredMembers = team.members.filter((reg) => {
                      const q = registrationSearch.toLowerCase();
                      console.log("REGISTRATIONS: ", reg);
                      if (!q) return true;
                      return (
                        (reg.user?.name || reg.userName || reg.name || "")
                          .toLowerCase()
                          .includes(q) ||
                        (reg.user?.email || reg.userEmail || reg.email || "")
                          .toLowerCase()
                          .includes(q) ||
                        (reg.user?.dept || reg.userDept || reg.dept || "")
                          .toLowerCase()
                          .includes(q) ||
                        (reg.user?.year || reg.userYear || reg.year || "")
                          .toString()
                          .includes(q) ||
                        (team.teamName || "").toLowerCase().includes(q)
                      );
                    });
                    if (filteredMembers.length === 0) return [];
                    return filteredMembers.map((reg, i) => (
                      <tr
                        key={`${tIdx}-${i}`}
                        className={
                          (tIdx + i) % 2 === 0
                            ? theme === "dark"
                              ? "bg-gray-800"
                              : "bg-white"
                            : theme === "dark"
                            ? "bg-gray-900"
                            : "bg-gray-50"
                        }>
                        {i === 0 && (
                          <td
                            rowSpan={filteredMembers.length}
                            className={`px-3 py-2 align-top whitespace-nowrap text-sm font-semibold ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}
                            style={{ verticalAlign: "top" }}>
                            {team.teamName}
                          </td>
                        )}
                        {i !== 0 && null}
                        <td
                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}>
                          {reg.user?.name ||
                            reg.userName ||
                            reg.name ||
                            "Unknown"}
                        </td>
                        <td
                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                            theme === "dark" ? "text-gray-300" : "text-gray-600"
                          }`}>
                          {reg.user?.email || reg.userEmail || reg.email || ""}
                        </td>
                        <td
                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                            theme === "dark" ? "text-gray-300" : "text-gray-600"
                          }`}>
                          {reg.user?.dept || reg.userDept || reg.dept || "-"}
                        </td>
                        <td
                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                            theme === "dark" ? "text-gray-300" : "text-gray-600"
                          }`}>
                          {reg.user?.year || reg.userYear || reg.year || "-"}
                        </td>
                        <td
                          className={`px-3 py-2 whitespace-nowrap text-sm ${
                            theme === "dark" ? "text-gray-300" : "text-gray-600"
                          }`}>
                          {resolveRoll(reg) ||
                            (reg.teamId ? "Team member" : "Individual")}
                        </td>
                      </tr>
                    ));
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div
              className={`rounded-lg shadow-sm border ${
                theme === "dark"
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              }`}>
              <div className="overflow-x-auto">
                <table
                  className={`min-w-full divide-y ${
                    theme === "dark" ? "divide-gray-700" : "divide-gray-200"
                  }`}>
                  <thead
                    className={theme === "dark" ? "bg-gray-700" : "bg-gray-50"}>
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Name
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Email
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Dept
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Year
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Roll Number/Team
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    className={`${
                      theme === "dark" ? "bg-gray-800" : "bg-white"
                    }`}>
                    {(event.registrations || [])
                      .filter((reg) => {
                        const q = registrationSearch.toLowerCase();
                        console.log("REGISTRATIONS: ", registrationSearch);
                        if (!q) return true;
                        return (
                          (reg.userName || reg.user?.name || "")
                            .toLowerCase()
                            .includes(q) ||
                          (reg.userEmail || reg.user?.email || "")
                            .toLowerCase()
                            .includes(q) ||
                          (reg.userDept || reg.user?.dept || "")
                            .toLowerCase()
                            .includes(q) ||
                          (reg.userYear || reg.user?.year || "")
                            .toString()
                            .includes(q) ||
                          (reg.role || "").toLowerCase().includes(q) ||
                          (resolveRoll(reg) || "").toLowerCase().includes(q)
                        );
                      })
                      .map((reg, idx) => (
                        <tr
                          key={idx}
                          className={
                            idx % 2 === 0
                              ? theme === "dark"
                                ? "bg-gray-800"
                                : "bg-white"
                              : theme === "dark"
                              ? "bg-gray-900"
                              : "bg-gray-50"
                          }>
                          <td
                            className={`px-3 py-2 whitespace-nowrap text-sm ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}>
                            {reg.userName || reg.user?.name || "Unknown"}
                          </td>
                          <td
                            className={`px-3 py-2 whitespace-nowrap text-sm ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-600"
                            }`}>
                            {reg.userEmail || reg.user?.email || "Unknown"}
                          </td>
                          <td
                            className={`px-3 py-2 whitespace-nowrap text-sm ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-600"
                            }`}>
                            {reg.userDept || reg.user?.dept || "-"}
                          </td>
                          <td
                            className={`px-3 py-2 whitespace-nowrap text-sm ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-600"
                            }`}>
                            {reg.userYear || reg.user?.year || "-"}
                          </td>
                          <td
                            className={`px-3 py-2 whitespace-nowrap text-sm ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-600"
                            }`}>
                            {resolveRoll(reg)
                              ? resolveRoll(reg)
                              : reg.teamId
                              ? "Team member"
                              : reg.role || "Individual"}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

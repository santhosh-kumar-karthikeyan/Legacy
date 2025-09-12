import React, { useEffect, useRef } from "react";

/**
 * LiveLoginRangoliBackground (opulent edition)
 * - Canvas: gradient sky, morphing rangoli glow, dust orbs, fireflies,
 *   kites, meteors, floating lanterns, parallax color ribbons, cursor sparklers, vignette.
 * - SVG: center mandala, peacock-feather ring, side bead-chains, floral vines,
 *   bottom diya row + kolam border.
 * - Light/Dark aware, respects prefers-reduced-motion.
 */
export default function LiveLoginFestivalBackground({
  theme = "dark",
  intensity = 1,
  spotlight = { xPct: 50, yPct: 42, radius: 400 },
  accent,
}) {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const visibleRef = useRef(true);

  const palette =
    theme === "dark"
      ? {
          bgA: "#0b0d22",
          bgB: "#17142c",
          dust: "rgba(255,255,255,0.08)",
          star: "rgba(255,255,255,0.85)",
          kite: ["#ffb703", "#ff006e", "#8338ec", "#3a86ff"],
          flame: "#ffd166",
          diya: "#ffdea6",
          bead: "#ffd166",
          leaf: "#22c55e",
          ring1: accent || "#9d79ff",
          ring2: "#3dd6ff",
          ring3: "#ff65c3",
          ribbon: ["#8b5cf6", "#22d3ee", "#f43f5e"],
          lantern: "#ffdca8",
        }
      : {
          bgA: "#fff6fb",
          bgB: "#eaf2ff",
          dust: "rgba(0,0,0,0.06)",
          star: "rgba(0,0,0,0.35)",
          kite: ["#e31b54", "#7b2cbf", "#00b4d8", "#ffbf69"],
          flame: "#fca311",
          diya: "#ffe3b3",
          bead: "#eab308",
          leaf: "#16a34a",
          ring1: accent || "#b5179e",
          ring2: "#00b4d8",
          ring3: "#ff7ab6",
          ribbon: ["#b5179e", "#00b4d8", "#ff8fab"],
          lantern: "#ffe5b9",
        };

  // ----------------- CANVAS WORLD -----------------
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d", { alpha: true });

    let w = 0,
      h = 0,
      dpr = Math.min(window.devicePixelRatio || 1, 2);
    let tPrev = 0;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const rand = (a, b) => a + Math.random() * (b - a);

    function resize() {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.floor(w * dpr);
      c.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // actors
    let dust = [];
    let fireflies = [];
    let kites = [];
    let meteors = [];
    let lanterns = [];
    let sparkles = [];
    let mouse = { x: -9999, y: -9999, px: -9999, py: -9999 };

    function initDust() {
      dust = Array.from({ length: Math.floor(50 * intensity) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(18, 42),
        vx: rand(-0.03, 0.03),
        vy: rand(-0.02, 0.02),
      }));
    }
    function initFireflies() {
      fireflies = Array.from({ length: Math.floor(34 * intensity) }, () => ({
        x: Math.random() * w,
        y: Math.random() * (h * 0.7),
        r: rand(0.7, 1.6),
        ph: Math.random() * Math.PI * 2,
        tw: rand(0.8, 1.4),
      }));
    }
    function spawnKite() {
      kites.push({
        x: rand(-40, w + 40),
        y: h + rand(20, 120),
        vx: rand(-0.25, 0.25),
        vy: -rand(0.25, 0.45) * (0.7 + intensity * 0.3),
        sway: rand(0.8, 1.6),
        ph: Math.random() * Math.PI * 2,
        color: palette.kite[Math.floor(Math.random() * palette.kite.length)],
        size: rand(10, 16),
      });
      if (kites.length > 12) kites.shift();
    }
    function spawnMeteor() {
      const ang = rand(-Math.PI * 0.2, -Math.PI * 0.05);
      const spd = rand(4, 6) * (0.8 + intensity * 0.4);
      const len = rand(60, 120);
      const x = rand(w * 0.2, w * 0.95);
      const y = rand(0, h * 0.35);
      meteors.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, len });
      if (meteors.length > 5) meteors.shift();
    }
    function spawnLantern() {
      lanterns.push({
        x: rand(0, w),
        y: h + rand(20, 120),
        vy: rand(0.18, 0.32) * (0.75 + 0.35 * intensity),
        sway: rand(0.3, 0.8),
        phase: rand(0, Math.PI * 2),
        size: rand(9, 16),
        glow: rand(0.18, 0.45),
      });
      if (lanterns.length > 30) lanterns.shift();
    }

    // morphing rangoli glow
    function drawRangoliGlow(t) {
      const cx = (spotlight.xPct / 100) * w;
      const cy = (spotlight.yPct / 100) * h;
      const base = spotlight.radius || 380;

      for (let layer = 0; layer < 3; layer++) {
        const steps = 90;
        const amp = base * (0.12 - layer * 0.02);
        const radius = base * (0.52 + layer * 0.14);
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const n =
            Math.sin(a * (6 + layer) + t * (0.0016 + layer * 0.0005)) * amp +
            Math.sin(a * (11 + layer * 2) - t * (0.0012 + layer * 0.0006)) *
              amp *
              0.5;
          const r = radius + n;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const g = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
        g.addColorStop(0, `${[palette.ring1, palette.ring2, palette.ring3][layer]}33`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fill();
      }
    }

    function drawGradientSky(t) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      const s = Math.sin(t * 0.00025) * 0.06;
      g.addColorStop(clamp(0 + s, 0, 1), palette.bgA);
      g.addColorStop(clamp(1 + s, 0, 1), palette.bgB);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    function drawDust(dt) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const d of dust) {
        d.x += d.vx * dt * 0.06;
        d.y += d.vy * dt * 0.06;
        if (d.x < -60) d.x = w + 60;
        if (d.x > w + 60) d.x = -60;
        if (d.y < -60) d.y = h + 60;
        if (d.y > h + 60) d.y = -60;

        const gr = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
        gr.addColorStop(0, palette.dust);
        gr.addColorStop(1, "transparent");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawFireflies(dt) {
      ctx.save();
      for (const f of fireflies) {
        f.ph += 0.0028 * f.tw * dt;
        const a = 0.35 + 0.65 * Math.abs(Math.sin(f.ph));
        ctx.fillStyle = palette.star.replace(/[\d.]+\)$/g, a.toFixed(2) + ")");
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawKites(dt) {
      for (const k of kites) {
        k.y += k.vy * dt * 0.06;
        k.x += k.vx * dt * 0.06 + Math.sin((k.ph += 0.005 * dt)) * k.sway * 0.04;

        ctx.save();
        ctx.translate(k.x, k.y);
        ctx.fillStyle = k.color;
        ctx.beginPath();
        const s = k.size;
        ctx.moveTo(0, -s);
        ctx.lineTo(s, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(0,0,0,0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-s, 0);
        ctx.lineTo(s, 0);
        ctx.moveTo(0, -s);
        ctx.lineTo(0, s);
        ctx.stroke();

        ctx.strokeStyle = "rgba(0,0,0,0.15)";
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.quadraticCurveTo(-s * 0.4, s * 2.2, -s * 0.1, s * 3);
        ctx.stroke();
        ctx.restore();
      }
      kites = kites.filter((k) => k.y + k.size > -30);
      if (Math.random() < 0.02 * intensity) spawnKite();
    }

    function drawMeteors(dt) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const m of meteors) {
        m.x += m.vx * dt * 0.06;
        m.y += m.vy * dt * 0.06;
        m.life *= 0.985;

        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 2, m.y - m.vy * 2);
        grad.addColorStop(0, palette.star);
        grad.addColorStop(1, "transparent");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 0.9, m.y - m.vy * 0.9);
        ctx.stroke();

        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 0.3 - m.len * 0.1, m.y - m.vy * 0.3 - m.len * 0.05);
        ctx.stroke();
      }
      meteors = meteors.filter((m) => m.life > 0.1);
      if (Math.random() < 0.005 * intensity) spawnMeteor();
      ctx.restore();
    }

    function drawLanterns(dt) {
      for (const l of lanterns) {
        l.y -= l.vy * dt * 0.06;
        l.phase += 0.004 * dt;
        l.x += Math.sin(l.phase) * l.sway * 0.35;

        const grd = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.size * 3);
        grd.addColorStop(0, palette.lantern);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.size * (2 + l.glow), 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.lantern;
        const wLan = l.size * 1.1;
        const hLan = l.size * 1.6;
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(l.x - wLan / 2, l.y - hLan / 2, wLan, hLan, l.size * 0.25);
          ctx.fill();
        } else {
          ctx.fillRect(l.x - wLan / 2, l.y - hLan / 2, wLan, hLan);
        }
      }
      lanterns = lanterns.filter((l) => l.y + l.size * 2 > -20);
      if (Math.random() < 0.02 * intensity) spawnLantern();
    }

    // parallax color ribbons (noise-like sweep)
    function drawRibbons(t) {
      if (reduceMotion) return;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rows = 3;
      for (let r = 0; r < rows; r++) {
        const baseY = h * (0.2 + r * 0.18);
        const amp = 24 + r * 6;
        const thick = 1.6 + r * 0.3;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const y =
            baseY +
            Math.sin(x * 0.01 + t * (0.0012 + r * 0.0004)) * amp +
            Math.sin(x * 0.024 - t * (0.0008 + r * 0.0003)) * (amp * 0.35);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineWidth = thick;
        ctx.strokeStyle = (palette.ribbon[r % palette.ribbon.length]) + "55";
        ctx.stroke();
      }
      ctx.restore();
    }

    // cursor sparklers
    function drawSparkles() {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const s of sparkles) {
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.98;
        s.vy *= 0.98;
        s.life -= 1;
        const a = Math.max(0, s.life / s.max);
        ctx.fillStyle = s.color + Math.floor(a * 255).toString(16).padStart(2, "0");
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * a, 0, Math.PI * 2);
        ctx.fill();
      }
      sparkles = sparkles.filter((s) => s.life > 0);
      ctx.restore();
    }

    function vignette() {
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7);
      g.addColorStop(0, "transparent");
      g.addColorStop(1, theme === "dark" ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.15)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    function loop(now) {
      const dt = Math.min(32, Math.max(8, now - (tPrev || now)));
      tPrev = now;

      drawGradientSky(now);
      drawRangoliGlow(now);

      if (visibleRef.current) {
        drawRibbons(now);
        drawDust(dt);
        drawFireflies(dt);
        drawLanterns(dt);
        drawKites(dt);
        drawMeteors(dt);
        drawSparkles();
      } else {
        drawDust(0);
        drawFireflies(0);
      }

      vignette();
      rafRef.current = requestAnimationFrame(loop);
    }

    // boot
    resize();
    initDust();
    initFireflies();
    for (let i = 0; i < 3; i++) spawnKite();
    for (let i = 0; i < 10 * intensity; i++) spawnLantern();

    window.addEventListener("resize", resize);
    const vis = () => (visibleRef.current = document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);

    // interactions
    const onMove = (e) => {
      const rect = c.getBoundingClientRect();
      const x = ((e.clientX - rect.left) * c.width) / rect.width / dpr;
      const y = ((e.clientY - rect.top) * c.height) / rect.height / dpr;
      if (mouse.px !== -9999) {
        const vx = (x - mouse.px) * 0.25;
        const vy = (y - mouse.py) * 0.25;
        // spawn small sparkle trail
        for (let i = 0; i < 2; i++) {
          sparkles.push({
            x,
            y,
            vx: vx * rand(0.6, 0.9),
            vy: vy * rand(0.6, 0.9),
            r: rand(0.8, 1.6),
            life: rand(30, 60),
            max: 60,
            color: palette.ribbon[Math.floor(Math.random() * palette.ribbon.length)],
          });
        }
        if (sparkles.length > 400) sparkles = sparkles.slice(-400);
      }
      mouse = { x, y, px: x, py: y };
    };
    const onLeave = () => (mouse = { x: -9999, y: -9999, px: -9999, py: -9999 });
    c.addEventListener("pointermove", onMove);
    c.addEventListener("pointerleave", onLeave);

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", vis);
      c.removeEventListener("pointermove", onMove);
      c.removeEventListener("pointerleave", onLeave);
    };
  }, [theme, intensity, spotlight, palette]);

  // spotlight (soft) behind card
  const spotX = `${clamp(spotlight.xPct ?? 50, 0, 100)}%`;
  const spotY = `${clamp(spotlight.yPct ?? 42, 0, 100)}%`;
  const spotR = spotlight.radius ?? 400;

  return (
    <>
      {/* Canvas layers */}
      <canvas ref={canvasRef} className="fixed inset-0 -z-10 w-full h-full" aria-hidden="true" />

      {/* Spotlight */}
      <div
        className="fixed inset-0 -z-10"
        aria-hidden="true"
        style={{
          background: `radial-gradient(${spotR}px ${spotR}px at ${spotX} ${spotY},
            ${theme === "dark" ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.65)"},
            transparent 65%)`,
        }}
      />

      {/* CENTER MANDALA + PEACOCK RING */}
      <div
        className="pointer-events-none fixed -z-10"
        style={{
          left: spotX,
          top: spotY,
          transform: "translate(-50%, -50%)",
          width: "44vmin",
          height: "44vmin",
          minWidth: 260,
          minHeight: 260,
        }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <g className="mandala-rot">
            {Array.from({ length: 24 }).map((_, i) => {
              const a = (i / 24) * Math.PI * 2;
              const R = 40;
              const x = 50 + Math.cos(a) * R;
              const y = 50 + Math.sin(a) * R;
              return (
                <g key={i} transform={`translate(${x},${y}) rotate(${(a * 180) / Math.PI})`}>
                  <path d="M 0 0 C 3 -3, 7 -3, 10 0 C 7 3, 3 3, 0 0 Z" fill={palette.ring1} opacity="0.6" />
                </g>
              );
            })}
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              const R = 28;
              const x = 50 + Math.cos(a) * R;
              const y = 50 + Math.sin(a) * R;
              return (
                <g key={i} transform={`translate(${x},${y}) rotate(${(a * 180) / Math.PI})`}>
                  <rect x="-3.5" y="-3.5" width="7" height="7" transform="rotate(45)" fill={palette.ring2} opacity="0.5" />
                </g>
              );
            })}
            {Array.from({ length: 36 }).map((_, i) => {
              const a = (i / 36) * Math.PI * 2;
              const R = 17;
              const x = 50 + Math.cos(a) * R;
              const y = 50 + Math.sin(a) * R;
              return <circle key={i} cx={x} cy={y} r="1.1" fill={palette.ring3} opacity="0.8" />;
            })}

            {/* Peacock eyes ring */}
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              const R = 48;
              const x = 50 + Math.cos(a) * R;
              const y = 50 + Math.sin(a) * R;
              return (
                <g key={i} transform={`translate(${x},${y}) rotate(${(a * 180) / Math.PI})`} className="peacock-pulse">
                  <ellipse cx="0" cy="0" rx="4.4" ry="7" fill={palette.leaf} opacity=".35" />
                  <circle cx="0" cy="-1.5" r="2.6" fill={palette.ring2} opacity=".7" />
                  <circle cx="0" cy="-1.5" r="1.2" fill={palette.ring1} />
                </g>
              );
            })}

            {/* core */}
            <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={palette.ring2} stopOpacity="0.6" />
              <stop offset="100%" stopColor={palette.ring1} stopOpacity="0" />
            </radialGradient>
            <circle cx="50" cy="50" r="12" fill="url(#coreGrad)" />
            <circle cx="50" cy="50" r="2.2" fill={palette.ring1} />
          </g>
        </svg>
      </div>

      {/* VINES + CHAINS + DIYAS + KOLAM BORDER */}
      <svg
        className="pointer-events-none fixed inset-0 -z-10 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* top floral vines */}
        <g className="vine-sway">
          <path d="M -5 8 Q 25 0, 55 8 T 115 8" fill="none" stroke={theme === "dark" ? "#ffffff22" : "#00000016"} strokeWidth="0.5" />
          {Array.from({ length: 16 }).map((_, i) => {
            const t = i / 15;
            const x = -5 + 120 * t;
            const y = 8 + Math.sin(t * 6.28) * 1.1;
            return (
              <g key={i} transform={`translate(${x},${y})`}>
                <ellipse cx="0" cy="1.6" rx="1.8" ry="0.9" fill={palette.leaf} opacity=".9" />
                <circle cx="0" cy="3.2" r="1.1" fill={theme === "dark" ? "#f59e0b" : "#d97706"} />
              </g>
            );
          })}
        </g>

        {/* side bead chains (left & right) */}
        <g className="chain-sway">{Array.from({ length: 9 }).map((_, i) => bead(6, 6 + i * 8.5, i === 8, true))}</g>
        <g className="chain-sway-rev">{Array.from({ length: 9 }).map((_, i) => bead(94, 6 + i * 8.5, i === 8, false))}</g>

        {/* bottom diya row */}
        {Array.from({ length: 11 }).map((_, i) => {
          const x = 6 + i * 9.2;
          return (
            <g key={i} transform={`translate(${x}, 92)`} className="flicker">
              <ellipse cx="0" cy="0" rx="3.4" ry="1.6" fill={palette.diya} />
              <path d="M -2.6 0 Q 0 -2.4, 2.6 0 Z" fill={palette.flame} />
              <circle r="3.6" fill={palette.flame + "1f"} />
            </g>
          );
        })}

        {/* kolam border (bottom) */}
        {Array.from({ length: 24 }).map((_, i) => {
          const x = 2 + i * 4.2;
          return (
            <g key={i} transform={`translate(${x}, 98)`} className="kolam-float">
              <rect x="-1.4" y="-1.4" width="2.8" height="2.8" transform="rotate(45)" fill={theme === "dark" ? "#ffffff22" : "#00000015"} />
            </g>
          );
        })}
      </svg>

      <style>{`
        .mandala-rot { animation: mandala 28s linear infinite; }
        @keyframes mandala { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }

        .peacock-pulse { animation: pulse 4.8s ease-in-out infinite; transform-origin: center; }
        @keyframes pulse { 0%,100% { opacity:.8; transform: scale(1) } 50% { opacity:1; transform: scale(1.05) } }

        .vine-sway { transform-origin: 0 0; animation: vine 10s ease-in-out infinite; }
        @keyframes vine { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(0.8deg) } }

        .chain-sway { transform-origin: 6px 6px; animation: sway 8s ease-in-out infinite; }
        .chain-sway-rev { transform-origin: calc(100% - 6px) 6px; animation: swayRev 9s ease-in-out infinite; }
        @keyframes sway { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(1.2deg) } }
        @keyframes swayRev { 0%,100% { transform: rotate(0deg) } 50% { transform: rotate(-1.2deg) } }

        .flicker { animation: flicker 1.8s ease-in-out infinite; }
        @keyframes flicker { 0%,100% { opacity:.7; transform: translateY(0) }
                             50% { opacity:1; transform: translateY(-0.3px) } }

        .kolam-float { animation: kfloat 6s ease-in-out infinite; }
        @keyframes kfloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-0.4px) } }
      `}</style>
    </>
  );

  // helper for bead chain (SVG)
  function bead(x, y, hanger, left) {
    const isDark = theme === "dark";
    return (
      <g transform={`translate(${x}, ${y})`}>
        <circle r="1.4" fill={palette.bead} />
        <line x1="0" y1="1.4" x2="0" y2="7.1" stroke={isDark ? "#ffffff33" : "#00000022"} strokeWidth="0.3" />
        {hanger && (
          <g transform="translate(0,8)">
            {left ? (
              <>
                <path d="M -2 0 Q 0 -3.6, 2 0 Z" fill={palette.bead} />
                <circle cx="0" cy="0.8" r="0.35" fill="#7c5c0a" />
              </>
            ) : (
              <>
                <ellipse cx="0" cy="0" rx="2.2" ry="1.1" fill={palette.diya} />
                <path d="M -1.7 0 Q 0 -1.6, 1.7 0 Z" fill={palette.flame} />
                <circle r="2.7" fill={palette.flame + "22"} />
              </>
            )}
          </g>
        )}
      </g>
    );
  }
}

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

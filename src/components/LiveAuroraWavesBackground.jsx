import React, { useEffect, useRef } from "react";

/**
 * LiveAuroraWavesBackground
 * Festival vibe (not the same as your current one):
 *  - Sky gradient + horizon glow
 *  - Curved STRING LIGHTS with twinkling bulbs
 *  - Floating BALLOONS (gentle sway)
 *  - KITES with ribbon tails drifting diagonally
 *  - POWDER COLOR PUFFS (Holi-like) on click/tap
 *
 * Props:
 *  - theme: "light" | "dark"
 *  - intensity: number (0.5 .. 2 recommended)
 */
export default function LiveAuroraWavesBackground({
  theme = "light",
  intensity = 1,
}) {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const visibleRef = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    let w = 0,
      h = 0,
      dpr = Math.min(window.devicePixelRatio || 1, 2);
    let tPrev = 0;
    let stop = false;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Palettes (distinct from your existing festival bg)
    const palette =
      theme === "dark"
        ? {
            skyTop: "#0a0d1f",
            skyBottom: "#1c1342",
            horizon: "rgba(255,190,140,0.18)",
            cord: "#ffffff22",
            bulbWarm: "#ffd9a3",
            bulbCool: "#98d9ff",
            bulbPink: "#ff9bd3",
            balloon: ["#ff6b6b", "#ffd166", "#4cc9f0", "#b8f2e6", "#c77dff"],
            kiteA: ["#ff9f1c", "#2ec4b6"],
            kiteB: ["#ff595e", "#8ac926"],
            kiteC: ["#6a4c93", "#1982c4"],
            powder: ["#ff7096", "#ffd166", "#70d6ff", "#b8f2e6", "#c77dff"],
            streamer: ["#ffd16622", "#9b5de522", "#00f5d422"],
            star: "rgba(255,255,255,0.25)",
          }
        : {
            skyTop: "#fff7ef",
            skyBottom: "#cfe9ff",
            horizon: "rgba(255,120,160,0.12)",
            cord: "#0000001a",
            bulbWarm: "#ffb703",
            bulbCool: "#457b9d",
            bulbPink: "#e07a9a",
            balloon: ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#8338ec"],
            kiteA: ["#ff7b00", "#00b4d8"],
            kiteB: ["#ef476f", "#06d6a0"],
            kiteC: ["#8338ec", "#ffd166"],
            powder: ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#8338ec"],
            streamer: ["#ffd16622", "#8338ec22", "#06d6a022"],
            star: "rgba(0,0,0,0.18)",
          };

    // Entities
    let stars = [];
    let lights = [];     // curved strings with bulbs
    let balloons = [];
    let kites = [];
    let puffs = [];      // powder color puffs (radial gradients)
    let streamers = [];  // decorative arcs drifting

    // Helpers
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const rand = (a, b) => a + Math.random() * (b - a);

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // --- Initializers -------------------------------------------------------
    function initStars() {
      const n = Math.floor(60 * intensity);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.6,
        r: rand(0.5, 1.2),
        ph: Math.random() * Math.PI * 2,
        sp: rand(0.5, 1.5),
      }));
    }

    function initLights() {
      // Create 2–3 curved strings near the top
      const rows = theme === "dark" ? 3 : 2;
      lights = Array.from({ length: rows }, (_, i) => {
        const y = h * (0.08 + i * 0.06);
        const p0 = { x: -w * 0.05, y: y + rand(-8, 6) };
        const p1 = { x: w * 1.05, y: y + rand(-8, 6) };
        const c = { x: w * (0.5 + rand(-0.15, 0.15)), y: y + rand(18, 36) }; // sag
        const bulbs = [];

        const count = Math.floor(16 + 8 * intensity);
        for (let b = 0; b < count; b++) {
          const t = b / (count - 1);
          const qx = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x;
          const qy = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y;
          const colorIdx = b % 3;
          const color =
            colorIdx === 0 ? palette.bulbWarm : colorIdx === 1 ? palette.bulbCool : palette.bulbPink;
          bulbs.push({
            x: qx,
            y: qy,
            r: rand(2.4, 3.3),
            color,
            ph: Math.random() * Math.PI * 2,
            tw: rand(0.6, 1.2),
          });
        }
        return { p0, p1, c, bulbs };
      });
    }

    function spawnBalloon() {
      balloons.push({
        x: rand(w * 0.05, w * 0.95),
        y: h + rand(10, 140),
        r: rand(10, 18),
        vy: rand(0.12, 0.22) * (0.7 + 0.6 * intensity),
        sway: rand(8, 16),
        ph: rand(0, Math.PI * 2),
        color: palette.balloon[Math.floor(Math.random() * palette.balloon.length)],
        strLen: rand(18, 28),
      });
      if (balloons.length > 30 * intensity) balloons.shift();
    }

    function spawnKite() {
      const size = rand(14, 22);
      kites.push({
        x: rand(-40, -10),
        y: rand(h * 0.15, h * 0.55),
        vx: rand(0.3, 0.6) * (0.7 + 0.6 * intensity),
        vy: rand(-0.06, 0.06),
        size,
        rot: rand(-0.2, 0.2),
        rotSp: rand(-0.002, 0.002),
        colors: [palette.kiteA, palette.kiteB, palette.kiteC][Math.floor(rand(0, 3))],
        tail: Array.from({ length: 8 }, () => ({ x: 0, y: 0 })), // trailing points
      });
      if (kites.length > 10) kites.shift();
    }

    function spawnStreamer() {
      streamers.push({
        x: rand(-60, w + 60),
        y: rand(h * 0.15, h * 0.35),
        len: rand(120, 220),
        amp: rand(10, 20),
        spd: rand(0.2, 0.45),
        hue: palette.streamer[Math.floor(Math.random() * palette.streamer.length)],
        dir: Math.random() < 0.5 ? -1 : 1,
        life: rand(600, 900),
      });
      if (streamers.length > 6) streamers.shift();
    }

    function spawnPowder(cx, cy) {
      // Multi-ring color puff
      const rings = Math.floor(rand(2, 4));
      puffs.push({
        x: cx,
        y: cy,
        t: 0,
        rings: Array.from({ length: rings }, (_, i) => ({
          maxR: rand(60, 120) * (1 + i * 0.4),
          w: rand(20, 34),
          color: palette.powder[Math.floor(Math.random() * palette.powder.length)],
          delay: rand(0, 120),
        })),
        life: 600,
      });
      if (puffs.length > 12) puffs.shift();
    }

    // --- Drawing ------------------------------------------------------------
    function drawSky(time) {
      // gradient
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, palette.skyTop);
      g.addColorStop(1, palette.skyBottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // horizon glow
      ctx.fillStyle = palette.horizon;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.1, w * 0.55, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawStars(dt) {
      if (theme !== "dark") return;
      ctx.save();
      for (const s of stars) {
        s.ph += 0.002 * s.sp * dt;
        const a = 0.3 + 0.7 * Math.abs(Math.sin(s.ph));
        ctx.fillStyle = palette.star.replace(/[\d.]+\)$/g, a.toFixed(2) + ")");
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawLights(time) {
      ctx.save();
      ctx.lineWidth = 1;
      for (const L of lights) {
        // cord
        ctx.strokeStyle = palette.cord;
        ctx.beginPath();
        ctx.moveTo(L.p0.x, L.p0.y);
        ctx.quadraticCurveTo(L.c.x, L.c.y, L.p1.x, L.p1.y);
        ctx.stroke();

        // bulbs
        for (const b of L.bulbs) {
          const tw = 0.55 + 0.45 * Math.abs(Math.sin(b.ph + time * 0.0038 * b.tw));
          const r = b.r * (0.9 + 0.25 * tw);
          const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * 3);
          grad.addColorStop(0, b.color + "cc");
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(b.x, b.y, r * 3, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function drawBalloons(dt, time) {
      for (const bl of balloons) {
        bl.y -= bl.vy * dt * 0.06;
        bl.ph += 0.002 * dt;
        const swayX = Math.sin(bl.ph) * bl.sway * 0.1;

        // string
        ctx.strokeStyle = theme === "dark" ? "#ffffff22" : "#0000001a";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bl.x + swayX, bl.y + bl.r * 0.6);
        ctx.lineTo(bl.x + swayX, bl.y + bl.r * 0.6 + bl.strLen);
        ctx.stroke();

        // glow
        const g = ctx.createRadialGradient(bl.x + swayX, bl.y, 0, bl.x + swayX, bl.y, bl.r * 2.4);
        g.addColorStop(0, bl.color + "44");
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bl.x + swayX, bl.y, bl.r * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // balloon body (slightly squashed)
        ctx.fillStyle = bl.color;
        ctx.beginPath();
        ctx.ellipse(bl.x + swayX, bl.y, bl.r * 0.9, bl.r * 1.1, 0, 0, Math.PI * 2);
        ctx.fill();

        // small highlight
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.beginPath();
        ctx.ellipse(bl.x + swayX - bl.r * 0.35, bl.y - bl.r * 0.25, bl.r * 0.18, bl.r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      balloons = balloons.filter((b) => b.y + b.r > -30);
      if (Math.random() < 0.02 * intensity) spawnBalloon();
    }

    function drawKites(dt) {
      for (const k of kites) {
        k.x += k.vx * dt * 0.06;
        k.y += k.vy * dt * 0.06 + Math.sin(k.x * 0.01) * 0.02 * dt;
        k.rot += k.rotSp * dt;

        // tail trail update
        k.tail.unshift({ x: k.x, y: k.y + k.size * 0.9 });
        if (k.tail.length > 10) k.tail.pop();

        // draw tail
        ctx.save();
        ctx.strokeStyle = theme === "dark" ? "#ffffff33" : "#00000022";
        ctx.lineWidth = 1;
        for (let i = 1; i < k.tail.length; i++) {
          const a = k.tail[i - 1], b = k.tail[i];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // bows
          if (i % 2 === 0) {
            ctx.fillStyle = k.colors[1];
            ctx.beginPath();
            ctx.moveTo(b.x - 3, b.y);
            ctx.lineTo(b.x, b.y - 3);
            ctx.lineTo(b.x + 3, b.y);
            ctx.lineTo(b.x, b.y + 3);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();

        // body (diamond) with two-tone
        ctx.save();
        ctx.translate(k.x, k.y);
        ctx.rotate(k.rot);
        const s = k.size;
        // left triangle
        ctx.fillStyle = k.colors[0];
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(-s, 0);
        ctx.lineTo(0, s);
        ctx.closePath();
        ctx.fill();
        // right triangle
        ctx.fillStyle = k.colors[1];
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s, 0);
        ctx.lineTo(0, s);
        ctx.closePath();
        ctx.fill();

        // spine
        ctx.strokeStyle = theme === "dark" ? "#ffffff66" : "#00000055";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(0, s);
        ctx.stroke();
        ctx.restore();
      }
      kites = kites.filter((k) => k.x - k.size < w + 30 && k.y + k.size > -30);
      if (Math.random() < 0.016 * intensity) spawnKite();
    }

    function drawStreamers(dt, time) {
      for (const s of streamers) {
        s.life -= 1;
        s.x += s.dir * s.spd * dt;
        const wave = Math.sin(time * 0.003 + s.x * 0.02) * s.amp;

        ctx.strokeStyle = s.hue;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(s.x - s.len / 2, s.y + wave);
        ctx.quadraticCurveTo(s.x, s.y - wave * 0.6, s.x + s.len / 2, s.y + wave * 0.2);
        ctx.stroke();
      }
      streamers = streamers.filter((s) => s.life > 0);
      if (Math.random() < 0.01 * intensity) spawnStreamer();
    }

    function drawPowder(dt) {
      for (const p of puffs) {
        p.t += dt;
        p.life -= dt;
        for (const r of p.rings) {
          if (p.t < r.delay) continue;
          const tt = (p.t - r.delay) * 0.06; // expand speed
          const R = clamp(tt * 12, 0, r.maxR);
          const inner = clamp(R - r.w, 0, r.maxR);

          const grad = ctx.createRadialGradient(p.x, p.y, inner, p.x, p.y, R);
          grad.addColorStop(0, r.color + "00");
          grad.addColorStop(0.6, r.color + "66");
          grad.addColorStop(1, r.color + "00");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, R, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      puffs = puffs.filter((p) => p.life > 0);
    }

    // --- Loop ---------------------------------------------------------------
    function loop(now) {
      if (stop) return;
      const dt = clamp(now - (tPrev || now), 8, 32);
      tPrev = now;

      drawSky(now);

      if (visibleRef.current && !reduceMotion) {
        drawLights(now);
        drawBalloons(dt, now);
        drawKites(dt);
        drawStreamers(dt, now);
        drawPowder(dt);
        drawStars(dt);
      } else {
        // Reduced motion: just string lights
        drawLights(now);
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    // --- Boot ---------------------------------------------------------------
    resize();
    initStars();
    initLights();
    for (let i = 0; i < 10 * intensity; i++) spawnBalloon();
    for (let i = 0; i < 4; i++) spawnKite();
    for (let i = 0; i < 2; i++) spawnStreamer();

    window.addEventListener("resize", resize);
    const vis = () => (visibleRef.current = document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);

    // Click/tap to trigger powder color puffs
    const onClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (w / rect.width);
      const y = (e.clientY - rect.top) * (h / rect.height);
      spawnPowder(x, y);
    };
    canvas.addEventListener("pointerdown", onClick);

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      stop = true;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", vis);
      canvas.removeEventListener("pointerdown", onClick);
    };
  }, [theme, intensity]);

  return (
    <>
      {/* Canvas Layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-auto fixed inset-0 -z-10 w-full h-full"
        aria-hidden="true"
      />

      {/* Optional ultra-subtle SVG confetti corners (different from bunting) */}
      <svg
        className="pointer-events-none fixed inset-0 -z-10 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g opacity={theme === "dark" ? 0.08 : 0.06}>
          <circle cx="6" cy="6" r="1.4" fill={theme === "dark" ? "#fff" : "#000"} />
          <rect x="92" y="2" width="3" height="3" fill={theme === "dark" ? "#fff" : "#000"} />
          <polygon points="4,96 8,92 12,96 8,100" fill={theme === "dark" ? "#fff" : "#000"} />
          <polygon points="96,96 100,92 100,100 92,100" fill={theme === "dark" ? "#fff" : "#000"} />
        </g>
      </svg>
    </>
  );
}

import React, { useEffect, useRef } from "react";


export default function LiveFestivalBackground({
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

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Palettes for both modes
    const palette =
      theme === "dark"
        ? {
            // Night
            skyA: "#0b0d22",
            skyB: "#1b0f3b",
            glow: "rgba(255,180,80,0.18)",
            star: "rgba(255,255,255,0.85)",
            bokeh: "rgba(255,255,255,0.08)",
            aurora: ["#3f37c9", "#4cc9f0", "#b5179e", "#ff9e00"],
            lantern: "#ffdca8",
            confetti: ["#ff9d00", "#ffd166", "#ff4d6d", "#c77dff", "#4cc9f0"],
            fireCore: "rgba(255,240,210,0.75)",
          }
        : {
            // Dusk
            skyA: "#fff0f6",
            skyB: "#cce0ff",
            glow: "rgba(255,105,180,0.12)",
            star: "rgba(0,0,0,0.25)",
            bokeh: "rgba(0,0,0,0.06)",
            aurora: ["#e31b54", "#7b2cbf", "#00b4d8", "#ffbf69"],
            lantern: "#ffe5b9",
            confetti: ["#e31b54", "#7b2cbf", "#ff8fab", "#00b4d8", "#ffbf69"],
            fireCore: "rgba(255,240,210,0.65)",
          };

    // Entities
    let stars = [];
    let bokeh = [];
    let lanterns = [];
    let fireworks = [];
    let confetti = [];
    let auroraBands = [];

    // --- Helpers ------------------------------------------------------------
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const rand = (a, b) => a + Math.random() * (b - a);

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seededNoise(x, y, t, s = 1) {
      // lightweight pseudo noise using layered sin
      return (
        Math.sin(x * 0.0012 * s + t * 0.0005) * 0.6 +
        Math.sin(y * 0.0016 * s + t * 0.0003) * 0.4 +
        Math.sin((x + y) * 0.0009 * s + t * 0.0002) * 0.3
      );
    }

    // --- Initializers -------------------------------------------------------
    function initStars() {
      stars = Array.from({ length: Math.floor(120 * intensity) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.8,
        r: rand(0.6, 1.6),
        tw: rand(0.6, 1.4),
        ph: Math.random() * Math.PI * 2,
      }));
    }

    function initBokeh() {
      bokeh = Array.from({ length: Math.floor(40 * intensity) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(20, 70),
        vx: rand(-0.03, 0.03),
        vy: rand(-0.02, 0.02),
        ph: Math.random() * Math.PI * 2,
      }));
    }

    function initAurora() {
      const count = theme === "dark" ? 3 : 2;
      auroraBands = Array.from({ length: count }, (_, i) => ({
        hue: palette.aurora[i % palette.aurora.length],
        offsetY: rand(h * 0.05, h * 0.35),
        amp: rand(30, 80),
        spd: rand(0.5, 1.2),
        thick: rand(60, 120),
      }));
    }

    function spawnLantern() {
      lanterns.push({
        x: rand(0, w),
        y: h + rand(10, 120),
        vy: rand(0.18, 0.32) * (0.75 + 0.35 * intensity),
        sway: rand(0.3, 0.8),
        phase: rand(0, Math.PI * 2),
        size: rand(10, 18),
        glow: rand(0.2, 0.45),
      });
      if (lanterns.length > 35 * intensity) lanterns.shift();
    }

    function spawnFirework(cx, cy) {
      const count = Math.floor(rand(24, 36) * intensity);
      const parts = [];
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + rand(-0.15, 0.15);
        const spd = rand(1.2, 2.6) * (0.8 + 0.5 * intensity);
        parts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: rand(70, 110),
          r: rand(1.2, 2.4),
          color:
            palette.confetti[Math.floor(Math.random() * palette.confetti.length)],
          core: palette.fireCore,
          trail: rand(0.3, 0.8),
        });
      }
      fireworks.push({ parts });
      if (fireworks.length > 7) fireworks.shift();
    }

    function burstConfetti(cx, cy) {
      const n = Math.floor(rand(40, 80) * intensity);
      for (let i = 0; i < n; i++) {
        const ang = rand(0, Math.PI * 2);
        const spd = rand(1.5, 4.0) * (0.7 + 0.6 * intensity);
        confetti.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - rand(0, 1.2),
          g: rand(0.01, 0.03),
          life: rand(100, 180),
          s: rand(2, 4),
          rot: rand(0, Math.PI * 2),
          vr: rand(-0.1, 0.1),
          color:
            palette.confetti[Math.floor(Math.random() * palette.confetti.length)],
          shape: Math.random() < 0.33 ? "rect" : Math.random() < 0.5 ? "tri" : "dot",
        });
      }
      if (confetti.length > 400) confetti = confetti.slice(-400);
    }

    // --- Draw Layers --------------------------------------------------------
    function drawSky(time) {
      // gradient
      const g = ctx.createLinearGradient(0, 0, 0, h);
      const shift = Math.sin(time * 0.00025) * 0.08;
      g.addColorStop(clamp(0.0 + shift, 0, 1), palette.skyA);
      g.addColorStop(clamp(1.0 + shift, 0, 1), palette.skyB);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // ambient glow near horizon
      ctx.fillStyle = palette.glow;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.1, w * 0.6, h * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawAurora(time) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const band of auroraBands) {
        const path = new Path2D();
        const yBase = band.offsetY;
        const thickness = band.thick;
        const steps = 32;
        // Top edge
        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * w;
          const n =
            seededNoise(x, yBase, time * band.spd, 1 + i * 0.02) * band.amp;
          const y = yBase + n;
          if (i === 0) path.moveTo(x, y);
          else path.lineTo(x, y);
        }
        // Bottom edge (offset by thickness)
        for (let i = steps; i >= 0; i--) {
          const x = (i / steps) * w;
          const n =
            seededNoise(x, yBase, time * band.spd, 1 + i * 0.02) * band.amp;
          const y = yBase + n + thickness;
          path.lineTo(x, y);
        }
        const grd = ctx.createLinearGradient(0, yBase, 0, yBase + thickness);
        grd.addColorStop(0, band.hue + "66");
        grd.addColorStop(1, band.hue + "00");
        ctx.fillStyle = grd;
        ctx.fill(path);
      }
      ctx.restore();
    }

    function drawStars(dt) {
      ctx.save();
      ctx.globalCompositeOperation = theme === "dark" ? "lighter" : "source-over";
      for (const s of stars) {
        s.ph += 0.0025 * s.tw * dt;
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(s.ph));
        ctx.beginPath();
        ctx.fillStyle = palette.star.replace(
          /[\d.]+\)$/g,
          alpha.toFixed(2) + ")"
        );
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawBokeh(dt) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const b of bokeh) {
        b.x += b.vx * dt * 0.06;
        b.y += b.vy * dt * 0.06;
        if (b.x < -80) b.x = w + 60;
        if (b.x > w + 80) b.x = -60;
        if (b.y < -80) b.y = h + 60;
        if (b.y > h + 80) b.y = -60;

        const grd = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grd.addColorStop(0, palette.bokeh);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawLanterns(dt) {
      for (const l of lanterns) {
        l.y -= l.vy * dt * 0.06;
        l.phase += 0.004 * dt;
        l.x += Math.sin(l.phase) * l.sway * 0.35;

        // glow
        const grd = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.size * 3);
        grd.addColorStop(0, palette.lantern);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.size * (2 + l.glow), 0, Math.PI * 2);
        ctx.fill();

        // body
        ctx.fillStyle = palette.lantern;
        ctx.strokeStyle = "rgba(0,0,0,0.12)";
        ctx.lineWidth = 1;
        const wLan = l.size * 1.1;
        const hLan = l.size * 1.6;
        ctx.beginPath();
        // roundRect is supported in modern browsers; fallback shape if needed
        if (ctx.roundRect) {
          ctx.roundRect(l.x - wLan / 2, l.y - hLan / 2, wLan, hLan, l.size * 0.25);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(l.x - wLan / 2, l.y - hLan / 2, wLan, hLan);
        }
      }
      lanterns = lanterns.filter((l) => l.y + l.size * 2 > -20);
      if (Math.random() < 0.02 * intensity) spawnLantern();
    }

    function drawFireworks() {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const fw of fireworks) {
        for (const p of fw.parts) {
          if (p.life <= 0) continue;
          // draw trail glow
          ctx.beginPath();
          ctx.fillStyle = p.core;
          ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2);
          ctx.fill();

          // motion
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.992;
          p.vy = p.vy * 0.992 + 0.015; // gravity
          p.life -= 1;

          ctx.beginPath();
          ctx.fillStyle = p.color;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          // tiny trailing particles
          if (Math.random() < p.trail * 0.6) {
            ctx.beginPath();
            ctx.fillStyle = p.color + "88";
            ctx.arc(p.x + rand(-1, 1), p.y + rand(-1, 1), p.r * 0.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        fw.parts = fw.parts.filter((p) => p.life > 0);
      }
      fireworks = fireworks.filter((fw) => fw.parts.length > 0);
      ctx.restore();
    }

    function drawConfetti() {
      for (const c of confetti) {
        if (c.life <= 0) continue;
        c.x += c.vx;
        c.y += c.vy;
        c.vy += c.g;
        c.rot += c.vr;
        c.life -= 1;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        if (c.shape === "rect") {
          ctx.fillRect(-c.s, -c.s * 0.6, c.s * 2, c.s * 1.2);
        } else if (c.shape === "tri") {
          ctx.beginPath();
          ctx.moveTo(0, -c.s);
          ctx.lineTo(c.s, c.s);
          ctx.lineTo(-c.s, c.s);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, c.s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      confetti = confetti.filter((c) => c.life > 0 && c.y < h + 40);
    }

    // --- Loop ---------------------------------------------------------------
    function loop(now) {
      if (stop) return;
      const dt = clamp(now - (tPrev || now), 8, 32);
      tPrev = now;

      drawSky(now);

      if (visibleRef.current && !reduceMotion) {
        drawAurora(now);
        drawStars(dt);
        drawBokeh(dt);
        drawLanterns(dt);
        drawFireworks();
        drawConfetti();

        // random celebrations
        if (Math.random() < 0.008 * intensity) {
          spawnFirework(rand(w * 0.15, w * 0.85), rand(h * 0.1, h * 0.55));
          if (Math.random() < 0.6) burstConfetti(rand(w * 0.2, w * 0.8), rand(h * 0.1, h * 0.5));
        }
      } else {
        // Reduced motion / hidden tab: gentle lantern drift + glow
        drawLanterns(0);
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    // --- Boot ---------------------------------------------------------------
    resize();
    initStars();
    initBokeh();
    initAurora();
    for (let i = 0; i < 12 * intensity; i++) spawnLantern();

    window.addEventListener("resize", resize);
    const vis = () => (visibleRef.current = document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);

    // Click/tap fireworks & confetti
    const onClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (w / rect.width);
      const y = (e.clientY - rect.top) * (h / rect.height);
      spawnFirework(x, y);
      burstConfetti(x, y);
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

  // SVG overlay: bunting/garlands + sparkles (pure CSS animation)
  return (
    <>
      {/* Canvas Layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-auto fixed inset-0 -z-10 w-full h-full"
        aria-hidden="true"
      />

      {/* SVG Decor Layer */}
      <svg
        className="pointer-events-none fixed inset-0 -z-10 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Parallax groups (light motion via CSS keyframes) */}
        <g className="animate-[float1_12s_ease-in-out_infinite] opacity-80">
          {/* Left bunting */}
          <path
            d="M -5 12 Q 20 0, 45 10"
            fill="none"
            stroke={theme === "dark" ? "#ffffff22" : "#00000015"}
            strokeWidth="0.6"
          />
          {Array.from({ length: 8 }).map((_, i) => {
            const x = -3 + i * 6;
            const y = 12 + Math.sin(i) * 0.6;
            const colors =
              theme === "dark"
                ? ["#ff9d00", "#ffd166", "#ff4d6d", "#c77dff", "#4cc9f0"]
                : ["#e31b54", "#7b2cbf", "#ff8fab", "#00b4d8", "#ffbf69"];
            return (
              <polygon
                key={"lflag-" + i}
                points={`${x},${y} ${x + 2},${y + 6} ${x + 4},${y}`}
                fill={colors[i % colors.length]}
                opacity="0.9"
              />
            );
          })}
        </g>

        <g className="animate-[float2_16s_ease-in-out_infinite] opacity-80">
          {/* Right bunting */}
          <path
            d="M 55 8 Q 80 0, 105 14"
            fill="none"
            stroke={theme === "dark" ? "#ffffff22" : "#00000015"}
            strokeWidth="0.6"
          />
          {Array.from({ length: 9 }).map((_, i) => {
            const x = 55 + i * 6;
            const y = 8 + Math.cos(i * 0.8) * 0.7;
            const colors =
              theme === "dark"
                ? ["#4cc9f0", "#ffd166", "#ff4d6d", "#c77dff", "#ff9d00"]
                : ["#00b4d8", "#ffbf69", "#e31b54", "#7b2cbf", "#ff8fab"];
            return (
              <polygon
                key={"rflag-" + i}
                points={`${x},${y} ${x + 2},${y + 6} ${x + 4},${y}`}
                fill={colors[i % colors.length]}
                opacity="0.9"
              />
            );
          })}
        </g>

        {/* Sparkles */}
        {Array.from({ length: 18 }).map((_, i) => {
          const sx = Math.random() * 100;
          const sy = Math.random() * 55 + 5;
          return (
            <g
              key={"spark-" + i}
              className="animate-[twinkle_2.4s_ease-in-out_infinite]"
              style={{ animationDelay: `${(i * 150) % 1200}ms` }}
            >
              <circle cx={sx} cy={sy} r="0.6" fill={theme === "dark" ? "#fff" : "#000"} />
              <path
                d={`M ${sx - 1} ${sy} H ${sx + 1} M ${sx} ${sy - 1} V ${sx} ${sy + 1}`}
                stroke={theme === "dark" ? "#ffffffaa" : "#00000088"}
                strokeWidth="0.2"
              />
            </g>
          );
        })}
      </svg>

      {/* Tiny CSS for subtle motion */}
      <style>{`
        @keyframes float1 {
          0%,100% { transform: translateY(0) }
          50% { transform: translateY(1.2%) }
        }
        @keyframes float2 {
          0%,100% { transform: translateY(0) }
          50% { transform: translateY(-1.2%) }
        }
        @keyframes twinkle {
          0%,100% { opacity: 0.35 }
          50% { opacity: 1 }
        }
      `}</style>
    </>
  );
}

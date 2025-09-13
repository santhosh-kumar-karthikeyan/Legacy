import React, { useEffect, useMemo, useRef } from "react";

/**
 * LiveLoginJoyBackground
 * - Clean, cheerful background: gradient sky + sunburst, floating balloons,
 *   soft bokeh, subtle twinkles, top bunting. Click/tap → confetti pop.
 * - Light/Dark aware. Respects prefers-reduced-motion.
 * - No rotations, no heavy layers. Stable keys (no React warnings).
 *
 * Props:
 *  - theme: "light" | "dark" (default "dark")
 *  - intensity: number (0.6–1.4 recommended; default 1)
 *  - spotlight?: { xPct: number, yPct: number, radius: number } (optional)
 *  - showBunting?: boolean (default true)
 */
export default function LiveLoginFestivalBackground({
  theme = "dark",
  intensity = 1,
  spotlight,
  showBunting = true,
}) {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const visibleRef = useRef(true);

  const palette = useMemo(
    () =>
      theme === "dark"
        ? {
            skyTop: "#0c1024",
            skyBottom: "#1a1740",
            burst: "rgba(255,220,160,0.18)",
            star: "rgba(255,255,255,0.85)",
            bokeh: "rgba(255,255,255,0.08)",
            balloon: ["#ff6b6b", "#ffd166", "#4cc9f0", "#b5179e", "#06d6a0"],
            confetti: ["#ffd166", "#ef476f", "#06d6a0", "#118ab2", "#c77dff"],
            bunting: ["#3b82f6", "#f59e0b", "#ef4444", "#22c55e", "#a855f7"],
          }
        : {
            skyTop: "#fff6fb",
            skyBottom: "#eaf4ff",
            burst: "rgba(255,180,120,0.25)",
            star: "rgba(0,0,0,0.35)",
            bokeh: "rgba(0,0,0,0.06)",
            balloon: ["#e31b54", "#ffb703", "#00b4d8", "#7b2cbf", "#16a34a"],
            confetti: ["#ffb703", "#e31b54", "#00b4d8", "#7b2cbf", "#16a34a"],
            bunting: ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7"],
          },
    [theme]
  );

  // Pre-generate decorative positions with stable ids (avoid key warnings)
  const deco = useMemo(() => {
    const rand = (seed) => {
      // tiny LCG for stable pseudo-randoms
      let s = seed;
      return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
    };
    const r1 = rand(42);
    const r2 = rand(1337);

    const twinkles = Array.from({ length: 18 }).map((_, i) => ({
      id: `tw-${i}`,
      x: Math.round(r1() * 1000) / 10,
      y: Math.round(6 + r1() * 42),
      delay: i * 90,
    }));

    const bunting = Array.from({ length: 18 }).map((_, i) => ({
      id: `bn-${i}`,
      x: -4 + i * 6,
      y: 9 + Math.sin(i * 0.9) * 0.9,
      color: palette.bunting[i % palette.bunting.length],
    }));

    return { twinkles, bunting };
  }, [palette.bunting]);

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
    let balloons = [];
    let orbs = [];
    let twinkles = [];
    let confetti = [];

    function initOrbs() {
      orbs = Array.from({ length: Math.floor(30 * intensity) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(20, 60),
        vx: rand(-0.03, 0.03),
        vy: rand(-0.02, 0.02),
      }));
    }
    function initTwinkles() {
      twinkles = Array.from({ length: Math.floor(24 * intensity) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.6,
        r: rand(0.6, 1.4),
        ph: Math.random() * Math.PI * 2,
        sp: rand(0.8, 1.4),
      }));
    }
    function spawnBalloon() {
      const color =
        palette.balloon[Math.floor(Math.random() * palette.balloon.length)];
      balloons.push({
        id: crypto.randomUUID(),
        x: rand(-20, w + 20),
        y: h + rand(10, 120),
        vx: rand(-0.06, 0.06),
        vy: -rand(0.18, 0.32) * (0.8 + intensity * 0.3),
        sway: rand(0.6, 1.2),
        ph: Math.random() * Math.PI * 2,
        size: rand(14, 22),
        color,
      });
      if (balloons.length > 18) balloons.shift();
    }
    function burstConfetti(cx, cy) {
      const n = Math.floor(rand(30, 60) * intensity);
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(1.5, 3.6) * (0.8 + 0.2 * intensity);
        confetti.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - rand(0, 1),
          g: rand(0.01, 0.03),
          life: rand(90, 140),
          s: rand(1.8, 3.4),
          rot: rand(0, Math.PI * 2),
          vr: rand(-0.12, 0.12),
          color:
            palette.confetti[Math.floor(Math.random() * palette.confetti.length)],
          shape: Math.random() < 0.33 ? "rect" : Math.random() < 0.5 ? "tri" : "dot",
        });
      }
      if (confetti.length > 300) confetti = confetti.slice(-300);
    }

    // draws
    function drawSky(t) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, palette.skyTop);
      g.addColorStop(1, palette.skyBottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // soft sunburst behind form (top-center)
      const cx = w * 0.5,
        cy = h * 0.18,
        r = Math.min(w, h) * 0.75;
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, palette.burst);
      rg.addColorStop(1, "transparent");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    function drawOrbs(dt) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const o of orbs) {
        o.x += o.vx * dt * 0.06;
        o.y += o.vy * dt * 0.06;
        if (o.x < -80) o.x = w + 60;
        if (o.x > w + 80) o.x = -60;
        if (o.y < -80) o.y = h + 60;
        if (o.y > h + 80) o.y = -60;

        const gr = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        gr.addColorStop(0, palette.bokeh);
        gr.addColorStop(1, "transparent");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    function drawTwinkles(dt) {
      for (const s of twinkles) {
        s.ph += 0.0024 * s.sp * dt;
        const a = 0.35 + 0.65 * Math.abs(Math.sin(s.ph));
        ctx.fillStyle = palette.star.replace(/[\d.]+\)$/g, a.toFixed(2) + ")");
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function drawBalloons(dt) {
      for (const b of balloons) {
        b.y += b.vy * dt * 0.06;
        b.x += b.vx * dt * 0.06 + Math.sin((b.ph += 0.004 * dt)) * b.sway * 0.05;

        // string
        ctx.strokeStyle = theme === "dark" ? "#ffffff33" : "#0000002b";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y + b.size * 0.8);
        ctx.quadraticCurveTo(
          b.x + 6,
          b.y + b.size * 1.6,
          b.x + Math.sin(b.ph) * 8,
          b.y + b.size * 2
        );
        ctx.stroke();

        // balloon (circle with small highlight)
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.size * 0.9, b.size, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.beginPath();
        ctx.ellipse(
          b.x - b.size * 0.3,
          b.y - b.size * 0.25,
          b.size * 0.25,
          b.size * 0.18,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      balloons = balloons.filter((b) => b.y + b.size > -20);
      if (Math.random() < 0.015 * intensity) spawnBalloon();
    }
    function drawConfetti() {
      for (const cft of confetti) {
        if (cft.life <= 0) continue;
        cft.x += cft.vx;
        cft.y += cft.vy;
        cft.vy += cft.g;
        cft.rot += cft.vr;
        cft.life -= 1;

        ctx.save();
        ctx.translate(cft.x, cft.y);
        ctx.rotate(cft.rot);
        ctx.fillStyle = cft.color;
        if (cft.shape === "rect")
          ctx.fillRect(-cft.s, -cft.s * 0.6, cft.s * 2, cft.s * 1.2);
        else if (cft.shape === "tri") {
          ctx.beginPath();
          ctx.moveTo(0, -cft.s);
          ctx.lineTo(cft.s, cft.s);
          ctx.lineTo(-cft.s, cft.s);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, cft.s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      confetti = confetti.filter((p) => p.life > 0 && p.y < h + 40);
    }

    function loop(now) {
      const dt = Math.min(32, Math.max(8, now - (tPrev || now)));
      tPrev = now;

      drawSky(now);

      if (!reduceMotion && visibleRef.current) {
        drawOrbs(dt);
        drawTwinkles(dt);
        drawBalloons(dt);
        drawConfetti();
      } else {
        drawOrbs(0);
        drawTwinkles(0);
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    // boot
    resize();
    initOrbs();
    initTwinkles();
    for (let i = 0; i < 6; i++) spawnBalloon();

    window.addEventListener("resize", resize);
    const vis = () => (visibleRef.current = document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);

    // Interactions
    const onClick = (e) => {
      const rect = c.getBoundingClientRect();
      const x = ((e.clientX - rect.left) * w) / rect.width;
      const y = ((e.clientY - rect.top) * h) / rect.height;
      burstConfetti(x, y);
    };
    c.addEventListener("pointerdown", onClick);

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", vis);
      c.removeEventListener("pointerdown", onClick);
    };
  }, [palette, intensity, theme]);

  // Optional spotlight (gentle) behind your auth card
  const spotX = `${clamp(spotlight?.xPct ?? 50, 0, 100)}%`;
  const spotY = `${clamp(spotlight?.yPct ?? 42, 0, 100)}%`;
  const spotR = spotlight?.radius ?? 380;

  return (
    <>
      {/* Canvas layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-auto fixed inset-0 -z-10 w-full h-full"
        aria-hidden="true"
      />

      {/* Optional spotlight for readability */}
      {spotlight && (
        <div
          className="fixed inset-0 -z-10"
          aria-hidden="true"
          style={{
            background: `radial-gradient(${spotR}px ${spotR}px at ${spotX} ${spotY},
              ${theme === "dark" ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.65)"},
              transparent 65%)`,
          }}
        />
      )}

      {/* Lightweight SVG bunting + twinkles (static keys; no warnings) */}
      <svg
        className="pointer-events-none fixed inset-0 -z-10 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {showBunting && (
          <g className="animate-[float1_12s_ease-in-out_infinite] opacity-90">
            <path
              d="M -5 10 Q 25 2, 55 10 T 115 10"
              fill="none"
              stroke={theme === "dark" ? "#ffffff22" : "#00000016"}
              strokeWidth="0.5"
            />
            {deco.bunting.map((b) => (
              <polygon
                key={b.id}
                points={`${b.x},${b.y} ${b.x + 2},${b.y + 6} ${b.x + 4},${b.y}`}
                fill={b.color}
                opacity="0.95"
              />
            ))}
          </g>
        )}

        {deco.twinkles.map((s) => (
          <g
            key={s.id}
            className="animate-[twinkle_2.4s_ease-in-out_infinite]"
            style={{ animationDelay: `${s.delay}ms` }}
          >
            <circle cx={s.x} cy={s.y} r="0.6" fill={theme === "dark" ? "#fff" : "#000"} />
          </g>
        ))}
      </svg>

      <style>{`
        @keyframes twinkle { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
        @keyframes float1 { 0%,100% { transform: translateY(0) } 50% { transform: translateY(1%) } }
      `}</style>
    </>
  );
}

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import ForgotPassword from "./ForgotPassword";
import {
  Mail,
  Lock,
  AlertCircle,
  CalendarDays,
  Clock,
  IndianRupee,
  ShieldCheck,
  Phone,
} from "lucide-react";
import LiveFestivalBackground from "./LiveFestivalBackground";
import collegeLogo from "../assets/images.png";

export default function Login() {
  // Scroll to top and hide overflow on mount
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { success, error } = useToast();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const location = useLocation();
  const unverified = location.state?.notVerified;

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validate: validate,
    onSubmit: authenticate,
  });
  function BrandPane({ theme }) {
    const light = theme !== "dark";

    return (
      <div className="relative hidden md:flex flex-col justify-between p-7 lg:p-9 xl:p-10 overflow-hidden">
        {/* Professional deep gradient background - enthusiastic yet sophisticated */}
        <div
          className={`absolute inset-0 -z-20 ${
            light
              ? "bg-gradient-to-br from-slate-700 via-indigo-800 to-purple-900"
              : "bg-gradient-to-br from-slate-800 via-indigo-900 to-purple-950"
          }`}
        />

        {/* Rich animated gradient overlay for dynamic depth */}
        <div
          className="absolute inset-0 -z-19 opacity-60"
          style={{
            background: `linear-gradient(45deg, 
              rgba(30, 41, 59, 0.4) 0%, 
              rgba(67, 56, 202, 0.3) 25%, 
              rgba(139, 69, 19, 0.2) 50%, 
              rgba(124, 58, 237, 0.3) 75%, 
              rgba(15, 23, 42, 0.4) 100%)`,
            backgroundSize: '400% 400%',
            animation: 'gradientShift 8s ease infinite'
          }}
        />

        {/* Professional vignette with enhanced contrast */}
        <div
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(1200px 600px at 20% 30%, rgba(255,255,255,0.08), transparent 60%), radial-gradient(900px 600px at 80% 120%, rgba(0,0,0,0.5), transparent 60%)",
          }}
        />

        {/* Animated ribbon canvas (super light accent) */}
        <RibbonCanvas theme={theme} />

        {/* Twinkles (deterministic positions → no React key warning) */}
        <svg className="absolute inset-0 -z-5 h-full w-full opacity-60 pointer-events-none">
          {Array.from({ length: 16 }).map((_, i) => {
            const x = (8 + i * 6.7) % 100;
            const y = (10 + i * 9.3) % 100;
            return (
              <g
                key={`tw-${i}`}
                className="animate-[twinkle_2.8s_ease-in-out_infinite]"
                style={{
                  animationDelay: `${i * 110}ms`,
                  transformOrigin: `${x}% ${y}%`,
                }}
              >
                <circle cx={`${x}%`} cy={`${y}%`} r="1" fill="#fff" />
              </g>
            );
          })}
        </svg>

        {/* Header: logo + college name (big) */}
        <div className="flex items-start gap-4">
          <div className="shrink-0 w-14 h-14 rounded-2xl bg-transparent grid place-items-center shadow-lg">
            <img
              src={collegeLogo}
              alt="College logo"
              className="w-12 h-12 object-contain drop-shadow-lg"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          </div>
          <div className="leading-snug text-white">
            <div className="text-[11px] sm:text-[12px] font-bold tracking-[.16em] uppercase opacity-95 text-yellow-200">
              MEPCO SCHLENK ENGINEERING COLLEGE
            </div>
            <div className="text-[11px] opacity-90 text-blue-100">
              Sivakasi • (An Autonomous Institution, affiliated to Anna
              University, Chennai)
            </div>
            {/* BIG title */}
            <div className="mt-2 font-black text-3xl sm:text-4xl lg:text-5xl bg-gradient-to-r from-yellow-200 via-orange-200 to-red-200 bg-clip-text text-transparent drop-shadow-[0_2px_15px_rgba(0,0,0,0.3)]"
     style={{ lineHeight: 1.2, paddingBottom: "0.3em" }}>
              Legacy ’25
            </div>
          </div>
        </div>

        {/* Enhanced info list with glass morphism */}
        <div
          className="mt-6 rounded-2xl border px-5 py-4 text-white backdrop-blur-md
                      bg-gradient-to-br from-white/15 to-white/5 border-white/40 
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_30px_rgba(0,0,0,0.2)]"
        >
          <div className="flex items-center gap-2 text-[13px]">
            <CalendarDays className="w-4 h-4" />
            <span className="font-semibold tracking-wide">
              SEPTEMBER 25, 26
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2 text-[13px]">
            <Clock className="w-4 h-4" />
            <span className="tracking-wide">TIME: 9.00 AM</span>
          </div>
          <div className="flex items-center gap-2 mt-2 text-[13px]">
            <IndianRupee className="w-4 h-4" />
            <span className="tracking-wide">₹300 per head</span>
          </div>
        </div>

        {/* Coordinator-only notice (prominent chip) */}
<div
  className="mt-4 w-full rounded-xl border px-4 py-3
             bg-gradient-to-br from-black/25 to-black/10 border-white/20
             backdrop-blur-sm text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
>
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
    {/* Icon + message */}
    <div className="flex items-start gap-3 sm:gap-3">
      <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" />
      <p className="text-[13px] leading-5 sm:max-w-[70ch]">
        <span className="font-semibold">Important:</span> Only the{" "}
        <span className="font-semibold underline underline-offset-2">
          College Coordinator
        </span>{" "}
        can register events on behalf of the whole college. Reach out to your
        coordinator for team or bulk registrations.
      </p>
    </div>

    {/* CTA */}
    <Link
      to="/coordinators"
      className="inline-flex items-center justify-center whitespace-nowrap
                 text-[12px] sm:text-[13px] font-medium text-white/95
                 bg-white/15 hover:bg-white/25 border border-white/30
                 px-3 py-1.5 rounded-lg backdrop-blur-sm transition-colors
                 self-start sm:self-auto"
    >
      View College Coordinators →
    </Link>
  </div>
</div>


        {/* Contacts (compact, clear) */}
        <div className="mt-5 text-white">
          <div className="text-sm font-semibold opacity-95 mb-2">
            Contact Us
          </div>
          <ul className="space-y-2 text-[13px]">
            {[
              ["Dr. C. Gangalakshmi, ASP & Head / English", "+91 97892 94969"],
              ["Mr. M. Jawahar, AP (Sr. Gr.) / EEE", "+91 8489204070"],
              ["Dr. J. Senthil Kumar, ASP (Sr. Gr.) / ECE", "+91 9841780299"],
              ["Dr. J. Deepalakshmi, ASP / Maths", "+91 9486026054"],
            ].map(([name, phone], idx) => (
              <li key={`ct-${idx}`} className="flex items-start gap-2">
                <Phone className="w-4 h-4 mt-0.5 opacity-90" />
                <div className="grow">
                  <div className="opacity-95">{name}</div>
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="opacity-90 underline underline-offset-2 hover:opacity-100"
                  >
                    {phone}
                  </a>
                </div>
              </li>
            ))}
          </ul>

          
        </div>

        {/* Local keyframes */}
        <style>{`
        @keyframes twinkle { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
      `}</style>
      </div>
    );
  }

  /* Lightweight animated ribbon canvas to add depth without stealing focus */
  function RibbonCanvas({ theme }) {
    const ref = useRef(null);
    useEffect(() => {
      const cvs = ref.current;
      if (!cvs) return;
      const ctx = cvs.getContext("2d", { alpha: true });
      let w = 0,
        h = 0,
        raf = 0,
        t = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const colors =
        theme === "dark"
          ? ["rgba(255,255,255,0.08)", "rgba(139,69,19,0.15)"]
          : ["rgba(255,255,255,0.15)", "rgba(139,69,19,0.08)"];

      const resize = () => {
        w = cvs.clientWidth;
        h = cvs.clientHeight;
        cvs.width = Math.floor(w * dpr);
        cvs.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      const loop = () => {
        t += 0.015;
        ctx.clearRect(0, 0, w, h);
        // two ribbons
        for (let k = 0; k < 2; k++) {
          const y0 = h * (0.62 + k * 0.08);
          ctx.beginPath();
          const steps = 22;
          for (let i = 0; i <= steps; i++) {
            const x = (i / steps) * w;
            const y =
              y0 +
              Math.sin(i * 0.6 + t * (0.6 + k * 0.2)) * 18 +
              Math.cos(i * 0.27 - t * 0.4) * 10;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineWidth = 18;
          ctx.strokeStyle = colors[k];
          ctx.lineCap = "round";
          ctx.stroke();
        }
        if (!reduced) raf = requestAnimationFrame(loop);
      };

      resize();
      loop();
      window.addEventListener("resize", resize);
      return () => {
        window.removeEventListener("resize", resize);
        cancelAnimationFrame(raf);
      };
    }, [theme]);

    return <canvas ref={ref} className="absolute inset-0 -z-10 opacity-80" />;
  }

  function validate(values) {
    const errors = {};
    if (!values.email) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      errors.email = "Please enter a valid email address";
    if (!values.password) errors.password = "Password is required";
    else if (values.password.length <= 3)
      errors.password = "Password cannot be less than 4 characters.";
    return errors;
  }

  async function authenticate(values) {
    setIsLoading(true);

    const result = await login(values);
    if (result.success) {
      success("Login successful! Redirecting...");
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } else {
      error(result.message);
    }
    setIsLoading(false);
  }

  if (showForgotPassword) {
    return <ForgotPassword onBack={() => setShowForgotPassword(false)} />;
  }

  return (
    <main className="relative min-h-screen flex items-start justify-center overflow-x-hidden pt-10 pb-16">
      <LiveFestivalBackground
        theme={"dark"}
        intensity={1}
        spotlight={{ xPct: 50, yPct: 40, radius: 420 }}
        accent="#66e3ff"
      />

      {/* ==== SINGLE container: 80vw split card ==== */}
      <div className="relative z-10 mx-auto w-[80vw] max-w-[1150px]">
        <div
          className={`grid md:grid-cols-2 overflow-hidden rounded-3xl border backdrop-blur-xl transition-all duration-300
          ${
            theme === "dark"
              ? "bg-slate-900/85 border-slate-700/60 shadow-2xl shadow-black/50"
              : "bg-white/95 border-slate-300/60 shadow-2xl shadow-slate-900/15"
          }`}
        >
          {/* LEFT brand panel */}
          <BrandPane theme={theme} />

          {/* Enhanced form panel with glass morphism */}
          <div
            className={`p-8 lg:p-10 xl:p-12 space-y-8 backdrop-blur-xl ${
              theme === "dark" 
                ? "bg-gradient-to-br from-slate-900/95 to-slate-950/90 border-l border-slate-700/50" 
                : "bg-gradient-to-br from-white/98 to-slate-50/95 border-l border-slate-300/50"
            }`}
          >
            <div className="text-right space-y-1">
              <h1
                className={`text-2xl font-bold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Welcome Back
              </h1>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Sign in to your Legacy 2025 account
              </p>
            </div>

            {unverified && (
              <div
                className={`p-4 rounded-xl border-l-4 ${
                  theme === "dark"
                    ? "bg-yellow-900/20 border-yellow-500 text-yellow-200"
                    : "bg-yellow-50 border-yellow-400 text-yellow-800"
                }`}
              >
                <div className="flex items-center">
                  <AlertCircle className="w-4 h-4 mr-3" />
                  <p className="text-sm font-medium">
                    Please verify your email before signing in
                  </p>
                </div>
              </div>
            )}

            {/* === Your form (unchanged) === */}
            <form onSubmit={formik.handleSubmit} className="space-y-6">
              {/* Email */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <input
                    type="email"
                    name="email"
                    id="email"
                    placeholder="your.email@gmail.com"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-300 focus:outline-none focus:ring-2 text-sm hover:scale-[1.01] ${
                      theme === "dark"
                        ? "bg-slate-800/70 text-white placeholder-slate-400 focus:ring-indigo-500 focus:bg-slate-800/90 border border-slate-700/60"
                        : "bg-slate-100/90 text-slate-900 placeholder-slate-500 focus:ring-indigo-600 focus:bg-white border border-slate-300/70"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.email}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  />
                </div>
                {formik.touched.email && formik.errors.email && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <input
                    type="password"
                    name="password"
                    id="password"
                    placeholder="Enter your password"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-300 focus:outline-none focus:ring-2 text-sm hover:scale-[1.01] ${
                      theme === "dark"
                        ? "bg-slate-800/70 text-white placeholder-slate-400 focus:ring-indigo-500 focus:bg-slate-800/90 border border-slate-700/60"
                        : "bg-slate-100/90 text-slate-900 placeholder-slate-500 focus:ring-indigo-600 focus:bg-white border border-slate-300/70"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.password}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  />
                </div>
                {formik.touched.password && formik.errors.password && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.password}
                  </p>
                )}
              </div>

              {/* Forgot */}
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className={`text-xs font-medium hover:underline transition-colors ${
                    theme === "dark"
                      ? "text-gray-300 hover:text-white"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Forgot password?
                </button>
              </div>

              {/* Enhanced Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-4 px-6 rounded-xl font-medium text-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 transform hover:scale-[1.02] ${
                  theme === "dark"
                    ? "bg-gradient-to-r from-indigo-700 to-purple-800 text-white hover:from-indigo-600 hover:to-purple-700 focus:ring-indigo-500 focus:ring-offset-slate-900 disabled:bg-slate-700 disabled:text-slate-400 shadow-[0_10px_30px_rgba(67,56,202,0.4)]"
                    : "bg-gradient-to-r from-slate-800 to-slate-900 text-white hover:from-slate-700 hover:to-slate-800 focus:ring-slate-700 focus:ring-offset-white disabled:bg-slate-400 disabled:text-slate-200 shadow-[0_10px_30px_rgba(30,41,59,0.3)]"
                }`}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {/* Sign Up */}
            <div className="text-right pt-2">
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Don&apos;t have an account?{" "}
                <Link
                  to="/auth/signup"
                  className={`font-medium hover:underline transition-colors ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced keyframes for animations */}
      <style>{`
      @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}
      @keyframes float2{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
      @keyframes twinkle{0%,100%{opacity:.35}50%{opacity:1}}
      @keyframes gradientShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
    `}</style>
    </main>
  );
}

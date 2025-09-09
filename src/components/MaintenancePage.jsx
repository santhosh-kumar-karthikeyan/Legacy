
import React from "react";
import { Mail, AlertTriangle, Wrench, Info, Users, Zap, Award, Calendar, Clock } from "lucide-react";

// Glassmorphic, animated, playful maintenance page with gears and countdown
const targetDate = new Date(Date.now() + 1000 * 60 * 60 * 2 + 1000 * 60 * 17 + 1000 * 48 + 1000 * 41); 

function useCountdown(target) {
  const [time, setTime] = React.useState(target - Date.now());
  React.useEffect(() => {
    const interval = setInterval(() => setTime(target - Date.now()), 1000);
    return () => clearInterval(interval);
  }, [target]);
  const total = Math.max(0, time);
  const hours = Math.floor(total / 1000 / 60 / 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const seconds = Math.floor((total / 1000) % 60);
  return { hours, minutes, seconds };
}

const MaintenancePage = () => {
  const { hours, minutes, seconds } = useCountdown(targetDate);
  return (
    <div
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a0a0f] via-[#181c24] to-[#0a0a0f] relative overflow-hidden select-none"
      style={{ WebkitUserSelect: 'none', userSelect: 'none' }}
      onCopy={e => e.preventDefault()}
      onContextMenu={e => e.preventDefault()}
    >
      {/* Orange Glow Circles */}
      <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-orange-500 opacity-20 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full bg-orange-400 opacity-10 blur-2xl"></div>
      {/* Event Card */}
      <div className="relative z-10 max-w-3xl w-full rounded-3xl shadow-2xl bg-gradient-to-br from-[#181c24]/90 to-[#232526]/90 border border-orange-500/30 backdrop-blur-lg p-10 flex flex-col md:flex-row items-center gap-8">
        {/* Left: Event Info */}
        <div className="flex-1 flex flex-col items-center md:items-start">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-8 h-8 text-orange-400 animate-pulse" strokeWidth={2.5} />
            <span className="uppercase tracking-widest text-xs font-bold text-orange-300 bg-orange-900/30 px-2 py-1 rounded-full">Maintenance Mode</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2 tracking-tight" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            LEGACY <span className="text-orange-500">2025</span>
          </h1>
          <div className="flex items-center gap-2 mb-4 text-orange-300">
            <Calendar className="w-5 h-5" />
            <span>September 05, 2025</span>
            <Clock className="w-5 h-5 ml-4" />
            <span>12:00 AM Start</span>
          </div>
          <p className="text-gray-300 text-lg mb-6 max-w-md">
            We're upgrading our platform for a better experience.<br />
            <span className="text-orange-400 font-semibold">Stay tuned for something awesome!</span>
          </p>
          {/* Event Stats */}
          {/* <div className="grid grid-cols-3 gap-4 mb-6 w-full max-w-xs">
            <div className="flex flex-col items-center bg-[#181c24]/80 border border-orange-500/20 rounded-xl py-3">
              <Users className="w-6 h-6 text-orange-400 mb-1" />
              <span className="text-2xl font-bold text-white">3</span>
              <span className="text-xs text-gray-400">Max Team Size</span>
            </div>
            <div className="flex flex-col items-center bg-[#181c24]/80 border border-orange-500/20 rounded-xl py-3">
              <Zap className="w-6 h-6 text-orange-400 mb-1" />
              <span className="text-2xl font-bold text-white">5</span>
              <span className="text-xs text-gray-400">Themes</span>
            </div>
            <div className="flex flex-col items-center bg-[#181c24]/80 border border-orange-500/20 rounded-xl py-3">
              <Award className="w-6 h-6 text-orange-400 mb-1" />
              <span className="text-2xl font-bold text-white">₹18K</span>
              <span className="text-xs text-gray-400">Prize Pool</span>
            </div>
          </div> */}
        </div>
        {/* Right: Countdown & Contact */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="mb-6">
            <div className="text-center text-white text-2xl font-bold mb-2">Event Countdown</div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center bg-orange-500/90 px-6 py-4 rounded-xl shadow-lg">
                <span className="text-3xl font-extrabold text-white">02</span>
                <span className="text-xs font-semibold text-white/80 mt-1">DAYS</span>
              </div>
              <div className="flex flex-col items-center bg-orange-500/80 px-6 py-4 rounded-xl shadow-lg">
                <span className="text-3xl font-extrabold text-white">{String(hours).padStart(2, '0')}</span>
                <span className="text-xs font-semibold text-white/80 mt-1">HOURS</span>
              </div>
              <div className="flex flex-col items-center bg-orange-500/70 px-6 py-4 rounded-xl shadow-lg">
                <span className="text-3xl font-extrabold text-white">{String(minutes).padStart(2, '0')}</span>
                <span className="text-xs font-semibold text-white/80 mt-1">MINUTES</span>
              </div>
              <div className="flex flex-col items-center bg-orange-500/60 px-6 py-4 rounded-xl shadow-lg">
                <span className="text-3xl font-extrabold text-white">{String(seconds).padStart(2, '0')}</span>
                <span className="text-xs font-semibold text-white/80 mt-1">SECONDS</span>
              </div>
            </div>
          </div>
          <a
            href="mailto:mepcofiesta25@gmail.com?subject=Legacy 2025 - Urgent Assistance Required&body=Hello,%0D%0A%0D%0AI need assistance with:%0D%0A%0D%0AThank you."
            className="inline-flex items-center px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold shadow-lg transition-all duration-200 text-lg mt-2"
          >
            <Mail className="w-5 h-5 mr-2" strokeWidth={1.5} />
            Contact Support
          </a>
          <div className="mt-8 text-xs text-gray-400 text-center">
            &copy; {new Date().getFullYear()} Legacy '25. All rights reserved.
          </div>
        </div>
      </div>
      {/* Custom Animations */}
      <style>{`
        @keyframes spin-slow { 100% { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
        @keyframes spin-reverse { 100% { transform: rotate(-360deg); } }
        .animate-spin-reverse { animation: spin-reverse 12s linear infinite; }
        @keyframes bounce-slow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .animate-bounce-slow { animation: bounce-slow 2.5s infinite; }
      `}</style>
    </div>
  );
};

export default MaintenancePage;

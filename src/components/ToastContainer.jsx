import { useEffect, useState } from "react";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const ToastItem = ({ toast, onRemove }) => {
  const { theme } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Auto-dismiss timer
    const duration = 5000; // 5 seconds
    const interval = 50;
    let elapsed = 0;

    const progressTimer = setInterval(() => {
      if (!isPaused) {
        elapsed += interval;
        const remaining = ((duration - elapsed) / duration) * 100;
        setProgress(Math.max(0, remaining));

        if (elapsed >= duration) {
          setIsExiting(true);
          setTimeout(() => onRemove(toast.id), 300);
          clearInterval(progressTimer);
        }
      }
    }, interval);

    return () => clearInterval(progressTimer);
  }, [toast.id, onRemove, isPaused]);

  const handleRemove = () => {
    setIsExiting(true);
    setTimeout(() => onRemove(toast.id), 300);
  };

  const getToastStyles = () => {
    const baseStyles =
      "relative flex items-start gap-3 p-4 rounded-2xl border backdrop-blur-md transition-all duration-300 ease-out shadow-lg";

    const typeStyles = {
      success:
        theme === "dark"
          ? "bg-green-900/80 border-green-600/60 text-green-100 shadow-green-900/50"
          : "bg-green-50/95 border-green-300 text-green-800 shadow-green-200/60",
      error:
        theme === "dark"
          ? "bg-red-900/80 border-red-600/60 text-red-100 shadow-red-900/50"
          : "bg-red-50/95 border-red-300 text-red-800 shadow-red-200/60",
      warning:
        theme === "dark"
          ? "bg-yellow-900/80 border-yellow-600/60 text-yellow-100 shadow-yellow-900/50"
          : "bg-yellow-50/95 border-yellow-300 text-yellow-800 shadow-yellow-200/60",
      info:
        theme === "dark"
          ? "bg-blue-900/80 border-blue-600/60 text-blue-100 shadow-blue-900/50"
          : "bg-blue-50/95 border-blue-300 text-blue-800 shadow-blue-200/60",
    };

    const animationStyles = isExiting
      ? "transform translate-x-full opacity-0 scale-95"
      : isVisible
      ? "transform translate-x-0 opacity-100 scale-100"
      : "transform translate-x-full opacity-0 scale-95";

    return `${baseStyles} ${typeStyles[toast.type]} ${animationStyles}`;
  };

  const getIcon = () => {
    const iconClass = "w-5 h-5 mt-0.5 flex-shrink-0";
    const iconColor = theme === "dark" ? "text-current" : "text-current";

    switch (toast.type) {
      case "success":
        return (
          <CheckCircle
            className={`${iconClass} ${iconColor}`}
            strokeWidth={1.5}
          />
        );
      case "error":
        return (
          <XCircle className={`${iconClass} ${iconColor}`} strokeWidth={1.5} />
        );
      case "warning":
        return (
          <AlertTriangle
            className={`${iconClass} ${iconColor}`}
            strokeWidth={1.5}
          />
        );
      case "info":
      default:
        return (
          <Info className={`${iconClass} ${iconColor}`} strokeWidth={1.5} />
        );
    }
  };

  return (
    <div
      className={getToastStyles()}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}>
      {getIcon()}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-relaxed break-words">
          {toast.message}
        </p>
      </div>
      <button
        onClick={handleRemove}
        className={`flex-shrink-0 ml-2 p-1.5 rounded-lg transition-colors ${
          theme === "dark"
            ? "hover:bg-white/20 text-white/70 hover:text-white"
            : "hover:bg-black/10 text-gray-600 hover:text-gray-800"
        }`}>
        <X className="w-4 h-4" strokeWidth={1.5} />
      </button>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10 rounded-b-2xl overflow-hidden">
        <div
          className={`h-full transition-all duration-75 ease-linear ${
            toast.type === "success"
              ? "bg-green-500"
              : toast.type === "error"
              ? "bg-red-500"
              : toast.type === "warning"
              ? "bg-yellow-500"
              : "bg-blue-500"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default function ToastContainer() {
  const { toasts, remove } = useToast();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 left-4 sm:left-auto z-[10000] space-y-3 max-w-full sm:max-w-sm w-full sm:w-auto pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onRemove={remove} />
        </div>
      ))}
    </div>
  );
}

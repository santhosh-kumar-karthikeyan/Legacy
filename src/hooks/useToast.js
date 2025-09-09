import { useContext } from "react";
import { ToastContext } from "../contexts/ToastContext";

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  const { toasts, addToast, removeToast, clearAllToasts } = context;

  // Convenience methods
  const success = (message, duration = 5000) =>
    addToast(message, "success", duration);
  const error = (message, duration = 7000) =>
    addToast(message, "error", duration);
  const warning = (message, duration = 6000) =>
    addToast(message, "warning", duration);
  const info = (message, duration = 5000) =>
    addToast(message, "info", duration);

  return {
    toasts,
    toast: addToast,
    showToast: addToast, // Alias for compatibility
    success,
    error,
    warning,
    info,
    remove: removeToast,
    clear: clearAllToasts,
  };
};

import { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useToast } from "../hooks/useToast";
import { userAPI } from "../services/userAPI";
import { Eye, EyeOff, Lock, Check, X } from "lucide-react";

export default function ChangePassword({ isOpen, onClose }) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordStrength, setPasswordStrength] = useState({
    hasLength: false,
    hasLetter: false,
    hasNumber: false,
    hasSpecialChar: false,
  });

  // ESC key handler
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.keyCode === 27) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => {
        document.removeEventListener("keydown", handleEsc);
      };
    }
  }, [isOpen, onClose]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "newPassword") {
      setPasswordStrength({
        hasLength: value.length >= 6,
        hasLetter: /[a-zA-Z]/.test(value),
        hasNumber: /\d/.test(value),
        hasSpecialChar: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value),
      });
    }
  };

  const isPasswordStrong = Object.values(passwordStrength).every(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }

    if (!isPasswordStrong) {
      showToast(
        "Please ensure your new password meets all requirements",
        "error"
      );
      return;
    }

    setLoading(true);
    try {
      await userAPI.changePassword(
        formData.currentPassword,
        formData.newPassword
      );

      showToast("Password changed successfully!", "success");
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordStrength({
        hasLength: false,
        hasLetter: false,
        hasNumber: false,
        hasSpecialChar: false,
      });
      onClose();
    } catch (err) {
      showToast(
        err.message || "An error occurred while changing password",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}>
      <div
        className={`rounded-3xl shadow-2xl max-w-md w-full mx-4 border-2 backdrop-blur-xl transition-all duration-300 ${
          theme === "dark"
            ? "bg-white/5 border-white/20 text-white shadow-black/50"
            : "bg-white/90 border-white/40 text-gray-900 shadow-gray-900/10"
        }`}
        onClick={(e) => e.stopPropagation()}>
        <div
          className={`flex items-center justify-between p-6 border-b-2 ${
            theme === "dark" ? "border-white/20" : "border-gray-200/50"
          }`}>
          <h3
            className={`text-lg font-semibold flex items-center ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
            <Lock className="w-5 h-5 mr-2" />
            Change Password
          </h3>
          <button
            onClick={onClose}
            className={`transition-colors duration-200 ${
              theme === "dark"
                ? "text-gray-400 hover:text-gray-200"
                : "text-gray-400 hover:text-gray-600"
            }`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Current Password */}
          <div>
            <label
              className={`block text-sm font-medium mb-2 ${
                theme === "dark" ? "text-gray-300" : "text-gray-700"
              }`}>
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleInputChange}
                required
                className={`w-full px-3 py-2 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 ${
                  theme === "dark"
                    ? "bg-white/5 border-white/10 text-white placeholder-gray-400 focus:ring-blue-500/50 focus:border-blue-500/50"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500"
                }`}
                placeholder="Enter your current password"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className={`absolute inset-y-0 right-0 pr-3 flex items-center transition-colors duration-200 ${
                  theme === "dark"
                    ? "text-gray-400 hover:text-gray-200"
                    : "text-gray-400 hover:text-gray-600"
                }`}>
                {showCurrentPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label
              className={`block text-sm font-medium mb-2 ${
                theme === "dark" ? "text-gray-300" : "text-gray-700"
              }`}>
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleInputChange}
                required
                className={`w-full px-3 py-2 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 ${
                  theme === "dark"
                    ? "bg-white/5 border-white/10 text-white placeholder-gray-400 focus:ring-blue-500/50 focus:border-blue-500/50"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500"
                }`}
                placeholder="Enter your new password"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className={`absolute inset-y-0 right-0 pr-3 flex items-center transition-colors duration-200 ${
                  theme === "dark"
                    ? "text-gray-400 hover:text-gray-200"
                    : "text-gray-400 hover:text-gray-600"
                }`}>
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Password Strength Indicator */}
            {formData.newPassword && (
              <div className="mt-2 space-y-1">
                <div
                  className={`text-xs mb-1 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }`}>
                  Password Requirements:
                </div>
                <div className="space-y-1">
                  <div
                    className={`flex items-center text-xs ${
                      passwordStrength.hasLength
                        ? theme === "dark"
                          ? "text-green-400"
                          : "text-green-600"
                        : theme === "dark"
                        ? "text-gray-500"
                        : "text-gray-400"
                    }`}>
                    {passwordStrength.hasLength ? (
                      <Check className="w-3 h-3 mr-1" />
                    ) : (
                      <X className="w-3 h-3 mr-1" />
                    )}
                    At least 6 characters
                  </div>
                  <div
                    className={`flex items-center text-xs ${
                      passwordStrength.hasLetter
                        ? theme === "dark"
                          ? "text-green-400"
                          : "text-green-600"
                        : theme === "dark"
                        ? "text-gray-500"
                        : "text-gray-400"
                    }`}>
                    {passwordStrength.hasLetter ? (
                      <Check className="w-3 h-3 mr-1" />
                    ) : (
                      <X className="w-3 h-3 mr-1" />
                    )}
                    Contains letters
                  </div>
                  <div
                    className={`flex items-center text-xs ${
                      passwordStrength.hasNumber
                        ? theme === "dark"
                          ? "text-green-400"
                          : "text-green-600"
                        : theme === "dark"
                        ? "text-gray-500"
                        : "text-gray-400"
                    }`}>
                    {passwordStrength.hasNumber ? (
                      <Check className="w-3 h-3 mr-1" />
                    ) : (
                      <X className="w-3 h-3 mr-1" />
                    )}
                    Contains numbers
                  </div>
                  <div
                    className={`flex items-center text-xs ${
                      passwordStrength.hasSpecialChar
                        ? theme === "dark"
                          ? "text-green-400"
                          : "text-green-600"
                        : theme === "dark"
                        ? "text-gray-500"
                        : "text-gray-400"
                    }`}>
                    {passwordStrength.hasSpecialChar ? (
                      <Check className="w-3 h-3 mr-1" />
                    ) : (
                      <X className="w-3 h-3 mr-1" />
                    )}
                    Contains special characters
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              className={`block text-sm font-medium mb-2 ${
                theme === "dark" ? "text-gray-300" : "text-gray-700"
              }`}>
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                className={`w-full px-3 py-2 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 ${
                  theme === "dark"
                    ? "bg-white/5 border-white/10 text-white placeholder-gray-400 focus:ring-blue-500/50 focus:border-blue-500/50"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500"
                }`}
                placeholder="Confirm your new password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className={`absolute inset-y-0 right-0 pr-3 flex items-center transition-colors duration-200 ${
                  theme === "dark"
                    ? "text-gray-400 hover:text-gray-200"
                    : "text-gray-400 hover:text-gray-600"
                }`}>
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {formData.confirmPassword &&
              formData.newPassword !== formData.confirmPassword && (
                <p
                  className={`mt-1 text-xs flex items-center ${
                    theme === "dark" ? "text-red-400" : "text-red-600"
                  }`}>
                  <X className="w-3 h-3 mr-1" />
                  Passwords do not match
                </p>
              )}
          </div>

          {/* Submit Button */}
          <div
            className={`flex justify-end space-x-3 pt-4 border-t ${
              theme === "dark" ? "border-white/10" : "border-gray-200"
            }`}>
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 border rounded-xl text-sm font-medium transition-all duration-200 ${
                theme === "dark"
                  ? "border-white/10 text-gray-300 hover:bg-white/5"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                loading ||
                !isPasswordStrong ||
                formData.newPassword !== formData.confirmPassword
              }
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100"
                  : "bg-gray-900 text-white hover:bg-gray-800"
              }`}>
              {loading ? "Changing..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

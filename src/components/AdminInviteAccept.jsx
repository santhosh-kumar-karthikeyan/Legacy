import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { adminAPI } from "../services/adminAPI";

export default function AdminInviteAccept() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const { checkAuthStatus } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [validToken, setValidToken] = useState(null);

  const formik = useFormik({
    initialValues: {
      name: "",
      dept: "CSE",
      password: "",
      confirmPassword: "",
      gender: "Male",
      club: "Blue Sky Forum",
    },
    validate: validate,
    onSubmit: handleAcceptInvite,
  });

  function validate(values) {
    const errors = {};
    if (!values.name) errors.name = "Name is required";
    if (!values.password) errors.password = "Password is required";
    else if (values.password.length < 4)
      errors.password = "Password must be at least 4 characters";
    if (!values.confirmPassword)
      errors.confirmPassword = "Please confirm your password";
    else if (values.password !== values.confirmPassword)
      errors.confirmPassword = "Passwords do not match";
    if (!values.club) errors.club = "Club selection is required";
    return errors;
  }

  async function handleAcceptInvite(values) {
    setIsLoading(true);

    try {
      const response = await adminAPI.acceptAdminInvite(token, values);
      if (response.success) {
        // Store token and user data
        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.user));

        success("Admin invitation accepted successfully!");

        // Refresh auth state to ensure user is properly authenticated
        await checkAuthStatus();

        // Small delay to ensure auth state is updated
        setTimeout(() => {
          // Navigate to admin dashboard
          navigate("/admin/dashboard");
        }, 100);
      } else {
        error(response.message || "Failed to accept invitation");
      }
    } catch {
      error("An error occurred while accepting the invitation");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!token) {
      setValidToken(false);
      return;
    }
    setValidToken(true);
  }, [token]);

  if (validToken === false) {
    return (
      <main className="min-h-screen flex flex-col justify-center items-center p-4 bg-slate-50">
  <div className="bg-white p-8 rounded-2xl shadow border border-red-200 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-red-800 mb-2">
            Invalid Invitation Link
          </h2>
          <p className="text-red-600 mb-6">
            This invitation link is invalid or has expired.
          </p>
          <button
            onClick={() => navigate("/")}
            className="bg-slate-700 hover:bg-slate-800 text-white font-medium py-2 px-6 rounded-lg">
            Go Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-5 bg-slate-50">
  <section className="bg-white p-8 sm:p-12 w-full max-w-lg space-y-6 rounded-2xl shadow border border-slate-200 mx-4">
        <header className="text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-slate-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
              />
            </svg>
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-800 mb-2">
            Accept Admin Invitation
          </h2>
          <p className="text-slate-600 text-sm">
            Complete your profile to become an admin for FIESTA 2025
          </p>
        </header>

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <fieldset className="flex flex-col gap-2 sm:gap-3">
            <label
              htmlFor="name"
              className="text-sm sm:text-base font-medium text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              id="name"
              placeholder="Enter your full name"
              className="bg-white border border-slate-300 rounded-lg p-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              onChange={formik.handleChange}
              value={formik.values.name}
              onBlur={formik.handleBlur}
              disabled={isLoading}
            />
            {formik.touched.name && formik.errors.name && (
              <small className="text-red-600 text-xs sm:text-sm font-medium">
                {formik.errors.name}
              </small>
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-2 sm:gap-3">
            <label
              htmlFor="dept"
              className="text-sm sm:text-base font-medium text-slate-700">
              Department
            </label>
            <select
              name="dept"
              id="dept"
              className="bg-white border border-slate-300 rounded-lg p-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              onChange={formik.handleChange}
              value={formik.values.dept}
              onBlur={formik.handleBlur}
              disabled={isLoading}>
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
              <option value="CHEM">CHEM</option>
              <option value="BME">BME</option>
              <option value="Staff">Staff</option>
            </select>
          </fieldset>

          <fieldset className="flex flex-col gap-2 sm:gap-3">
            <label
              htmlFor="club"
              className="text-sm sm:text-base font-medium text-slate-700">
              Club / Organization
            </label>
            <select
              name="club"
              id="club"
              className="bg-white border border-slate-300 rounded-lg p-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              onChange={formik.handleChange}
              value={formik.values.club}
              onBlur={formik.handleBlur}
              disabled={isLoading}>
              <option value="Blue Sky Forum">Blue Sky Forum</option>
              <option value="Readers' Club">Readers' Club</option>
              <option value="Photography Club">Photography Club</option>
              <option value="Dance Club">Dance Club</option>
              <option value="Music Club">Music Club</option>
              <option value="Drama Club">Drama Club</option>
              <option value="Tech Club">Tech Club</option>
              <option value="Literary Club">Literary Club</option>
              <option value="Sports Club">Sports Club</option>
              <option value="Cultural Club">Cultural Club</option>
            </select>
            {formik.touched.club && formik.errors.club && (
              <small className="text-red-600 text-xs sm:text-sm font-medium">
                {formik.errors.club}
              </small>
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-2 sm:gap-3">
            <label
              htmlFor="password"
              className="text-sm sm:text-base font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              name="password"
              id="password"
              placeholder="Enter password"
              className="bg-white border border-slate-300 rounded-lg p-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              onChange={formik.handleChange}
              value={formik.values.password}
              onBlur={formik.handleBlur}
              disabled={isLoading}
            />
            {formik.touched.password && formik.errors.password && (
              <small className="text-red-600 text-xs sm:text-sm font-medium">
                {formik.errors.password}
              </small>
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-2 sm:gap-3">
            <label
              htmlFor="confirmPassword"
              className="text-sm sm:text-base font-medium text-slate-700">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              placeholder="Confirm password"
              className="bg-white border border-slate-300 rounded-lg p-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              onChange={formik.handleChange}
              value={formik.values.confirmPassword}
              onBlur={formik.handleBlur}
              disabled={isLoading}
            />
            {formik.touched.confirmPassword &&
              formik.errors.confirmPassword && (
                <small className="text-red-600 text-xs sm:text-sm font-medium">
                  {formik.errors.confirmPassword}
                </small>
              )}
          </fieldset>

          <div className="flex gap-4">
            <fieldset className="flex flex-col gap-2 sm:gap-3 flex-1">
              <label
                htmlFor="gender"
                className="text-sm sm:text-base font-medium text-slate-700">
                Gender
              </label>
              <select
                name="gender"
                id="gender"
                className="bg-white border border-slate-300 rounded-lg p-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                onChange={formik.handleChange}
                value={formik.values.gender}
                onBlur={formik.handleBlur}
                disabled={isLoading}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </fieldset>
          </div>

          <section className="flex items-center justify-center w-full mt-6">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-slate-700 rounded-lg text-white p-3 px-6 sm:px-8 text-sm sm:text-base font-semibold hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 active:bg-slate-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              {isLoading
                ? "Accepting Invitation..."
                : "Accept Admin Invitation"}
            </button>
          </section>
        </form>

        <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="flex items-start">
            <svg
              className="w-5 h-5 text-slate-400 mt-0.5 mr-2 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="text-sm text-slate-600">
              <p className="font-medium text-slate-700 mb-1">
                Admin Account Setup:
              </p>
              <ul className="space-y-1 text-xs">
                <li>• Select your club/organization to group admin access</li>
                <li>
                  • Your account will have admin privileges upon completion
                </li>
                <li>• You can invite other users to become admins later</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

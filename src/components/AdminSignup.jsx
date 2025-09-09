import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, Calendar, Mail, User, Shield } from "lucide-react";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../contexts/ThemeContext";

const AdminSignup = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { checkAuthStatus } = useAuth();
  const { theme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [inviteDetails, setInviteDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Validation schema for admin signup
  const validationSchema = Yup.object({
    name: Yup.string()
      .min(2, "Name must be at least 2 characters")
      .required("Name is required"),
    password: Yup.string()
      .min(8, "Password must be at least 8 characters")
      .matches(
        /(?=.*[a-z])/,
        "Password must contain at least one lowercase letter"
      )
      .matches(
        /(?=.*[A-Z])/,
        "Password must contain at least one uppercase letter"
      )
      .matches(/(?=.*\d)/, "Password must contain at least one number")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Passwords must match")
      .required("Please confirm your password"),
    gender: Yup.string()
      .oneOf(["Male", "Female", "Other"], "Please select a valid gender")
      .required("Gender is required"),
  });

  useEffect(() => {
    const fetchInviteDetails = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/v1/admin/invite/${token}`
        );
        const data = await response.json();

        if (data.success) {
          setInviteDetails(data.data);
        } else {
          showToast("Invalid or expired invitation link", "error");
          navigate("/login");
        }
      } catch (error) {
        console.error("Error fetching invite details:", error);
        showToast("Failed to load invitation details", "error");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchInviteDetails();
  }, [token, showToast, navigate]);

  const handleSubmit = async (values, { setFieldError }) => {
    setSubmitting(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/v1/admin/signup/${token}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: values.name,
            password: values.password,
            gender: values.gender,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        // Store token and user data
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        showToast("Admin account created successfully!", "success");

        // Refresh auth state to ensure user is properly authenticated
        await checkAuthStatus();

        // Small delay to ensure auth state is updated
        setTimeout(() => {
          // Navigate to admin dashboard
          navigate("/admin/dashboard");
        }, 100);
      } else {
        if (data.message.includes("email already exists")) {
          setFieldError("general", "An account with this email already exists");
        } else {
          setFieldError("general", data.message || "Signup failed");
        }
      }
    } catch (error) {
      console.error("Signup error:", error);
      setFieldError("general", "Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "dark" ? "bg-gray-900" : "bg-gray-50"
        }`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p
            className={`mt-4 ${
              theme === "dark" ? "text-gray-300" : "text-gray-600"
            }`}>
            Loading invitation details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 ${
        theme === "dark" ? "bg-gray-900" : "bg-gray-50"
      }`}>
      <div className="max-w-md mx-auto">
        <div
          className={`rounded-xl shadow-lg p-8 ${
            theme === "dark" ? "bg-gray-800 border border-gray-700" : "bg-white"
          }`}>
          {/* Header */}
          <div className="text-center mb-8">
            <div
              className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                theme === "dark" ? "bg-blue-900" : "bg-blue-100"
              }`}>
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <h2
              className={`text-2xl font-bold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
              Complete Admin Registration
            </h2>
            <p
              className={`mt-2 text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              You've been invited to be an event admin
            </p>
          </div>

          {/* Invitation Details */}
          {inviteDetails && (
            <div
              className={`mb-6 p-4 rounded-lg ${
                theme === "dark"
                  ? "bg-gray-700 border border-gray-600"
                  : "bg-blue-50 border border-blue-200"
              }`}>
              <h3
                className={`font-semibold mb-2 ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Event Assignment
              </h3>
              <div className="space-y-1 text-sm">
                <p
                  className={
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }>
                  <span className="font-medium">Event:</span>{" "}
                  {inviteDetails.event.name}
                </p>
                <p
                  className={
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }>
                  <span className="font-medium">Club:</span>{" "}
                  {inviteDetails.clubName}
                </p>
                <p
                  className={
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }>
                  <span className="font-medium">Type:</span>{" "}
                  {inviteDetails.event.event_type}
                </p>
                <p
                  className={
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }>
                  <span className="font-medium">Email:</span>{" "}
                  {inviteDetails.email}
                </p>
              </div>
            </div>
          )}

          {/* Signup Form */}
          <Formik
            initialValues={{
              name: "",
              password: "",
              confirmPassword: "",
              gender: "",
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}>
            {({ errors, touched }) => (
              <Form className="space-y-6">
                {/* General Error */}
                {errors.general && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {errors.general}
                  </div>
                )}

                {/* Name Field */}
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Field
                      name="name"
                      type="text"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        theme === "dark"
                          ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                          : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                      } ${errors.name && touched.name ? "border-red-500" : ""}`}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <ErrorMessage
                    name="name"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>

                {/* Password Field */}
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                    Password *
                  </label>
                  <div className="relative">
                    <Field
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className={`w-full pl-4 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        theme === "dark"
                          ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                          : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                      } ${
                        errors.password && touched.password
                          ? "border-red-500"
                          : ""
                      }`}
                      placeholder="Create a strong password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  <ErrorMessage
                    name="password"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>

                {/* Confirm Password Field */}
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                    Confirm Password *
                  </label>
                  <Field
                    name="confirmPassword"
                    type="password"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                    } ${
                      errors.confirmPassword && touched.confirmPassword
                        ? "border-red-500"
                        : ""
                    }`}
                    placeholder="Confirm your password"
                  />
                  <ErrorMessage
                    name="confirmPassword"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>

                {/* Gender Field */}
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
                    Gender *
                  </label>
                  <Field
                    as="select"
                    name="gender"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "bg-white border-gray-300 text-gray-900"
                    } ${
                      errors.gender && touched.gender ? "border-red-500" : ""
                    }`}>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </Field>
                  <ErrorMessage
                    name="gender"
                    component="p"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                  {submitting ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Creating Account...
                    </div>
                  ) : (
                    "Complete Registration"
                  )}
                </button>
              </Form>
            )}
          </Formik>

          {/* Footer */}
          <div className="mt-6 text-center">
            <p
              className={`text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-blue-600 hover:text-blue-700 font-medium">
                Sign in here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSignup;

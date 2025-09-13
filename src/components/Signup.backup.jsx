// This file has been removed. Use PaymentSignup instead.
import { useFormik } from "formik";
import { useState, useEffect } from "react";
import qrImage from "../assets/GooglePay_QR.png"; // Replace with your actual QR code image path
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { getCollegesList, getCityByCollege } from "../utils/collegeUtils";
import {
  User,
  Calendar,
  GraduationCap,
  Mail,
  Lock,
  Phone,
  Users,
} from "lucide-react";

export default function Signup() {
  const { signup } = useAuth();
  const { success, error } = useToast();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const navigate = useNavigate();
  

  // Education data structure based on Indian standards
  const educationData = {
    UG: {
      degrees: {
        "BE": {
          name: "Bachelor of Engineering",
          departments: [
            "Computer Science Engineering",
            "Electronics and Communication Engineering", 
            "Electrical and Electronics Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biomedical Engineering",
            "Aerospace Engineering",
            "Automobile Engineering",
            "Information Technology",
            "Other"
          ],
          years: ["1", "2", "3", "4"]
        },
        "BTech": {
          name: "Bachelor of Technology",
          departments: [
            "Computer Science and Engineering",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biotechnology",
            "Other"
          ],
          years: ["1", "2", "3", "4"]
        },
        "BSc": {
          name: "Bachelor of Science",
          departments: [
            "Computer Science",
            "Information Technology",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Biology",
            "Biotechnology",
            "Microbiology",
            "Environmental Science",
            "Statistics",
            "Other"
          ],
          years: ["1", "2", "3"]
        },
        "BCA": {
          name: "Bachelor of Computer Applications",
          departments: [
            "Computer Applications",
            "Software Development",
            "Information Technology",
            "Other"
          ],
          years: ["1", "2", "3"]
        },
        "BA": {
          name: "Bachelor of Arts",
          departments: [
            "English",
            "Tamil",
            "Hindi",
            "History",
            "Economics",
            "Political Science",
            "Psychology",
            "Sociology",
            "Philosophy",
            "Literature",
            "Other"
          ],
          years: ["1", "2", "3"]
        },
        "BCom": {
          name: "Bachelor of Commerce",
          departments: [
            "Commerce",
            "Accounting and Finance",
            "Business Administration",
            "Banking and Insurance",
            "Other"
          ],
          years: ["1", "2", "3"]
        },
        "BBA": {
          name: "Bachelor of Business Administration",
          departments: [
            "Business Administration",
            "Marketing",
            "Finance",
            "Human Resources",
            "Operations Management",
            "Other"
          ],
          years: ["1", "2", "3"]
        }
      }
    },
    PG: {
      degrees: {
        "ME": {
          name: "Master of Engineering",
          departments: [
            "Computer Science Engineering",
            "Electronics and Communication Engineering",
            "Electrical and Electronics Engineering", 
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biomedical Engineering",
            "Other"
          ],
          years: ["1", "2"]
        },
        "MTech": {
          name: "Master of Technology",
          departments: [
            "Computer Science and Engineering",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Other"
          ],
          years: ["1", "2"]
        },
        "MSc": {
          name: "Master of Science",
          departments: [
            "Computer Science",
            "Information Technology",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Biology",
            "Biotechnology",
            "Environmental Science",
            "Other"
          ],
          years: ["1", "2"]
        },
        "MCA": {
          name: "Master of Computer Applications",
          departments: [
            "Computer Applications",
            "Software Engineering",
            "Information Technology",
            "Other"
          ],
          years: ["1", "2", "3"]
        },
        "MA": {
          name: "Master of Arts",
          departments: [
            "English",
            "Tamil",
            "Hindi",
            "History",
            "Economics",
            "Political Science",
            "Psychology",
            "Sociology",
            "Other"
          ],
          years: ["1", "2"]
        },
        "MCom": {
          name: "Master of Commerce",
          departments: [
            "Commerce",
            "Accounting and Finance",
            "Business Administration",
            "Other"
          ],
          years: ["1", "2"]
        },
        "MBA": {
          name: "Master of Business Administration",
          departments: [
            "General Management",
            "Finance",
            "Marketing",
            "Human Resources",
            "Operations Management",
            "Information Technology",
            "Other"
          ],
          years: ["1", "2"]
        }
      }
    },
    PhD: {
      degrees: {
        "PhD": {
          name: "Doctor of Philosophy",
          departments: [
            "Computer Science",
            "Electronics and Communication",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Biology",
            "English",
            "Economics",
            "Management",
            "Other"
          ],
          years: ["1", "2", "3", "4", "5"]
        }
      }
    }
  };

  const formik = useFormik({
    initialValues: {
      name: "",
      level: "",
      degree: "",
      dept: "",
      customDept: "",
      year: "",
      email: "",
      password: "",
      confirmPassword: "",
      gender: "",
      phoneNumber: "",
      college: "",
      city: "",
    },
    validate: (values) => {
      const errors = validate(values);
      console.log("Formik validate called", values, errors);
      return errors;
    },
    onSubmit: async (values) => {
      console.log("[LOG] Formik onSubmit called", values);
      
      setIsLoading(true);
      try {
        const response = await fetch("/api/v1/user/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        });

        const result = await response.json();

        if (result.success) {
          success("Signup successful! Please check your email for OTP verification.");
          setUserEmail(values.email);
          setShowOTPModal(true);
          formik.resetForm();
        } else {
          error(result.message || "Signup failed");
        }
      } catch (err) {
        console.error("Error in signup:", err);
        error("Signup failed. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
  });

  // Helper functions to get available options
  const getAvailableDegrees = (level) => {
    if (!level || !educationData[level]) return [];
    return Object.keys(educationData[level].degrees);
  };

  const getAvailableDepartments = (level, degree) => {
    if (!level || !degree || !educationData[level]?.degrees[degree]) return [];
    return educationData[level].degrees[degree].departments;
  };

  const getAvailableYears = (level, degree) => {
    if (!level || !degree || !educationData[level]?.degrees[degree]) return [];
    return educationData[level].degrees[degree].years;
  };

  // Handle field changes and reset dependent fields
  const handleLevelChange = (level) => {
    formik.setFieldValue("level", level);
    formik.setFieldValue("degree", "");
    formik.setFieldValue("dept", "");
    formik.setFieldValue("customDept", "");
    formik.setFieldValue("year", "");
  };

  const handleDegreeChange = (degree) => {
    formik.setFieldValue("degree", degree);
    formik.setFieldValue("dept", "");
    formik.setFieldValue("customDept", "");
    formik.setFieldValue("year", "");
  };

  const handleDepartmentChange = (dept) => {
    formik.setFieldValue("dept", dept);
    formik.setFieldValue("year", "");
  };

  // Update city when college changes
  useEffect(() => {
    console.log("useEffect: college changed", formik.values.college);
    if (formik.values.college) {
      const city = getCityByCollege(formik.values.college);
      console.log("Auto-filling city:", city);
      formik.setFieldValue("city", city);
    } else {
      formik.setFieldValue("city", "");
    }
  }, [formik.values.college]);

  function validate(values) {
    const errors = {};
    // Log every validation run
    console.log("validate() called", values);

    if (!values.name) errors.name = "Name is required";
    else if (values.name.length < 2)
      errors.name = "Name must be at least 2 characters";

    if (!values.level) errors.level = "Level is required";
    if (!values.degree) errors.degree = "Degree is required";
    if (!values.dept) errors.dept = "Department is required";
    if (values.dept === "Other" && !values.customDept) {
      errors.customDept = "Please specify your department";
    }
    if (!values.year) errors.year = "Year is required";

    if (!values.email) errors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(values.email))
      errors.email = "Please enter a valid email address";

    if (!values.password) errors.password = "Password is required";
    else if (values.password.length < 6)
      errors.password = "Password must be at least 6 characters";

    if (!values.confirmPassword)
      errors.confirmPassword = "Please confirm your password";
    else if (values.password !== values.confirmPassword)
      errors.confirmPassword = "Passwords do not match";

    if (!values.gender) errors.gender = "Gender is required";

    if (!values.phoneNumber) errors.phoneNumber = "Phone number is required";
    else if (!/^[6-9]\d{9}$/.test(values.phoneNumber))
      errors.phoneNumber = "Please enter a valid 10-digit mobile number";

    console.log("validate() errors", errors);
    return errors;
  }

async function handleSignup(values) {
  console.log("handleSignup called", values);
  setIsLoading(true);

  const signupData = {
    name: values.name,
    level: values.level,
    degree: values.degree,
    dept: values.dept === "Other" ? values.customDept : values.dept,
    year: values.year,
    email: values.email,
    password: values.password,
    gender: values.gender,
    phoneNumber: values.phoneNumber,
    college: values.college,
    city: values.city,
  };

  console.log("signupData to be sent:", signupData);

  try {
    const result = await signup(signupData);
    console.log("signup() result:", result);

    if (result.success) {
      success("Registration successful! Please check your email for the OTP code.");
      setUserEmail(values.email);
      setShowOTPModal(true);
      formik.resetForm();
    } else {
      error(result.message || "Registration failed");
    }
  } catch (err) {
    console.error("handleSignup error:", err);
    error(err.message || "Registration failed");
  } finally {
    setIsLoading(false);
  }
}

// OTP verification function
const handleOTPVerification = async () => {
  if (!otp || otp.length !== 6) {
    error("Please enter a valid 6-digit OTP");
    return;
  }

  setOtpLoading(true);
  try {
    const response = await fetch("/api/v1/user/verify-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        otp: otp,
      }),
    });

    const result = await response.json();

    if (result.success) {
      success("Email verified successfully! You can now log in.");
      setShowOTPModal(false);
      setOtp("");
      setUserEmail("");
      navigate("/auth/signin");
    } else {
      error(result.message || "OTP verification failed");
    }
  } catch (err) {
    console.error("OTP verification error:", err);
    error("OTP verification failed");
  } finally {
    setOtpLoading(false);
  }
};

// Resend OTP function
const handleResendOTP = async () => {
  setOtpLoading(true);
  try {
    const response = await fetch("/api/v1/user/resend-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
      }),
    });

    const result = await response.json();

    if (result.success) {
      success("New OTP sent to your email!");
      setOtp("");
    } else {
      error(result.message || "Failed to resend OTP");
    }
  } catch (err) {
    console.error("Resend OTP error:", err);
    error("Failed to resend OTP");
  } finally {
    setOtpLoading(false);
  }
};



  return (
    <main
      className={`min-h-screen flex items-center justify-center px-4 py-12 transition-all duration-300 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}
    >
      {/* QR Modal (theme-aware + glass-morphism to match form) */}
      {showQRModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
        >
          <div
            className={`w-full max-w-sm rounded-2xl border p-6 sm:p-8 relative transition-all duration-300 ${
              theme === "dark"
                ? "bg-gray-900/90 border-gray-800/60 shadow-2xl shadow-black/50"
                : "bg-white/95 border-gray-200/60 shadow-2xl shadow-gray-900/10"
            }`}
          >
            {/* Close (X) */}
            <button
              type="button"
              onClick={() => {
                setShowQRModal(false);
                setTransactionId("");
                setTransactionError("");
                setUpiId("");
                setUpiError("");
                console.log("[LOG] QR Modal cancelled (X)");
              }}
              className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition ${
                theme === "dark"
                  ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              }`}
              aria-label="Close payment modal"
              disabled={isLoading}
            >
              ×
            </button>

            {/* Header */}
            <h2
              id="qr-modal-title"
              className={`text-center text-lg font-bold mb-1 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              Payment Required
            </h2>

            {/* Fee + method note */}
            <p
              className={`text-center text-sm mb-4 ${
                theme === "dark" ? "text-gray-300" : "text-gray-700"
              }`}
            >
              Registration fee:{" "}
              <span className="font-semibold">₹300 per individual</span>.
              Payment via <span className="font-semibold">UPI only</span>.
            </p>

            {/* QR */}
            <img
              src={qrImage}
              alt="QR Code"
              className="mx-auto mb-4 max-h-48 rounded-lg select-none"
              draggable="false"
            />

            {/* Instructions */}
            <p
              className={`text-center text-sm mb-4 ${
                theme === "dark" ? "text-gray-300" : "text-gray-700"
              }`}
            >
              Scan the QR code above and pay. Enter your{" "}
              <span className="font-medium">UPI ID</span> and{" "}
              <span className="font-medium">Transaction ID</span> to continue.
            </p>

           

            {/* Transaction ID */}
            <div className="space-y-2">
              <label
                htmlFor="transactionId"
                className={`block text-xs font-medium uppercase tracking-wider ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Transaction ID
              </label>
              <input
                id="transactionId"
                type="text"
                className={`w-full rounded-xl border-0 px-4 py-3 text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                  theme === "dark"
                    ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                    : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                }`}
                placeholder="Enter Transaction ID"
                value={transactionId}
                onChange={(e) => {
                  setTransactionId(e.target.value);
                  setTransactionError("");
                  console.log(
                    "[LOG] Transaction ID input changed:",
                    e.target.value
                  );
                }}
                autoFocus
                disabled={isLoading}
                onKeyDown={async (e) => {
                  if (
                    e.key === "Enter" &&
                    transactionId.trim() &&
                    !isLoading
                  ) {
                    e.preventDefault();

                    // Validate UPI quickly before submit
                    const upiOk = /^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(
                      upiId.trim()
                    );
                    if (!upiOk) {
                      setUpiError("Enter a valid UPI ID (e.g., name@bank).");
                      return;
                    }

                    setShowQRModal(false);
                    console.log(
                      "[LOG] Submitting signup with UPI + transactionId (Enter):",
                      upiId.trim(),
                      transactionId.trim()
                    );
                    await handleSignup(
                      pendingSignupValues,
                      transactionId.trim(),
                      upiId.trim()
                    );
                    setTransactionId("");
                    setTransactionError("");
                    setUpiId("");
                    setUpiError("");
                    setPendingSignupValues(null);
                  }
                }}
              />
              {transactionError && (
                <p className="text-xs text-red-500 font-medium">
                  {transactionError}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-3">
              <button
                className={`flex-1 rounded-xl py-3 text-sm font-medium transition ${
                  theme === "dark"
                    ? "bg-gray-800 text-white hover:bg-gray-700 disabled:bg-gray-800/70 disabled:text-gray-400"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
                }`}
                onClick={() => {
                  setShowQRModal(false);
                  setTransactionId("");
                  setTransactionError("");
                  setUpiId("");
                  setUpiError("");
                  console.log("[LOG] QR Modal cancelled (button)");
                }}
                type="button"
                disabled={isLoading}
              >
                Cancel
              </button>

              <button
                className={`flex-1 rounded-xl py-3 text-sm font-medium transition disabled:opacity-60 ${
                  theme === "dark"
                    ? "bg-white text-black hover:bg-gray-100"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                }`}
                onClick={async (e) => {
                  e.preventDefault();

                  if (!transactionId.trim()) {
                    setTransactionError("Transaction ID is required");
                    console.log("[LOG] Transaction ID missing, cannot submit");
                    return;
                  }

                  setShowQRModal(false);
                  console.log(
                    "[LOG] Submitting signup with transactionId:",
                  
                    transactionId.trim()
                  );
                  await handleSignup(
                    pendingSignupValues,
                    transactionId.trim(),
                  );
                  setTransactionId("");
                  setTransactionError("");
                  setPendingSignupValues(null);
                }}
                type="button"
                disabled={isLoading || !transactionId.trim()}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-md">
        {/* Modern glass-morphism container */}
        <div
          className={`rounded-2xl p-8 space-y-8 border backdrop-blur-sm transition-all duration-300 ${
            theme === "dark"
              ? "bg-gray-900/80 border-gray-800/50 shadow-2xl shadow-black/50"
              : "bg-white/90 border-gray-200/50 shadow-2xl shadow-gray-900/10"
          }`}
        >
          {/* Minimalist header */}
          <div className="text-center space-y-6">
            <div className="space-y-3">
              <h1
                className={`text-2xl font-bold tracking-tight ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Create Account
              </h1>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Join Legacy 2025 and register for events
              </p>
            </div>
          </div>

          {/* Sleek form design */}
          <form onSubmit={formik.handleSubmit} className="space-y-5">
            {/* College Dropdown */}
            <div className="space-y-2">
              <label
                htmlFor="college"
                className={`block text-xs font-medium uppercase tracking-wider ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}
              >
                College Name
              </label>
              <div className="relative">
                <select
                  name="college"
                  id="college"
                  className={`w-full pl-4 pr-4 py-4 rounded-xl border-0 transition-all duration-200 appearance-none focus:outline-none focus:ring-2 text-sm ${
                    theme === "dark"
                      ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                      : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                  }`}
                  onChange={formik.handleChange}
                  value={formik.values.college}
                  onBlur={formik.handleBlur}
                  disabled={isLoading}
                >
                  <option value="">Select College</option>
                  {getCollegesList().map((college, idx) => (
                    <option key={college + "-" + idx} value={college}>
                      {college}
                    </option>
                  ))}
                </select>
              </div>
              {formik.touched.college && formik.errors.college && (
                <p className="text-xs text-red-500 font-medium mt-1">
                  {formik.errors.college}
                </p>
              )}
            </div>

            {/* City Field (auto-filled) */}
            <div className="space-y-2">
              <label
                htmlFor="city"
                className={`block text-xs font-medium uppercase tracking-wider ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}
              >
                City
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="city"
                  id="city"
                  placeholder="City will be auto-filled"
                  className={`w-full pl-4 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                    theme === "dark"
                      ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                      : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                  }`}
                  value={formik.values.city}
                  readOnly
                  disabled
                />
              </div>
            </div>

            {/* Name Field */}
            <div className="space-y-2">
              <label
                htmlFor="name"
                className={`block text-xs font-medium uppercase tracking-wider ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                    theme === "dark" ? "text-gray-500" : "text-gray-400"
                  }`}
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  name="name"
                  id="name"
                  placeholder="Enter your full name"
                  className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                    theme === "dark"
                      ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                      : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                  }`}
                  onChange={formik.handleChange}
                  value={formik.values.name}
                  onBlur={formik.handleBlur}
                  disabled={isLoading}
                />
              </div>
              {formik.touched.name && formik.errors.name && (
                <p className="text-xs text-red-500 font-medium mt-1">
                  {formik.errors.name}
                </p>
              )}
            </div>

            {/* Education Information - Level and Degree */}
            <div className="grid grid-cols-2 gap-4">
              {/* Level */}
              <div className="space-y-2">
                <label
                  htmlFor="level"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Level *
                </label>
                <div className="relative">
                  <GraduationCap
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <select
                    name="level"
                    id="level"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 appearance-none focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                    onChange={(e) => handleLevelChange(e.target.value)}
                    value={formik.values.level}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  >
                    <option value="">Select level</option>
                    <option value="UG">UG (Undergraduate)</option>
                    <option value="PG">PG (Postgraduate)</option>
                    <option value="PhD">PhD (Doctoral)</option>
                  </select>
                </div>
                {formik.touched.level && formik.errors.level && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.level}
                  </p>
                )}
              </div>

              {/* Degree */}
              <div className="space-y-2">
                <label
                  htmlFor="degree"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Degree *
                </label>
                <div className="relative">
                  <select
                    name="degree"
                    id="degree"
                    className={`w-full pl-4 pr-4 py-4 rounded-xl border-0 transition-all duration-200 appearance-none focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800 disabled:opacity-50"
                        : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white disabled:opacity-50"
                    }`}
                    onChange={(e) => handleDegreeChange(e.target.value)}
                    value={formik.values.degree}
                    onBlur={formik.handleBlur}
                    disabled={!formik.values.level || isLoading}
                  >
                    <option value="">Select degree</option>
                    {getAvailableDegrees(formik.values.level).map(degree => (
                      <option key={degree} value={degree}>
                        {degree} - {educationData[formik.values.level]?.degrees[degree]?.name}
                      </option>
                    ))}
                  </select>
                </div>
                {formik.touched.degree && formik.errors.degree && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.degree}
                  </p>
                )}
              </div>
            </div>

            {/* Department and Year */}
            <div className="grid grid-cols-2 gap-4">
              {/* Department */}
              <div className="space-y-2">
                <label
                  htmlFor="dept"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Department *
                </label>
                <div className="relative">
                  <select
                    name="dept"
                    id="dept"
                    className={`w-full pl-4 pr-4 py-4 rounded-xl border-0 transition-all duration-200 appearance-none focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800 disabled:opacity-50"
                        : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white disabled:opacity-50"
                    }`}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    value={formik.values.dept}
                    onBlur={formik.handleBlur}
                    disabled={!formik.values.degree || isLoading}
                  >
                    <option value="">Select department</option>
                    {getAvailableDepartments(formik.values.level, formik.values.degree).map(dept => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                {formik.touched.dept && formik.errors.dept && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.dept}
                  </p>
                )}
              </div>

              {/* Year of Study */}
              <div className="space-y-2">
                <label
                  htmlFor="year"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Year *
                </label>
                <div className="relative">
                  <Calendar
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <select
                    name="year"
                    id="year"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 appearance-none focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800 disabled:opacity-50"
                        : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white disabled:opacity-50"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.year}
                    onBlur={formik.handleBlur}
                    disabled={!formik.values.degree || isLoading}
                  >
                    <option value="">Select year</option>
                    {getAvailableYears(formik.values.level, formik.values.degree).map(year => (
                      <option key={year} value={year}>
                        {year}{year === "1" ? "st" : year === "2" ? "nd" : year === "3" ? "rd" : "th"} Year
                      </option>
                    ))}
                  </select>
                </div>
                {formik.touched.year && formik.errors.year && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.year}
                  </p>
                )}
              </div>
            </div>

            {/* Custom Department (if Other is selected) */}
            {formik.values.dept === "Other" && (
              <div className="space-y-2">
                <label
                  htmlFor="customDept"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Specify Department *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="customDept"
                    id="customDept"
                    placeholder="Enter your department"
                    className={`w-full pl-4 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.customDept}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  />
                </div>
                {formik.touched.customDept && formik.errors.customDept && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.customDept}
                  </p>
                )}
              </div>
            )}
            {/* Email Field */}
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
                  className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                    theme === "dark"
                      ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                      : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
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

            {/* Phone Number and Gender Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="phoneNumber"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <input
                    type="tel"
                    name="phoneNumber"
                    id="phoneNumber"
                    placeholder="9876543210"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.phoneNumber}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  />
                </div>
                {formik.touched.phoneNumber && formik.errors.phoneNumber && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.phoneNumber}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="gender"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Gender
                </label>
                <div className="relative">
                  <Users
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <select
                    name="gender"
                    id="gender"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 appearance-none focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.gender}
                    onBlur={formik.handleBlur}
                  >
                    <option value="">Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                {formik.touched.gender && formik.errors.gender && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.gender}
                  </p>
                )}
              </div>
            </div>

            {/* Password Fields */}
            <div className="space-y-4">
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
                    placeholder="Create a strong password"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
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

              <div className="space-y-2">
                <label
                  htmlFor="confirmPassword"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Confirm Password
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
                    name="confirmPassword"
                    id="confirmPassword"
                    placeholder="Confirm your password"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.confirmPassword}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  />
                </div>
                {formik.touched.confirmPassword &&
                  formik.errors.confirmPassword && (
                    <p className="text-xs text-red-500 font-medium mt-1">
                      {formik.errors.confirmPassword}
                    </p>
                  )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 px-6 rounded-xl font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100 focus:ring-white focus:ring-offset-gray-900 disabled:bg-gray-700 disabled:text-gray-400"
                  : "bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-900 focus:ring-offset-white disabled:bg-gray-400 disabled:text-gray-200"
              }`}
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          {/* Sign In Link */}
          <div className="text-center pt-4">
            <p
              className={`text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}
            >
              Already have an account?{" "}
              <Link
                to="/auth/signin"
                className={`font-medium hover:underline transition-colors ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

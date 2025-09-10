// This file has been removed. Use PaymentSignup instead.
import { useFormik } from "formik";
import { useState, useEffect } from "react";
import qrImage from "../assets/GooglePay_QR.png"; // Replace with your actual QR code image path
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { getCollegesList, getCityByCollege } from "../utils/collegeUtils";
import { getDepartmentList, getTypeByDepartment } from "../utils/deptUtils";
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
  const [showQRModal, setShowQRModal] = useState(false);
  const [pendingSignupValues, setPendingSignupValues] = useState(null);
  const [transactionId, setTransactionId] = useState("");
  const [transactionError, setTransactionError] = useState("");
  const navigate = useNavigate();
  

  const formik = useFormik({
    initialValues: {
      name: "",
      year: "",
      dept: "",
      ugpg: "",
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
    onSubmit: (values) => {
      console.log("[LOG] Formik onSubmit called", values);
      setPendingSignupValues(values);
      setShowQRModal(true);
      console.log("[LOG] QR Modal should now be visible");
    },
  });

  // Update UG/PG type when department changes
  useEffect(() => {
    console.log("useEffect: dept changed", formik.values.dept);
    if (formik.values.dept) {
      const ugpg = getTypeByDepartment(formik.values.dept);
      console.log("Auto-filling ugpg:", ugpg);
      formik.setFieldValue("ugpg", ugpg);
    } else {
      formik.setFieldValue("ugpg", "");
    }
  }, [formik.values.dept]);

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

    if (!values.year) errors.year = "Year is required";
    else {
      // Check year validity based on department
      if (
        values.dept === "MBA" ||
        values.dept === "MCA" ||
        values.dept === "M.E."
      ) {
        if (!["1", "2"].includes(values.year))
          errors.year = "MBA/MCA/M.E. students can only select 1st or 2nd year";
      } else if (values.dept === "Ph.D") {
        if (!["1", "2", "3", "4", "5", "6"].includes(values.year))
          errors.year = "Ph.D students can only select 1st to 6th year";
      } else if (values.dept) {
        if (!["3", "4"].includes(values.year))
          errors.year =
            "Undergraduate students can only select 3rd or 4th year";
      } else {
        if (!["1", "2", "3", "4"].includes(values.year))
          errors.year = "Please select a valid year";
      }
    }

    if (!values.dept) errors.dept = "Department is required";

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

async function handleSignup(values, transactionId) {
  console.log("handleSignup called", values, transactionId);
  setIsLoading(true);

  const signupData = {
    name: values.name,
    year: values.year,
    dept: values.dept,
    email: values.email,
    password: values.password,
    gender: values.gender,
    phoneNumber: values.phoneNumber,
    college: values.college,
    city: values.city,
    ugpg: values.ugpg,
    transactionId: transactionId,
    feeAmount: 300, // <-- Optional: persist fee for auditing
    feeCurrency: "INR",
  };

    console.log("signupData to be sent:", signupData);

    try {
      const result = await signup(signupData);
      console.log("signup() result:", result);

      if (result.success) {
        success(result.message);
        formik.resetForm();
        setTimeout(
          () =>
            navigate("/auth/signin", {
              state: { notVerified: true },
            }),
          1500
        );
      } else {
        error(result.message);
      }
    } catch (err) {
      console.error("Error in handleSignup:", err);
      error("Signup failed. See console for details.");
    }

    setIsLoading(false);
  }

  const departments = [
    "CSE",
    "IT",
    "AIDS",
    "ECE",
    "EEE",
    "MECH",
    "CIVIL",
    "Bio-Tech",
    "BME",
    "MBA",
    "MCA",
    "Arch",
    "Ph.D",
    "M.E.",
  ];

  // Get available years based on selected department
  const getAvailableYears = (dept) => {
    if (dept === "MBA" || dept === "MCA" || dept === "M.E.") {
      return [
        { value: "1", label: "1st" },
        { value: "2", label: "2nd" },
      ];
    } else if (dept === "Ph.D") {
      return [
        { value: "1", label: "1st" },
        { value: "2", label: "2nd" },
        { value: "3", label: "3rd" },
        { value: "4", label: "4th" },
        { value: "5", label: "5th" },
        { value: "6", label: "6th" },
      ];
    } else {
      return [
        { value: "1", label: "1st" },
        { value: "2", label: "2nd" },
        { value: "3", label: "3rd" },
        { value: "4", label: "4th" },
      ];
    }
  };

  // Handle department change and reset year if needed
  const handleDepartmentChange = (e) => {
    const newDept = e.target.value;
    formik.setFieldValue("dept", newDept);

    // Reset year when department changes
    const currentYear = formik.values.year;
    const availableYears = getAvailableYears(newDept);
    const isCurrentYearValid = availableYears.some(
      (year) => year.value === currentYear
    );

    if (!isCurrentYearValid) {
      formik.setFieldValue("year", "");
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

            {/* Department Dropdown and UG/PG Type (auto-filled) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="dept"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Department
                </label>
                <div className="relative">
                  <GraduationCap
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      theme === "dark" ? "text-gray-500" : "text-gray-400"
                    }`}
                    strokeWidth={1.5}
                  />
                  <select
                    name="dept"
                    id="dept"
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 appearance-none focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.dept}
                    onBlur={formik.handleBlur}
                    disabled={isLoading}
                  >
                    <option value="">Select Department</option>
                    {getDepartmentList().map((dept, idx) => (
                      <option key={dept + "-" + idx} value={dept}>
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
              <div className="space-y-2">
                <label
                  htmlFor="ugpg"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  UG/PG Type
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="ugpg"
                    id="ugpg"
                    placeholder="UG/PG will be auto-filled"
                    className={`w-full pl-4 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm ${
                      theme === "dark"
                        ? "bg-gray-800/50 text-white placeholder-gray-500 focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 placeholder-gray-500 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                    value={formik.values.ugpg}
                    readOnly
                    disabled
                  />
                </div>
              </div>
            </div>

            {/* Year and Department Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="year"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Year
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
                        ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                        : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                    }`}
                    onChange={formik.handleChange}
                    value={formik.values.year}
                    onBlur={formik.handleBlur}
                  >
                    <option value="">Year</option>
                    {getAvailableYears(formik.values.dept).map((year) => (
                      <option key={year.value} value={year.value}>
                        {year.label}
                      </option>
                    ))}
                  </select>
                </div>
                {formik.touched.year && formik.errors.year && (
                  <p className="text-xs text-red-500 font-medium mt-1">
                    {formik.errors.year}
                  </p>
                )}
                {/* Helpful note about year restrictions */}
                {formik.values.dept && (
                  <p
                    className={`text-xs font-medium mt-1 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {formik.values.dept === "MBA" ||
                    formik.values.dept === "MCA" ||
                    formik.values.dept === "M.E."
                      ? "MBA/MCA/M.E.: 1st or 2nd year only"
                      : formik.values.dept === "Ph.D"
                      ? "Ph.D: 1st to 6th year only"
                      : "UG Programs: 3rd or 4th year only"}
                  </p>
                )}
              </div>
            </div>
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

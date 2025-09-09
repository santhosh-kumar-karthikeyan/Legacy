import { useFormik } from "formik";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import {
  User,
  Calendar,
  GraduationCap,
  Mail,
  Lock,
  Phone,
  Users,
  CreditCard,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import PaymentModal from "./PaymentModal";

export default function PaymentSignup() {
  const { success, error } = useToast();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null); // 'success', 'failed', null
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      name: "",
      year: "",
      dept: "",
      email: "",
      password: "",
      confirmPassword: "",
      gender: "",
      phoneNumber: "",
    },
    validate: validate,
    onSubmit: handleSignup,
  });

  function validate(values) {
    const errors = {};

    if (!values.name) errors.name = "Name is required";
    else if (values.name.length < 2)
      errors.name = "Name must be at least 2 characters";

    if (!values.year) errors.year = "Year is required";
    else {
      // Check year validity based on department
      if (values.dept === "MBA" || values.dept === "MCA" || values.dept === "M.E.") {
        if (!["1", "2"].includes(values.year))
          errors.year = "MBA/MCA/M.E. students can only select 1st or 2nd year";
      } else if (values.dept === "Ph.D") {
        if (!["1", "2", "3", "4", "5", "6"].includes(values.year))
          errors.year = "Ph.D students can only select 1st to 6th year";
      } else if (values.dept) {
        if (!["3", "4"].includes(values.year))
          errors.year = "Undergraduate students can only select 3rd or 4th year";
      } else {
        if (!["1", "2", "3", "4"].includes(values.year))
          errors.year = "Please select a valid year";
      }
    }

    if (!values.dept) errors.dept = "Department is required";

    if (!values.email) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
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

    return errors;
  }

  async function handleSignup(values) {
    if (Object.keys(formik.errors).length > 0) {
      error("Please fix the form errors before proceeding");
      return;
    }
    
    setShowPayment(true);
  }

  const handlePaymentSuccess = (paymentData) => {
    setPaymentStatus('success');
    setShowPayment(false);
    success("Payment successful! Registration completed. Please check your email for verification.");
    
    setTimeout(() => {
      navigate("/auth/signin", {
        state: { registrationSuccess: true },
      });
    }, 3000);
  };

  const handlePaymentFailure = (error) => {
    setPaymentStatus('failed');
    setShowPayment(false);
    error(error || "Payment failed. Please try again.");
  };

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

  if (paymentStatus === 'success') {
    return (
      <main className={`min-h-screen flex items-center justify-center px-4 py-12 transition-all duration-300 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}>
        <div className="w-full max-w-md">
          <div className={`rounded-2xl p-8 space-y-8 border backdrop-blur-sm transition-all duration-300 ${
            theme === "dark"
              ? "bg-gray-900/80 border-gray-800/50 shadow-2xl shadow-black/50"
              : "bg-white/90 border-gray-200/50 shadow-2xl shadow-gray-900/10"
          }`}>
            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h1 className={`text-2xl font-bold tracking-tight ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
                Registration Successful!
              </h1>
              <p className={`text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
                Your payment has been processed and account created. Please check your email for verification instructions.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`min-h-screen flex items-center justify-center px-4 py-12 transition-all duration-300 ${
        theme === "dark" ? "bg-black" : "bg-gray-50"
      }`}>
      <div className="w-full max-w-md">
        {/* Modern glass-morphism container */}
        <div
          className={`rounded-2xl p-8 space-y-8 border backdrop-blur-sm transition-all duration-300 ${
            theme === "dark"
              ? "bg-gray-900/80 border-gray-800/50 shadow-2xl shadow-black/50"
              : "bg-white/90 border-gray-200/50 shadow-2xl shadow-gray-900/10"
          }`}>
          {/* Minimalist header */}
          <div className="text-center space-y-6">
            <div className="space-y-3">
              <h1
                className={`text-2xl font-bold tracking-tight ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Join Legacy 2025
              </h1>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                Register now with payment (₹300) to secure your spot
              </p>
            </div>
          </div>

          {/* Registration fee banner */}
          <div className={`p-4 rounded-lg border ${
            theme === "dark" 
              ? "bg-blue-900/20 border-blue-800/30 text-blue-300" 
              : "bg-blue-50 border-blue-200 text-blue-700"
          }`}>
            <div className="flex items-center space-x-2">
              <CreditCard className="w-5 h-5" />
              <span className="font-medium">Registration Fee: ₹300</span>
            </div>
            <p className={`text-xs mt-1 ${
              theme === "dark" ? "text-blue-400" : "text-blue-600"
            }`}>
              Payment is processed securely via Razorpay
            </p>
          </div>

          {/* Progressive form */}
          <form onSubmit={formik.handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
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

              {/* Academic Information Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="dept"
                    className={`block text-xs font-medium uppercase tracking-wider ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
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
                      className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm appearance-none ${
                        theme === "dark"
                          ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                          : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                      }`}
                      onChange={handleDepartmentChange}
                      value={formik.values.dept}
                      onBlur={formik.handleBlur}
                      disabled={isLoading}>
                      <option value="">Dept</option>
                      {departments.map((dept) => (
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

                <div className="space-y-2">
                  <label
                    htmlFor="year"
                    className={`block text-xs font-medium uppercase tracking-wider ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}>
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
                      className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm appearance-none ${
                        theme === "dark"
                          ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                          : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                      }`}
                      onChange={formik.handleChange}
                      value={formik.values.year}
                      onBlur={formik.handleBlur}
                      disabled={isLoading || !formik.values.dept}>
                      <option value="">Year</option>
                      {formik.values.dept &&
                        getAvailableYears(formik.values.dept).map((year) => (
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
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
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
                    }`}>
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
                    }`}>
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
                      className={`w-full pl-12 pr-4 py-4 rounded-xl border-0 transition-all duration-200 focus:outline-none focus:ring-2 text-sm appearance-none ${
                        theme === "dark"
                          ? "bg-gray-800/50 text-white focus:ring-gray-600 focus:bg-gray-800"
                          : "bg-gray-100/80 text-gray-900 focus:ring-gray-900/20 focus:bg-white"
                      }`}
                      onChange={formik.handleChange}
                      value={formik.values.gender}
                      onBlur={formik.handleBlur}>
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
            </div>

            {/* Password Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className={`block text-xs font-medium uppercase tracking-wider ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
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
                  }`}>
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
                  ? "bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500 focus:ring-offset-gray-900 disabled:bg-gray-700 disabled:text-gray-400"
                  : "bg-gray-900 hover:bg-gray-800 text-white focus:ring-gray-900 focus:ring-offset-white disabled:bg-gray-300 disabled:text-gray-500"
              } disabled:cursor-not-allowed transform active:scale-[0.98]`}>
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <CreditCard className="w-4 h-4" />
                  <span>Proceed to Payment (₹300)</span>
                </div>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="text-center space-y-3">
            <p
              className={`text-xs ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              Already have an account?{" "}
              <Link
                to="/auth/signin"
                className={`font-medium transition-colors duration-200 ${
                  theme === "dark"
                    ? "text-blue-400 hover:text-blue-300"
                    : "text-gray-900 hover:text-gray-700"
                }`}>
                Sign in
              </Link>
            </p>
            <p
              className={`text-xs ${
                theme === "dark" ? "text-gray-500" : "text-gray-500"
              }`}>
              Prefer free registration?{" "}
              <Link
                to="/auth/signup"
                className={`font-medium transition-colors duration-200 ${
                  theme === "dark"
                    ? "text-gray-400 hover:text-gray-300"
                    : "text-gray-600 hover:text-gray-500"
                }`}>
                Register without payment
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <PaymentModal
          userData={formik.values}
          onSuccess={handlePaymentSuccess}
          onFailure={handlePaymentFailure}
          onClose={() => setShowPayment(false)}
        />
      )}
    </main>
  );
}

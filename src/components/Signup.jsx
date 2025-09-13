import React, { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../contexts/ThemeContext";
import { getCollegesList, getCityByCollege } from "../utils/collegeUtils";
import {
  Calendar,
  ChevronDown,
  Eye,
  EyeOff,
  GraduationCap,
  Mail,
  MapPin,
  User,
  Lock,
  Phone,
  Users,
  X,
} from "lucide-react";

export default function Signup() {
  const { success, error } = useToast();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const navigate = useNavigate();
  const [phoneNumberError, setPhoneNumberError] = useState("");

  // State for cascading dropdowns
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedDegree, setSelectedDegree] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [availableDegrees, setAvailableDegrees] = useState([]);
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [availableYears, setAvailableYears] = useState([]);

  // State for college management
  const [colleges, setColleges] = useState([]);
  const [filteredColleges, setFilteredColleges] = useState([]);
  const [showCollegeDropdown, setShowCollegeDropdown] = useState(false);

  // Load colleges on component mount
  useEffect(() => {
    const collegesList = getCollegesList();
    setColleges(collegesList);
    setFilteredColleges(collegesList);
  }, []);

  // Handle level change
  const handleLevelChange = (level) => {
    setSelectedLevel(level);
    setSelectedDegree("");
    setSelectedDepartment("");
    formik.setFieldValue("level", level);
    formik.setFieldValue("degree", "");
    formik.setFieldValue("department", "");
    formik.setFieldValue("year", "");

    if (level && educationData[level]) {
      const degrees = Object.keys(educationData[level].degrees);
      setAvailableDegrees(degrees);
      setAvailableDepartments([]);
      setAvailableYears([]);
    } else {
      setAvailableDegrees([]);
      setAvailableDepartments([]);
      setAvailableYears([]);
    }
  };

  // Handle degree change
  const handleDegreeChange = (degree) => {
    setSelectedDegree(degree);
    setSelectedDepartment("");
    formik.setFieldValue("degree", degree);
    formik.setFieldValue("department", "");
    formik.setFieldValue("year", "");

    if (
      selectedLevel &&
      degree &&
      educationData[selectedLevel]?.degrees[degree]
    ) {
      const departments =
        educationData[selectedLevel].degrees[degree].departments;
      const years = educationData[selectedLevel].degrees[degree].years;
      setAvailableDepartments(departments);
      setAvailableYears(years);
    } else {
      setAvailableDepartments([]);
      setAvailableYears([]);
    }
  };

  // Handle department change
  const handleDepartmentChange = (department) => {
    setSelectedDepartment(department);
    formik.setFieldValue("department", department);
  };

  // Handle college search
  const handleCollegeSearch = (searchTerm) => {
    formik.setFieldValue("collegeName", searchTerm);

    if (searchTerm.trim() === "") {
      setFilteredColleges(colleges);
      setShowCollegeDropdown(false);
      formik.setFieldValue("city", "");
    } else {
      const filtered = colleges.filter((college) =>
        college.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredColleges(filtered);
      setShowCollegeDropdown(true);
    }
  };

  // Handle college selection
  const handleCollegeSelect = (college) => {
    formik.setFieldValue("collegeName", college);
    setShowCollegeDropdown(false);

    // Auto-fill city
    const city = getCityByCollege(college);
    if (city) {
      formik.setFieldValue("city", city);
    }
  };

  // Education data structure based on Indian standards
  const educationData = {
    UG: {
      degrees: {
        BE: {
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
            "Other",
          ],
          years: ["1", "2", "3", "4"],
        },
        BTech: {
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
            "Other",
          ],
          years: ["1", "2", "3", "4"],
        },
        BSc: {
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
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BCA: {
          name: "Bachelor of Computer Applications",
          departments: [
            "Computer Applications",
            "Software Development",
            "Information Technology",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BA: {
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
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BCom: {
          name: "Bachelor of Commerce",
          departments: [
            "Commerce",
            "Accounting and Finance",
            "Business Administration",
            "Banking and Insurance",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BBA: {
          name: "Bachelor of Business Administration",
          departments: [
            "Business Administration",
            "Marketing",
            "Finance",
            "Human Resources",
            "Operations Management",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        BMS: {
          name: "Bachelor of Management Studies",
          departments: [
            "Management Studies",
            "Business Management",
            "Operations Management",
            "Marketing",
            "Finance",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
      },
    },
    PG: {
      degrees: {
        MTech: {
          name: "Master of Technology",
          departments: [
            "Computer Science and Engineering",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biotechnology",
            "Other",
          ],
          years: ["1", "2"],
        },
        ME: {
          name: "Master of Engineering",
          departments: [
            "Computer Science and Engineering",
            "Information Technology",
            "Electronics and Communication Engineering",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biotechnology",
            "Other",
          ],
          years: ["1", "2"],
        },
        MSc: {
          name: "Master of Science",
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
            "Other",
          ],
          years: ["1", "2"],
        },
        MCA: {
          name: "Master of Computer Applications",
          departments: [
            "Computer Applications",
            "Software Development",
            "Information Technology",
            "Other",
          ],
          years: ["1", "2", "3"],
        },
        MA: {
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
            "Philosophy",
            "Literature",
            "Other",
          ],
          years: ["1", "2"],
        },
        MCom: {
          name: "Master of Commerce",
          departments: [
            "Commerce",
            "Accounting and Finance",
            "Business Administration",
            "Banking and Insurance",
            "Other",
          ],
          years: ["1", "2"],
        },
        MBA: {
          name: "Master of Business Administration",
          departments: [
            "Business Administration",
            "Marketing",
            "Finance",
            "Human Resources",
            "Operations Management",
            "Information Systems",
            "Other",
          ],
          years: ["1", "2"],
        },
        MSW: {
          name: "Master of Social Work",
          departments: [
            "Social Work",
            "Community Development",
            "Social Welfare",
            "Human Rights",
            "Development Studies",
            "Other",
          ],
          years: ["1", "2"],
        },
        PhD: {
          name: "Doctor of Philosophy",
          departments: [
            "Computer Science",
            "Information Technology",
            "Mathematics",
            "Physics",
            "Chemistry",
            "Biology",
            "Mechanical Engineering",
            "Civil Engineering",
            "Electrical Engineering",
            "Electronics and Communication Engineering",
            "English",
            "Tamil",
            "Hindi",
            "History",
            "Economics",
            "Political Science",
            "Psychology",
            "Sociology",
            "Philosophy",
            "Other",
          ],
          years: ["1", "2", "3", "4", "5"],
        },
      },
    },
  };

  // Formik form handling
  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
      collegeName: "",
      city: "",
      level: "",
      degree: "",
      department: "",
      year: "",
      gender: "",
      showPassword: false,
      showConfirmPassword: false,
    },
    validationSchema: Yup.object({
      name: Yup.string()
        .min(3, "Name must be at least 3 characters")
        .max(100, "Name must be at most 100 characters")
        .required("Name is required"),
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
      phoneNumber: Yup.string()
        .matches(
          /^[6-9]\d{9}$/,
          "Phone number must be a valid 10-digit Indian number"
        )
        .required("Phone number is required"),
      password: Yup.string()
        .min(8, "Password must be at least 8 characters")
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
          "Password must contain uppercase, lowercase, number and special character"
        )
        .required("Password is required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("password"), null], "Passwords must match")
        .required("Confirm password is required"),
      collegeName: Yup.string().required("College name is required"),
      city: Yup.string().required("City is required"),
      level: Yup.string().required("Education level is required"),
      degree: Yup.string().required("Degree is required"),
      department: Yup.string().required("Department is required"),
      year: Yup.string().required("Year is required"),
      gender: Yup.string().required("Gender is required"),
    }),
    validate: (values) => {
      const errors = {};

      // Phone number validation
      if (values.phoneNumber && !/^[6-9]\d{9}$/.test(values.phoneNumber)) {
        setPhoneNumberError(
          "Phone number must be a valid 10-digit Indian number starting with 6-9"
        );
      } else {
        setPhoneNumberError("");
      }

      return errors;
    },
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        // Transform form values to match backend schema
        const signupData = {
          name: values.name.trim(),
          level: values.level,
          degree: values.degree,
          dept: values.department,
          year: values.year,
          gender: values.gender,
          phoneNumber: values.phoneNumber,
          email: values.email,
          password: values.password,
          college: values.collegeName.trim(),
          city: values.city,
          role: "user",
        };

        console.log("Sending signup data:", signupData);
        console.log("College name being sent:", values.collegeName);

        const response = await fetch("/api/v1/user/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(signupData),
        });

        const result = await response.json();

        if (result.success) {
          success(
            "Signup successful! Please check your email for OTP verification."
          );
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
      className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-300 ${
        theme === "dark"
          ? "bg-gradient-to-br from-gray-900 via-gray-800 to-black"
          : "bg-gradient-to-br from-blue-50 via-white to-gray-100"
      }`}>
      {/* OTP Verification Modal */}
      {showOTPModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="otp-modal-title">
          <div
            className={`w-full max-w-md rounded-2xl p-8 space-y-6 border backdrop-blur-sm ${
              theme === "dark"
                ? "bg-gray-900/95 border-gray-800/50 shadow-2xl shadow-black/50"
                : "bg-white/95 border-gray-200/50 shadow-2xl shadow-gray-900/10"
            }`}>
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2
                id="otp-modal-title"
                className={`text-xl font-bold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Verify Email
              </h2>
              <button
                onClick={() => {
                  setShowOTPModal(false);
                  setOtp("");
                  setUserEmail("");
                }}
                className={`p-2 rounded-full transition-colors ${
                  theme === "dark"
                    ? "hover:bg-gray-800 text-gray-400 hover:text-white"
                    : "hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                }`}
                aria-label="Close verification modal">
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-4">
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-300" : "text-gray-600"
                }`}>
                We've sent a 6-digit verification code to{" "}
                <span className="font-medium">{userEmail}</span>
              </p>

              <div className="space-y-2">
                <label
                  htmlFor="otp"
                  className={`block text-sm font-medium ${
                    theme === "dark" ? "text-gray-200" : "text-gray-700"
                  }`}>
                  Verification Code
                </label>
                <input
                  type="text"
                  id="otp"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setOtp(value);
                  }}
                  placeholder="Enter 6-digit code"
                  className={`w-full px-4 py-3 rounded-xl border text-center text-lg font-mono tracking-widest transition-all focus:outline-none focus:ring-2 ${
                    theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                  maxLength={6}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowOTPModal(false);
                  setOtp("");
                  setUserEmail("");
                }}
                className={`flex-1 rounded-xl py-3 text-sm font-medium transition ${
                  theme === "dark"
                    ? "bg-gray-800 text-gray-200 hover:bg-gray-700"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                type="button"
                disabled={otpLoading}>
                Cancel
              </button>

              <button
                onClick={handleOTPVerification}
                className={`flex-1 rounded-xl py-3 text-sm font-medium transition disabled:opacity-60 ${
                  theme === "dark"
                    ? "bg-white text-black hover:bg-gray-100"
                    : "bg-gray-900 text-white hover:bg-gray-800"
                }`}
                type="button"
                disabled={otpLoading || !otp || otp.length !== 6}>
                {otpLoading ? "Verifying..." : "Verify"}
              </button>
            </div>

            {/* Resend OTP */}
            <div className="text-center">
              <button
                onClick={handleResendOTP}
                className={`text-sm font-medium transition ${
                  theme === "dark"
                    ? "text-blue-400 hover:text-blue-300"
                    : "text-blue-600 hover:text-blue-500"
                }`}
                type="button"
                disabled={otpLoading}>
                Didn't receive code? Resend
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-2xl">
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
                className={`text-3xl font-bold tracking-tight ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Join Legacy'25
              </h1>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}>
                Create your account to participate
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={formik.handleSubmit} className="space-y-6">
            {/* Name Field */}
            <div className="space-y-2">
              <label
                htmlFor="name"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Full Name (include initial at the end)
              </label>
              <div className="relative">
                <User
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <input
                  type="text"
                  id="name"
                  {...formik.getFieldProps("name")}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 ${
                    formik.touched.name && formik.errors.name
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                  placeholder="e.g. John Doe A"
                />
              </div>
              {formik.touched.name && formik.errors.name && (
                <p className="text-sm text-red-500">{formik.errors.name}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Email
              </label>
              <div className="relative">
                <Mail
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <input
                  type="email"
                  id="email"
                  {...formik.getFieldProps("email")}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 ${
                    formik.touched.email && formik.errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                  placeholder="Enter your email"
                />
              </div>
              {formik.touched.email && formik.errors.email && (
                <p className="text-sm text-red-500">{formik.errors.email}</p>
              )}
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label
                htmlFor="phoneNumber"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Phone Number
              </label>
              <div className="relative">
                <Phone
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <input
                  type="tel"
                  id="phoneNumber"
                  {...formik.getFieldProps("phoneNumber")}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 ${
                    (formik.touched.phoneNumber && formik.errors.phoneNumber) ||
                    phoneNumberError
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                  placeholder="Enter 10-digit phone number"
                />
              </div>
              {formik.touched.phoneNumber && formik.errors.phoneNumber && (
                <p className="text-sm text-red-500">
                  {formik.errors.phoneNumber}
                </p>
              )}
              {phoneNumberError && (
                <p className="text-sm text-red-500">{phoneNumberError}</p>
              )}
            </div>

            {/* Password Fields */}
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className={`block text-sm font-medium ${
                    theme === "dark" ? "text-gray-200" : "text-gray-700"
                  }`}>
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                  <input
                    type={formik.values.showPassword ? "text" : "password"}
                    id="password"
                    {...formik.getFieldProps("password")}
                    className={`w-full pl-10 pr-10 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 ${
                      formik.touched.password && formik.errors.password
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : theme === "dark"
                        ? "bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      formik.setFieldValue(
                        "showPassword",
                        !formik.values.showPassword
                      )
                    }
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                      theme === "dark"
                        ? "text-gray-400 hover:text-white"
                        : "text-gray-500 hover:text-gray-700"
                    }`}>
                    {formik.values.showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
                {formik.touched.password && formik.errors.password && (
                  <p className="text-sm text-red-500">
                    {formik.errors.password}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="confirmPassword"
                  className={`block text-sm font-medium ${
                    theme === "dark" ? "text-gray-200" : "text-gray-700"
                  }`}>
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                  <input
                    type={
                      formik.values.showConfirmPassword ? "text" : "password"
                    }
                    id="confirmPassword"
                    {...formik.getFieldProps("confirmPassword")}
                    className={`w-full pl-10 pr-10 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 ${
                      formik.touched.confirmPassword &&
                      formik.errors.confirmPassword
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                        : theme === "dark"
                        ? "bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                    placeholder="Confirm password"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      formik.setFieldValue(
                        "showConfirmPassword",
                        !formik.values.showConfirmPassword
                      )
                    }
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                      theme === "dark"
                        ? "text-gray-400 hover:text-white"
                        : "text-gray-500 hover:text-gray-700"
                    }`}>
                    {formik.values.showConfirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
                {formik.touched.confirmPassword &&
                  formik.errors.confirmPassword && (
                    <p className="text-sm text-red-500">
                      {formik.errors.confirmPassword}
                    </p>
                  )}
              </div>
            </div>

            {/* College with Autocomplete */}
            <div className="space-y-2">
              <label
                htmlFor="collegeName"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                College Name
              </label>
              <div className="relative">
                <MapPin
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <input
                  type="text"
                  id="collegeName"
                  value={formik.values.collegeName}
                  onChange={(e) => handleCollegeSearch(e.target.value)}
                  onFocus={() => {
                    if (
                      colleges.length > 0 &&
                      formik.values.collegeName.trim() !== ""
                    ) {
                      const searchTerm = formik.values.collegeName;
                      const filtered = colleges.filter((college) =>
                        college.toLowerCase().includes(searchTerm.toLowerCase())
                      );
                      setFilteredColleges(filtered);
                      setShowCollegeDropdown(true);
                    } else if (colleges.length > 0) {
                      setFilteredColleges(colleges);
                      setShowCollegeDropdown(true);
                    }
                  }}
                  onBlur={() => {
                    // Delay hiding dropdown to allow click events
                    setTimeout(() => setShowCollegeDropdown(false), 200);
                  }}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 ${
                    formik.touched.collegeName && formik.errors.collegeName
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                  placeholder="Search for your college..."
                  autoComplete="off"
                />

                {/* College Dropdown */}
                {showCollegeDropdown && filteredColleges.length > 0 && (
                  <div
                    className={`absolute z-10 w-full mt-1 max-h-60 overflow-auto rounded-xl border shadow-lg ${
                      theme === "dark"
                        ? "bg-gray-800 border-gray-700"
                        : "bg-white border-gray-200"
                    }`}>
                    {filteredColleges.slice(0, 10).map((college, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleCollegeSelect(college)}
                        className={`w-full px-4 py-3 text-left hover:bg-opacity-80 transition-colors ${
                          theme === "dark"
                            ? "hover:bg-gray-700 text-white"
                            : "hover:bg-gray-50 text-gray-900"
                        }`}>
                        {college}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {formik.touched.collegeName && formik.errors.collegeName && (
                <p className="text-sm text-red-500">
                  {formik.errors.collegeName}
                </p>
              )}
            </div>

            {/* City (Auto-filled) */}
            <div className="space-y-2">
              <label
                htmlFor="city"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                City
              </label>
              <div className="relative">
                <MapPin
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <input
                  type="text"
                  id="city"
                  {...formik.getFieldProps("city")}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 ${
                    formik.touched.city && formik.errors.city
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                  placeholder="City (auto-filled)"
                  readOnly
                />
              </div>
              {formik.touched.city && formik.errors.city && (
                <p className="text-sm text-red-500">{formik.errors.city}</p>
              )}
            </div>

            {/* Education Level */}
            <div className="space-y-2">
              <label
                htmlFor="level"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Education Level
              </label>
              <div className="relative">
                <GraduationCap
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <select
                  id="level"
                  value={selectedLevel}
                  onChange={(e) => handleLevelChange(e.target.value)}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 appearance-none ${
                    formik.touched.level && formik.errors.level
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}>
                  <option value="">Select education level</option>
                  <option value="UG">Undergraduate (UG)</option>
                  <option value="PG">Postgraduate (PG)</option>
                </select>
                <ChevronDown
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
              </div>
              {formik.touched.level && formik.errors.level && (
                <p className="text-sm text-red-500">{formik.errors.level}</p>
              )}
            </div>

            {/* Degree */}
            <div className="space-y-2">
              <label
                htmlFor="degree"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Degree
              </label>
              <div className="relative">
                <GraduationCap
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <select
                  id="degree"
                  value={selectedDegree}
                  onChange={(e) => handleDegreeChange(e.target.value)}
                  disabled={!selectedLevel}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 appearance-none disabled:opacity-50 disabled:cursor-not-allowed ${
                    formik.touched.degree && formik.errors.degree
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}>
                  <option value="">
                    {selectedLevel
                      ? "Select degree"
                      : "Select education level first"}
                  </option>
                  {availableDegrees.map((degree) => (
                    <option key={degree} value={degree}>
                      {degree} -{" "}
                      {selectedLevel &&
                        educationData[selectedLevel]?.degrees[degree]?.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
              </div>
              {formik.touched.degree && formik.errors.degree && (
                <p className="text-sm text-red-500">{formik.errors.degree}</p>
              )}
            </div>

            {/* Department */}
            <div className="space-y-2">
              <label
                htmlFor="department"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Department/Specialization
              </label>
              <div className="relative">
                <GraduationCap
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <select
                  id="department"
                  value={selectedDepartment}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  disabled={!selectedDegree}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 appearance-none disabled:opacity-50 disabled:cursor-not-allowed ${
                    formik.touched.department && formik.errors.department
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}>
                  <option value="">
                    {selectedDegree
                      ? "Select department"
                      : "Select degree first"}
                  </option>
                  {availableDepartments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
              </div>
              {formik.touched.department && formik.errors.department && (
                <p className="text-sm text-red-500">
                  {formik.errors.department}
                </p>
              )}
            </div>

            {/* Year */}
            <div className="space-y-2">
              <label
                htmlFor="year"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Academic Year
              </label>
              <div className="relative">
                <Calendar
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <select
                  id="year"
                  {...formik.getFieldProps("year")}
                  disabled={!selectedDegree}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 appearance-none disabled:opacity-50 disabled:cursor-not-allowed ${
                    formik.touched.year && formik.errors.year
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}>
                  <option value="">
                    {selectedDegree ? "Select year" : "Select degree first"}
                  </option>
                  {availableYears.map((year) => (
                    <option key={year} value={year}>
                      Year {year}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
              </div>
              {formik.touched.year && formik.errors.year && (
                <p className="text-sm text-red-500">{formik.errors.year}</p>
              )}
            </div>

            {/* Department */}
            <div className="space-y-2">
              <label
                htmlFor="department"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Department
              </label>
              <div className="relative">
                <Users
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <select
                  id="department"
                  {...formik.getFieldProps("department")}
                  disabled={!formik.values.degree}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 appearance-none disabled:opacity-50 disabled:cursor-not-allowed ${
                    formik.touched.department && formik.errors.department
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}>
                  <option value="">
                    {selectedDegree
                      ? "Select department"
                      : "Select degree first"}
                  </option>
                  {availableDepartments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
              </div>
              {formik.touched.department && formik.errors.department && (
                <p className="text-sm text-red-500">
                  {formik.errors.department}
                </p>
              )}
            </div>

            {/* Gender */}
            <div className="space-y-2">
              <label
                htmlFor="gender"
                className={`block text-sm font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-700"
                }`}>
                Gender
              </label>
              <div className="relative">
                <Users
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <select
                  id="gender"
                  {...formik.getFieldProps("gender")}
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border transition-all focus:outline-none focus:ring-2 appearance-none ${
                    formik.touched.gender && formik.errors.gender
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : theme === "dark"
                      ? "bg-gray-800/50 border-gray-700 text-white focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <ChevronDown
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                />
              </div>
              {formik.touched.gender && formik.errors.gender && (
                <p className="text-sm text-red-500">{formik.errors.gender}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                theme === "dark"
                  ? "bg-white text-black hover:bg-gray-100 focus:ring-white focus:ring-offset-gray-900"
                  : "bg-gray-900 text-white hover:bg-gray-800 focus:ring-gray-900 focus:ring-offset-white"
              }`}>
              {isLoading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          {/* Sign in link */}
          <div className="text-center">
            <p
              className={`text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
              Already have an account?{" "}
              <Link
                to="/auth/signin"
                className={`font-medium hover:underline transition-colors ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

import { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import {
  X,
  CreditCard,
  Shield,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

export default function PaymentModal({ userData, onSuccess, onFailure, onClose }) {
  const { theme } = useTheme();
  const [paymentStep, setPaymentStep] = useState("loading"); // loading, ready, processing, success, error
  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load Razorpay script and create order
    loadRazorpayAndCreateOrder();
  }, []);

  const loadRazorpayAndCreateOrder = async () => {
    try {
      // Load Razorpay script
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        createOrder();
      };
      script.onerror = () => {
        throw new Error("Failed to load Razorpay SDK");
      };
      document.body.appendChild(script);
    } catch (error) {
      console.error("Error loading Razorpay:", error);
      setPaymentStep("error");
      setError("Failed to initialize payment gateway");
    }
  };

  const createOrder = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/v1/payment/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userData: userData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create payment order");
      }

      setOrderData(data);
      setPaymentStep("ready");
    } catch (error) {
      console.error("Error creating order:", error);
      setPaymentStep("error");
      setError(error.message);
    }
  };

  const handlePayment = () => {
    if (!orderData || !window.Razorpay) {
      setError("Payment gateway not ready");
      return;
    }

    setPaymentStep("processing");

    const options = {
      key: "rzp_test_REgNvN8ZCM6J1C", // Your test key
      amount: orderData.order.amount,
      currency: orderData.order.currency,
      name: "Fiesta 2025",
      description: "Registration Fee",
      order_id: orderData.order.id,
      prefill: {
        name: userData.name,
        email: userData.email,
        contact: userData.phoneNumber,
      },
      theme: {
        color: theme === "dark" ? "#3B82F6" : "#1F2937",
      },
      handler: async function (response) {
        await verifyPayment(response);
      },
      modal: {
        ondismiss: function () {
          setPaymentStep("ready");
          setError("Payment was cancelled");
        },
      },
    };

    const razorpayInstance = new window.Razorpay(options);
    razorpayInstance.open();
  };

  const verifyPayment = async (paymentResponse) => {
    try {
      const verificationResponse = await fetch(
        "http://localhost:8080/api/v1/payment/verify-and-register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId: orderData.order.id,
            paymentId: paymentResponse.razorpay_payment_id,
            signature: paymentResponse.razorpay_signature,
            userData: userData,
          }),
        }
      );

      const verificationData = await verificationResponse.json();

      if (!verificationResponse.ok) {
        throw new Error(verificationData.message || "Payment verification failed");
      }

      setPaymentStep("success");
      setTimeout(() => {
        onSuccess(verificationData);
      }, 2000);
    } catch (error) {
      console.error("Payment verification error:", error);
      setPaymentStep("error");
      setError(error.message);
    }
  };

  const retryPayment = () => {
    setError(null);
    setPaymentStep("ready");
  };

  const renderContent = () => {
    switch (paymentStep) {
      case "loading":
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h3 className={`text-lg font-semibold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
              Initializing Payment
            </h3>
            <p className={`text-sm ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
              Please wait while we set up your payment...
            </p>
          </div>
        );

      case "ready":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CreditCard className="w-8 h-8 text-green-600" />
              </div>
              <h3 className={`text-lg font-semibold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
                Complete Your Payment
              </h3>
              <p className={`text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
                Secure your registration for Fiesta 2025
              </p>
            </div>

            {/* Payment Summary */}
            <div className={`p-4 rounded-lg border ${
              theme === "dark" 
                ? "bg-gray-800/50 border-gray-700" 
                : "bg-gray-50 border-gray-200"
            }`}>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className={`text-sm ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}>
                    Registration Fee
                  </span>
                  <span className={`font-medium ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                    ₹300
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
                  <span className={`font-medium ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                    Total Amount
                  </span>
                  <span className={`text-lg font-bold ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                    ₹300
                  </span>
                </div>
              </div>
            </div>

            {/* User Details */}
            <div className={`p-4 rounded-lg border ${
              theme === "dark" 
                ? "bg-gray-800/50 border-gray-700" 
                : "bg-gray-50 border-gray-200"
            }`}>
              <h4 className={`text-sm font-medium mb-3 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
                Registration Details
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className={`text-xs ${
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }`}>
                    Name:
                  </span>
                  <span className={`text-xs font-medium ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                    {userData.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={`text-xs ${
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }`}>
                    Email:
                  </span>
                  <span className={`text-xs font-medium ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                    {userData.email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className={`text-xs ${
                    theme === "dark" ? "text-gray-400" : "text-gray-600"
                  }`}>
                    Department:
                  </span>
                  <span className={`text-xs font-medium ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}>
                    {userData.dept} - {userData.year}
                  </span>
                </div>
              </div>
            </div>

            {/* Security Notice */}
            <div className={`p-3 rounded-lg border flex items-start space-x-3 ${
              theme === "dark" 
                ? "bg-blue-900/20 border-blue-800/30" 
                : "bg-blue-50 border-blue-200"
            }`}>
              <Shield className={`w-5 h-5 mt-0.5 ${
                theme === "dark" ? "text-blue-400" : "text-blue-600"
              }`} />
              <div>
                <p className={`text-xs font-medium ${
                  theme === "dark" ? "text-blue-300" : "text-blue-700"
                }`}>
                  Secure Payment
                </p>
                <p className={`text-xs ${
                  theme === "dark" ? "text-blue-400" : "text-blue-600"
                }`}>
                  Your payment is processed securely by Razorpay
                </p>
              </div>
            </div>

            {error && (
              <div className={`p-3 rounded-lg border flex items-start space-x-3 ${
                theme === "dark" 
                  ? "bg-red-900/20 border-red-800/30" 
                  : "bg-red-50 border-red-200"
              }`}>
                <AlertCircle className={`w-5 h-5 mt-0.5 ${
                  theme === "dark" ? "text-red-400" : "text-red-600"
                }`} />
                <div>
                  <p className={`text-xs font-medium ${
                    theme === "dark" ? "text-red-300" : "text-red-700"
                  }`}>
                    Error
                  </p>
                  <p className={`text-xs ${
                    theme === "dark" ? "text-red-400" : "text-red-600"
                  }`}>
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className={`flex-1 py-3 px-4 rounded-lg border font-medium text-sm transition-all duration-200 ${
                  theme === "dark"
                    ? "border-gray-600 text-gray-300 hover:bg-gray-800"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}>
                Cancel
              </button>
              <button
                onClick={handlePayment}
                className={`flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 text-white ${
                  theme === "dark"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-gray-900 hover:bg-gray-800"
                }`}>
                Pay ₹300
              </button>
            </div>
          </div>
        );

      case "processing":
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h3 className={`text-lg font-semibold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
              Processing Payment
            </h3>
            <p className={`text-sm ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
              Please wait while we verify your payment...
            </p>
          </div>
        );

      case "success":
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className={`text-lg font-semibold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
              Payment Successful!
            </h3>
            <p className={`text-sm ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
              Your registration is complete. Check your email for confirmation.
            </p>
          </div>
        );

      case "error":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className={`text-lg font-semibold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
                Payment Failed
              </h3>
              <p className={`text-sm ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}>
                {error || "Something went wrong with your payment"}
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className={`flex-1 py-3 px-4 rounded-lg border font-medium text-sm transition-all duration-200 ${
                  theme === "dark"
                    ? "border-gray-600 text-gray-300 hover:bg-gray-800"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}>
                Cancel
              </button>
              <button
                onClick={retryPayment}
                className={`flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 text-white ${
                  theme === "dark"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-gray-900 hover:bg-gray-800"
                }`}>
                Try Again
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={paymentStep === "ready" || paymentStep === "error" ? onClose : undefined}
      />
      
      {/* Modal */}
      <div className={`relative w-full max-w-md rounded-2xl p-6 ${
        theme === "dark"
          ? "bg-gray-900 border border-gray-800"
          : "bg-white border border-gray-200"
      } shadow-2xl`}>
        {/* Close button - only show when payment is not processing */}
        {(paymentStep === "ready" || paymentStep === "error") && (
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 p-2 rounded-lg transition-colors ${
              theme === "dark"
                ? "hover:bg-gray-800 text-gray-400"
                : "hover:bg-gray-100 text-gray-600"
            }`}>
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Content */}
        {renderContent()}
      </div>
    </div>
  );
}

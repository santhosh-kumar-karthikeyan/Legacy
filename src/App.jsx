import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Analytics } from "@vercel/analytics/react";
import CoordinatorsPage from "./components/CoordinatorsPage";
import {
  Navbar,
  Login,
  Signup,
  ResetPassword,
  EmailVerification,
  Home,
  AdminInvite,
  AdminInviteAccept,
  AdminSignup,
  CreateEvent,
  EditEvent,
  ProtectedRoute,
  AdminsByClub,
  SuperAdminDashboardV2,
  AdminDashboard,
  Enroll,
  MaintenancePage,
} from "./components";
import EventRegistration from "./components/EventRegistration";
import EventRegistrationForm from "./components/EventRegistrationForm";
import EventDetail from "./components/EventDetail";
import TeamInvite from "./components/TeamInvite";
import MyRegistrations from "./components/MyRegistrations";
import CollegeRegistrations from "./components/CollegeRegistrations";
import ToastContainer from "./components/ToastContainer";
import ViewRegistrations from "./components/ViewRegistrations";

export default function App() {


  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <Navbar />
            <Analytics />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth/signin" element={<Login />} />
              { <Route path="/auth/signup" element={<Signup />} /> }
              <Route
                path="/auth/reset-password/:token"
                element={<ResetPassword />}
              />
              <Route
                path="/auth/verify/:token"
                element={<EmailVerification />}
              />
              <Route
                path="/admin/invite"
                element={
                  <ProtectedRoute superAdminOnly={true}>
                    <AdminInvite />
                  </ProtectedRoute>
                }
              />
              <Route path="/coordinators" element={<CoordinatorsPage />} />
              <Route
                path="/admin/invite/:token"
                element={<AdminInviteAccept />}
              />
              <Route path="/admin/signup/:token" element={<AdminSignup />} />
              <Route
                path="/admin/events/create"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <CreateEvent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/edit-event/:eventId"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <EditEvent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/clubs"
                element={
                  <ProtectedRoute superAdminOnly={true}>
                    <AdminsByClub />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/super-admin/dashboard"
                element={
                  <ProtectedRoute superAdminOnly={true}>
                    <SuperAdminDashboardV2 />
                  </ProtectedRoute>
                }
              />
              <Route path="/coordinators" element={<CoordinatorsPage />} />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/enroll" element={<Enroll />} />
              <Route path="/event/:eventId" element={<EventDetail />} />
              <Route
                path="/register/:eventId"
                element={
                  <ProtectedRoute>
                    <EventRegistration />
                  </ProtectedRoute>
                }
              />
              {/*
              <Route
                path="/event-registration"
                element={
                  <ProtectedRoute>
                    {/* Deprecated full page registration form now replaced by modal on /registrations 
                    <ViewRegistrations />
                  </ProtectedRoute>
                }
              />
              */}
              <Route
                path="/registrations"
                element={
                  <ProtectedRoute>
                    <ViewRegistrations />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-registrations"
                element={
                  <ProtectedRoute>
                    <MyRegistrations />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/event-registration"
                element={
                  <ProtectedRoute>
                    <CollegeRegistrations />
                  </ProtectedRoute>
                }
              />
              <Route path="/invite/:token" element={<TeamInvite />} />
            </Routes>
            <ToastContainer />
          </Router>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
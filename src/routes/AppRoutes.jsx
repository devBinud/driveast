import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MainLayout     from "../components/layout/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import Dashboard      from "../pages/Dashboard";
import Enquiries      from "../pages/Enquiries";
import NewEnquiry     from "../pages/Enquiries/NewEnquiry";
import EditEnquiry    from "../pages/Enquiries/EditEnquiry";
import Bookings       from "../pages/Bookings";
import Drivers        from "../pages/Drivers";
import Templates      from "../pages/Templates";
import Settings       from "../pages/Settings";
import Chat           from "../pages/Chat";
import Login          from "../pages/Auth/Login";

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <Login />}
        />

        {/* Protected — all wrapped in MainLayout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout><Dashboard /></MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/enquiries"
          element={
            <ProtectedRoute>
              <MainLayout><Enquiries /></MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/enquiries/new"
          element={
            <ProtectedRoute>
              <MainLayout><NewEnquiry /></MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/enquiries/edit/:id"
          element={
            <ProtectedRoute>
              <MainLayout><EditEnquiry /></MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <MainLayout><Bookings /></MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/drivers"
          element={
            <ProtectedRoute>
              <MainLayout><Drivers /></MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/templates"
          element={
            <ProtectedRoute>
              <MainLayout><Templates /></MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <MainLayout><Settings /></MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <MainLayout><Chat /></MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MainLayout     from "../components/layout/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import Dashboard      from "../pages/Dashboard";
import Enquiries      from "../pages/Enquiries";
import NewEnquiry     from "../pages/Enquiries/NewEnquiry";
import EditEnquiry    from "../pages/Enquiries/EditEnquiry";
import Bookings       from "../pages/Bookings";
import NewBooking     from "../pages/Bookings/NewBooking";
import EditBooking    from "../pages/Bookings/EditBooking";
import Drivers        from "../pages/Drivers";
import NewDriver      from "../pages/Drivers/NewDriver";
import EditDriver     from "../pages/Drivers/EditDriver";
import Reminders      from "../pages/Reminders";
import Templates      from "../pages/Templates";
import Settings       from "../pages/Settings";
import Chat           from "../pages/Chat";
import TripPage       from "../pages/Trip";
import Login          from "../pages/Auth/Login";

/* Shorthand wrapper */
const P = ({ children }) => (
  <ProtectedRoute><MainLayout>{children}</MainLayout></ProtectedRoute>
);

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login"     element={user ? <Navigate to="/" replace /> : <Login />} />
        {/* Public trip page — no auth, no layout */}
        <Route path="/trip/:id"  element={<TripPage />} />

        {/* Protected */}
        <Route path="/"                   element={<P><Dashboard /></P>} />
        <Route path="/enquiries"          element={<P><Enquiries /></P>} />
        <Route path="/enquiries/new"      element={<P><NewEnquiry /></P>} />
        <Route path="/enquiries/edit/:id" element={<P><EditEnquiry /></P>} />
        <Route path="/bookings"           element={<P><Bookings /></P>} />
        <Route path="/bookings/new"       element={<P><NewBooking /></P>} />
        <Route path="/bookings/edit/:id"  element={<P><EditBooking /></P>} />
        <Route path="/drivers"            element={<P><Drivers /></P>} />
        <Route path="/drivers/new"        element={<P><NewDriver /></P>} />
        <Route path="/drivers/edit/:id"   element={<P><EditDriver /></P>} />
        <Route path="/reminders"          element={<P><Reminders /></P>} />
        <Route path="/templates"          element={<P><Templates /></P>} />
        <Route path="/settings"           element={<P><Settings /></P>} />
        <Route path="/chat"               element={<P><Chat /></P>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;

import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, PlusCircle, CalendarCheck, Car,
  ChevronRight, Sparkles, List, Settings,
  MessageCircle, Bell, BarChart2,
} from "lucide-react";
import logo from "../../assets/logo.png";
import useEnquiries from "../../hooks/useEnquiries";
import useBookings  from "../../hooks/useBookings";
import useReminders from "../../hooks/useReminders";
import { ENQUIRY_STATUS, BOOKING_STATUS } from "../../utils/constants";
import "../../styles/sidebar.css";

const Sidebar = ({ isOpen, onClose }) => {
  const { enquiries } = useEnquiries();
  const { bookings  } = useBookings();
  const { reminders } = useReminders();

  /* Live counts */
  const newEnquiries     = enquiries.filter(e => e.status === ENQUIRY_STATUS.NEW).length;
  const activeBookings   = bookings.filter(b => b.status === BOOKING_STATUS.ASSIGNED || b.status === BOOKING_STATUS.IN_PROGRESS || b.status === BOOKING_STATUS.PENDING).length;
  const overdueReminders = reminders.filter(r => !r.done && r.dueDate && new Date(r.dueDate) < new Date()).length;
  const pendingReminders = reminders.filter(r => !r.done).length;

  const NAV_ITEMS = [
    {
      section: "Overview",
      links: [
        { to: "/",    icon: LayoutDashboard, label: "Dashboard" },
      ],
    },
    {
      section: "Enquiries",
      links: [
        { to: "/enquiries/new", icon: PlusCircle, label: "Add New Enquiry" },
        { to: "/enquiries",     icon: List,        label: "View All Enquiries", count: newEnquiries > 0 ? newEnquiries : null, countColor: "#6C63FF" },
      ],
    },
    {
      section: "Operations",
      links: [
        { to: "/bookings",  icon: CalendarCheck, label: "Bookings",  count: activeBookings > 0 ? activeBookings : null, countColor: "#00C896" },
        { to: "/drivers",   icon: Car,           label: "Drivers" },
        { to: "/reminders", icon: Bell,          label: "Reminders", count: pendingReminders > 0 ? pendingReminders : null, countColor: overdueReminders > 0 ? "#EF4444" : "#F59E0B" },
      ],
    },
    {
      section: "Settings",
      links: [
        { to: "/templates", icon: MessageCircle, label: "WhatsApp Templates" },
        { to: "/settings",  icon: Settings,      label: "Settings" },
      ],
    },
  ];

  return (
    <aside className={`sidebar${isOpen ? " sidebar-mobile-open" : ""}`}>
      {/* Logo */}
      <NavLink to="/" className="sidebar-logo" onClick={onClose}>
        <img src={logo} alt="Driveast logo" className="sidebar-logo-img" />
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-name">Driveast</span>
          <span className="sidebar-logo-tagline">Let's Travel Northeast</span>
        </div>
      </NavLink>

      {/* AI Chat */}
      <div className="sidebar-chat-section">
        <NavLink
          to="/chat"
          onClick={onClose}
          className={({ isActive }) => `sidebar-chat-btn${isActive ? " active" : ""}`}
        >
          <span className="sidebar-chat-icon"><Sparkles size={15} strokeWidth={1.8} /></span>
          <span className="sidebar-chat-label">AI Assistant</span>
          <span className="sidebar-chat-badge">Beta</span>
        </NavLink>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((section) => (
          <div key={section.section}>
            <p className="sidebar-section-label">{section.section}</p>
            {section.links.map(({ to, icon: Icon, label, count, countColor }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/" || to === "/enquiries"}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
              >
                <span className="sidebar-link-icon">
                  <Icon size={17} strokeWidth={1.8} />
                </span>
                <span className="sidebar-link-label">{label}</span>
                {count != null && (
                  <span style={{
                    minWidth: 20, height: 20, borderRadius: "var(--radius-full)",
                    background: countColor || "var(--color-primary)",
                    color: "#fff", fontSize: "0.6rem", fontWeight: "var(--font-bold)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    padding: "0 5px", flexShrink: 0,
                  }}>
                    {count}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">A</div>
          <div className="sidebar-user-info">
            <p className="sidebar-user-name">Admin</p>
            <p className="sidebar-user-role">Operator</p>
          </div>
          <ChevronRight size={14} className="sidebar-user-chevron" />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

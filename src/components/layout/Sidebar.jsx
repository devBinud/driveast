import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  CalendarCheck,
  Car,
  ChevronRight,
  Sparkles,
  List,
  Settings,
  MessageCircle,
} from "lucide-react";
import logo from "../../assets/logo.jpg";
import "../../styles/sidebar.css";

const NAV_ITEMS = [
  {
    section: "Overview",
    links: [
      { to: "/",              icon: LayoutDashboard, label: "Dashboard"          },
    ],
  },
  {
    section: "Enquiries",
    links: [
      { to: "/enquiries/new", icon: PlusCircle,      label: "Add New Enquiry"    },
      { to: "/enquiries",     icon: List,             label: "View All Enquiries" },
    ],
  },
  {
    section: "Operations",
    links: [
      { to: "/bookings",      icon: CalendarCheck,   label: "Bookings"           },
      { to: "/drivers",       icon: Car,             label: "Drivers"            },
    ],
  },
  {
    section: "Settings",
    links: [
      { to: "/templates",     icon: MessageCircle,   label: "WhatsApp Templates" },
      { to: "/settings",      icon: Settings,        label: "Settings"           },
    ],
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <aside className={`sidebar${isOpen ? " sidebar-mobile-open" : ""}`}>
      {/* Logo */}
      <NavLink to="/" className="sidebar-logo">
        <img src={logo} alt="DrivEast logo" className="sidebar-logo-img" />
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
          className={({ isActive }) =>
            `sidebar-chat-btn${isActive ? " active" : ""}`
          }
        >
          <span className="sidebar-chat-icon">
            <Sparkles size={15} strokeWidth={1.8} />
          </span>
          <span className="sidebar-chat-label">AI Assistant</span>
          <span className="sidebar-chat-badge">Beta</span>
        </NavLink>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((section) => (
          <div key={section.section}>
            <p className="sidebar-section-label">{section.section}</p>
            {section.links.map(({ to, icon: Icon, label, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/" || to === "/enquiries"}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? " active" : ""}`
                }
              >
                <span className="sidebar-link-icon">
                  <Icon size={17} strokeWidth={1.8} />
                </span>
                <span className="sidebar-link-label">{label}</span>
                {badge != null && (
                  <span className="sidebar-link-badge">{badge}</span>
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

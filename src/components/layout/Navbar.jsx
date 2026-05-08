import { useLocation, useNavigate } from "react-router-dom";
import { Search, Bell, LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "../../styles/navbar.css";

const PAGE_TITLES = {
  "/":                  "Dashboard",
  "/enquiries":         "Enquiries",
  "/enquiries/new":     "New Enquiry",
  "/bookings":          "Bookings",
  "/bookings/new":      "New Booking",
  "/drivers":           "Drivers",
  "/drivers/new":       "Add Driver",
  "/reminders":         "Reminders",
  "/templates":         "WhatsApp Templates",
  "/settings":          "Settings",
  "/chat":              "AI Assistant",
};

const Navbar = ({ onMenuClick }) => {
  const location           = useLocation();
  const navigate           = useNavigate();
  const { user, signOut }  = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const title   = PAGE_TITLES[location.pathname] ?? "DrivEast";
  const initial = user?.email?.[0]?.toUpperCase() ?? "A";

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Hamburger — mobile only */}
        <button className="mobile-menu-btn" onClick={onMenuClick} aria-label="Toggle menu">
          <Menu size={18} strokeWidth={2} />
        </button>
        <h1 className="navbar-page-title">{title}</h1>
      </div>

      <div className="navbar-right">
        {/* Search */}
        <div className="navbar-search">
          <span className="navbar-search-icon">
            <Search size={14} strokeWidth={2.2} />
          </span>
          <input
            type="text"
            className="navbar-search-input"
            placeholder="Search anything..."
            aria-label="Search"
          />
        </div>

        <div className="navbar-divider" aria-hidden="true" />

        {/* Notifications */}
        <button className="navbar-icon-btn" aria-label="Notifications">
          <Bell size={16} strokeWidth={1.8} />
          <span className="navbar-notif-dot" aria-hidden="true" />
        </button>

        {/* Avatar + dropdown */}
        <div style={{ position: "relative" }}>
          <div
            className="navbar-avatar"
            role="button"
            tabIndex={0}
            aria-label="User menu"
            onClick={() => setMenuOpen((v) => !v)}
            onKeyDown={(e) => e.key === "Enter" && setMenuOpen((v) => !v)}
          >
            {initial}
          </div>

          {menuOpen && (
            <>
              {/* Backdrop */}
              <div
                style={{ position: "fixed", inset: 0, zIndex: 99 }}
                onClick={() => setMenuOpen(false)}
              />
              {/* Dropdown */}
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-lg)",
                  boxShadow: "var(--shadow-lg)",
                  minWidth: "200px",
                  zIndex: 100,
                  overflow: "hidden",
                  animation: "slideUp var(--transition-fast)",
                }}
              >
                <div
                  style={{
                    padding: "var(--space-4)",
                    borderBottom: "1px solid var(--color-border-light)",
                  }}
                >
                  <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>
                    Admin
                  </p>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: "2px" }}>
                    {user?.email}
                  </p>
                </div>
                <div style={{ padding: "var(--space-2)" }}>
                  <button
                    onClick={handleSignOut}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-3)",
                      width: "100%",
                      padding: "var(--space-2) var(--space-3)",
                      borderRadius: "var(--radius-md)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "var(--text-sm)",
                      color: "var(--color-danger)",
                      fontFamily: "var(--font-display)",
                      fontWeight: "var(--font-medium)",
                      transition: "background var(--transition-fast)",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "var(--color-danger-bg)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "none"}
                  >
                    <LogOut size={14} strokeWidth={2} />
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

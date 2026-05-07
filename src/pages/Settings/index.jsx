import { useState } from "react";
import { Save, User, Building2, Phone, MapPin, Bell, Shield, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Section = ({ icon: Icon, title, children }) => (
  <div className="card" style={{ marginBottom: "var(--space-5)" }}>
    <div className="card-header" style={{ marginBottom: "var(--space-5)", paddingBottom: "var(--space-4)", borderBottom: "1px solid var(--color-border-light)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
        <div style={{ width: 32, height: 32, borderRadius: "var(--radius-md)", background: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={15} strokeWidth={2} />
        </div>
        <h3 className="card-title">{title}</h3>
      </div>
    </div>
    {children}
  </div>
);

const SettingsRow = ({ label, hint, children }) => (
  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--space-6)", paddingBottom: "var(--space-5)", marginBottom: "var(--space-5)", borderBottom: "1px solid var(--color-border-light)" }}>
    <div style={{ flex: 1 }}>
      <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>{label}</p>
      {hint && <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: "3px" }}>{hint}</p>}
    </div>
    <div style={{ flexShrink: 0, minWidth: "220px" }}>{children}</div>
  </div>
);

const Settings = () => {
  const { user, signOut } = useAuth();
  const navigate          = useNavigate();

  const [agency, setAgency] = useState({
    name:    "Driveast",
    tagline: "Let's Travel Northeast",
    phone:   "",
    email:   user?.email || "",
    address: "",
    city:    "Guwahati",
    state:   "Assam",
  });

  const [notifications, setNotifications] = useState({
    newEnquiry:   true,
    bookingUpdate: true,
    reminders:    true,
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">Settings</h2>
          <p className="page-subtitle">Manage your agency profile and preferences.</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          <Save size={15} strokeWidth={2} />
          {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      {/* Agency Profile */}
      <Section icon={Building2} title="Agency Profile">
        <SettingsRow label="Agency Name" hint="Displayed across the dashboard and communications">
          <input className="form-input" value={agency.name} onChange={(e) => setAgency({ ...agency, name: e.target.value })} />
        </SettingsRow>
        <SettingsRow label="Tagline" hint="Short description shown under the logo">
          <input className="form-input" value={agency.tagline} onChange={(e) => setAgency({ ...agency, tagline: e.target.value })} />
        </SettingsRow>
        <SettingsRow label="Contact Phone" hint="Primary contact number for the agency">
          <input className="form-input" type="tel" placeholder="+91 98765 43210" value={agency.phone} onChange={(e) => setAgency({ ...agency, phone: e.target.value })} />
        </SettingsRow>
        <SettingsRow label="City / State" hint="Your base of operations">
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            <input className="form-input" placeholder="City" value={agency.city} onChange={(e) => setAgency({ ...agency, city: e.target.value })} />
            <input className="form-input" placeholder="State" value={agency.state} onChange={(e) => setAgency({ ...agency, state: e.target.value })} />
          </div>
        </SettingsRow>
        <div style={{ borderBottom: "none", paddingBottom: 0, marginBottom: 0 }}>
          <SettingsRow label="Address" hint="Full office address (optional)">
            <textarea className="form-textarea" rows={2} style={{ minHeight: "auto" }} placeholder="Street, Area, City" value={agency.address} onChange={(e) => setAgency({ ...agency, address: e.target.value })} />
          </SettingsRow>
        </div>
      </Section>

      {/* Account */}
      <Section icon={User} title="Account">
        <SettingsRow label="Email Address" hint="Your login email — cannot be changed here">
          <input className="form-input" value={user?.email || ""} disabled style={{ opacity: 0.6, cursor: "not-allowed" }} />
        </SettingsRow>
        <div style={{ borderBottom: "none", paddingBottom: 0, marginBottom: 0 }}>
          <SettingsRow label="Role" hint="Your access level in the system">
            <input className="form-input" value="Admin / Operator" disabled style={{ opacity: 0.6, cursor: "not-allowed" }} />
          </SettingsRow>
        </div>
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notifications">
        {[
          { key: "newEnquiry",    label: "New Enquiry",    hint: "Alert when a new enquiry is added" },
          { key: "bookingUpdate", label: "Booking Update", hint: "Alert when a booking status changes" },
          { key: "reminders",     label: "Reminders",      hint: "Daily follow-up reminder alerts" },
        ].map(({ key, label, hint }, i, arr) => (
          <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: i < arr.length - 1 ? "var(--space-4)" : 0, marginBottom: i < arr.length - 1 ? "var(--space-4)" : 0, borderBottom: i < arr.length - 1 ? "1px solid var(--color-border-light)" : "none" }}>
            <div>
              <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>{label}</p>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: "2px" }}>{hint}</p>
            </div>
            <button
              type="button"
              onClick={() => setNotifications((n) => ({ ...n, [key]: !n[key] }))}
              style={{
                width: 44, height: 24, borderRadius: 12,
                background: notifications[key] ? "var(--color-primary)" : "var(--color-surface-3)",
                border: "none", cursor: "pointer", position: "relative",
                transition: "background var(--transition-base)", flexShrink: 0,
              }}
              aria-label={`Toggle ${label}`}
            >
              <span style={{
                position: "absolute", top: 3,
                left: notifications[key] ? 23 : 3,
                width: 18, height: 18, borderRadius: "50%",
                background: "#fff",
                boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
                transition: "left var(--transition-base)",
              }} />
            </button>
          </div>
        ))}
      </Section>

      {/* Danger zone */}
      <Section icon={Shield} title="Account Actions">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Sign Out</p>
            <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: "2px" }}>Sign out of your Driveast account</p>
          </div>
          <button
            className="btn btn-secondary"
            onClick={handleSignOut}
            style={{ color: "var(--color-danger)", borderColor: "var(--color-danger-bg)" }}
          >
            <LogOut size={14} strokeWidth={2} />
            Sign Out
          </button>
        </div>
      </Section>
    </div>
  );
};

export default Settings;

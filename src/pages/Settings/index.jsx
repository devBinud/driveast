import { useState, useEffect } from "react";
import { Save, User, Building2, Bell, Shield, LogOut, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { db } from "../../firebase/firestore";
import { doc, getDoc, setDoc } from "firebase/firestore";

const SETTINGS_DOC = "settings/agency";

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

const SettingsRow = ({ label, hint, last, children }) => (
  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--space-6)", paddingBottom: last ? 0 : "var(--space-5)", marginBottom: last ? 0 : "var(--space-5)", borderBottom: last ? "none" : "1px solid var(--color-border-light)" }}>
    <div style={{ flex: 1 }}>
      <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>{label}</p>
      {hint && <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: "3px" }}>{hint}</p>}
    </div>
    <div style={{ flexShrink: 0, minWidth: "220px" }}>{children}</div>
  </div>
);

const Toggle = ({ value, onChange, label }) => (
  <button
    type="button"
    onClick={() => onChange(!value)}
    style={{ width: 44, height: 24, borderRadius: 12, background: value ? "var(--color-primary)" : "var(--color-surface-3)", border: "none", cursor: "pointer", position: "relative", transition: "background var(--transition-base)", flexShrink: 0 }}
    aria-label={label}
  >
    <span style={{ position: "absolute", top: 3, left: value ? 23 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.2)", transition: "left var(--transition-base)" }} />
  </button>
);

const Settings = () => {
  const { user, signOut } = useAuth();
  const navigate          = useNavigate();
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);

  const [agency, setAgency] = useState({
    name: "Driveast", tagline: "Let's Travel Northeast",
    phone: "", address: "", city: "Guwahati", state: "Assam",
  });

  const [notifications, setNotifications] = useState({
    newEnquiry: true, bookingUpdate: true, reminders: true,
  });

  // Load from Firestore
  useEffect(() => {
    getDoc(doc(db, "settings", "agency")).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.agency)       setAgency((a) => ({ ...a, ...data.agency }));
        if (data.notifications) setNotifications((n) => ({ ...n, ...data.notifications }));
      }
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "agency"), { agency, notifications }, { merge: true });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-16)" }}><span className="spinner" /></div>;

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">Settings</h2>
          <p className="page-subtitle">Manage your agency profile and preferences.</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving
            ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: "#fff" }} />
            : saved
              ? <><CheckCircle2 size={15} strokeWidth={2} /> Saved!</>
              : <><Save size={15} strokeWidth={2} /> Save Changes</>
          }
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
          <input className="form-input" type="tel" maxLength={10} placeholder="98765 43210" value={agency.phone} onChange={(e) => setAgency({ ...agency, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />
        </SettingsRow>
        <SettingsRow label="City / State" hint="Your base of operations">
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            <input className="form-input" placeholder="City" value={agency.city} onChange={(e) => setAgency({ ...agency, city: e.target.value })} />
            <input className="form-input" placeholder="State" value={agency.state} onChange={(e) => setAgency({ ...agency, state: e.target.value })} />
          </div>
        </SettingsRow>
        <SettingsRow label="Address" hint="Full office address (optional)" last>
          <textarea className="form-textarea" rows={2} style={{ minHeight: "auto" }} placeholder="Street, Area, City" value={agency.address} onChange={(e) => setAgency({ ...agency, address: e.target.value })} />
        </SettingsRow>
      </Section>

      {/* Account */}
      <Section icon={User} title="Account">
        <SettingsRow label="Email Address" hint="Your login email">
          <input className="form-input" value={user?.email || ""} disabled style={{ opacity: 0.6, cursor: "not-allowed" }} />
        </SettingsRow>
        <SettingsRow label="Role" hint="Your access level" last>
          <input className="form-input" value="Admin / Operator" disabled style={{ opacity: 0.6, cursor: "not-allowed" }} />
        </SettingsRow>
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
            <Toggle value={notifications[key]} onChange={(v) => setNotifications((n) => ({ ...n, [key]: v }))} label={label} />
          </div>
        ))}
      </Section>

      {/* Sign out */}
      <Section icon={Shield} title="Account Actions">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Sign Out</p>
            <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: "2px" }}>Sign out of your Driveast account</p>
          </div>
          <button className="btn btn-secondary" onClick={handleSignOut} style={{ color: "var(--color-danger)", borderColor: "var(--color-danger-bg)" }}>
            <LogOut size={14} strokeWidth={2} /> Sign Out
          </button>
        </div>
      </Section>
    </div>
  );
};

export default Settings;

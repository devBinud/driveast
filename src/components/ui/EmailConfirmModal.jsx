import { useState } from "react";
import { Mail, X, Send, MapPin, Calendar, User, AlertCircle } from "lucide-react";

const EmailConfirmModal = ({ booking, onConfirm, onClose }) => {
  const [email, setEmail]     = useState(booking.customerEmail || "");
  const [sending, setSending] = useState(false);
  const [error, setError]     = useState("");

  const validate = () => {
    if (!email.trim())                        return "Email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
    return "";
  };

  const handleSend = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setSending(true);
    await onConfirm({ ...booking, customerEmail: email });
    setSending(false);
  };

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(14,12,40,0.5)",
      backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: "var(--z-modal)", padding: "var(--space-4)",
    }}>
      <div style={{
        background: "var(--color-surface)",
        borderRadius: "var(--radius-2xl)",
        boxShadow: "var(--shadow-xl)",
        width: "100%", maxWidth: "460px",
        animation: "slideUp 220ms cubic-bezier(0.34,1.56,0.64,1)",
        overflow: "hidden",
      }}>

        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))",
          padding: "var(--space-6) var(--space-7)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <div style={{ width: 40, height: 40, borderRadius: "var(--radius-md)", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Mail size={20} strokeWidth={1.8} color="#fff" />
            </div>
            <div>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", fontWeight: "var(--font-bold)", color: "#fff", margin: 0 }}>
                Send Trip Confirmation
              </p>
              <p style={{ fontSize: "var(--text-xs)", color: "rgba(255,255,255,0.65)", margin: 0, marginTop: 2 }}>
                Email will be sent to the customer
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "var(--radius-md)", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff" }}>
            <X size={15} strokeWidth={2} />
          </button>
        </div>

        {/* Trip summary */}
        <div style={{ padding: "var(--space-5) var(--space-7)", background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border-light)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <User size={13} strokeWidth={2} style={{ color: "var(--color-text-muted)", flexShrink: 0 }} />
              <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>
                {booking.customerName}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <MapPin size={13} strokeWidth={2} style={{ color: "var(--color-success)", flexShrink: 0 }} />
              <span style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
                {booking.pickup} → {booking.destination}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <Calendar size={13} strokeWidth={2} style={{ color: "var(--color-primary)", flexShrink: 0 }} />
              <span style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
                {booking.tripDate ? new Date(booking.tripDate).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }) : "—"}
                {booking.tripTime ? ` at ${booking.tripTime}` : ""}
              </span>
            </div>
          </div>
        </div>

        {/* Email input */}
        <div style={{ padding: "var(--space-6) var(--space-7)" }}>
          <label style={{ display: "block", fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-secondary)", fontFamily: "var(--font-display)", marginBottom: "var(--space-2)" }}>
            Customer Email Address <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <input
            type="email"
            className={`form-input${error ? " error" : ""}`}
            placeholder="customer@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            autoFocus
          />
          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginTop: "var(--space-2)", color: "var(--color-danger)", fontSize: "var(--text-xs)" }}>
              <AlertCircle size={13} strokeWidth={2} />
              {error}
            </div>
          )}
          <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: "var(--space-2)" }}>
            A beautifully formatted trip confirmation will be sent with all details and a link to view the trip online.
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "var(--space-3)", padding: "var(--space-5) var(--space-7)", borderTop: "1px solid var(--color-border-light)", justifyContent: "flex-end" }}>
          <button className="btn btn-secondary" onClick={onClose} disabled={sending}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSend} disabled={sending}>
            {sending ? (
              <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: "#fff" }} />
            ) : (
              <><Send size={14} strokeWidth={2} /> Send Email</>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default EmailConfirmModal;

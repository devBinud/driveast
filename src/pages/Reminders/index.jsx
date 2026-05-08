import { useState } from "react";
import { Bell, Plus, Check, Trash2, Phone, Calendar, Clock } from "lucide-react";
import useReminders from "../../hooks/useReminders";
import { addReminder, updateReminder, deleteReminder } from "../../services/reminderService";
import { openWhatsApp } from "../../utils/whatsapp";
import "./reminders.css";

const INITIAL_FORM = { title: "", customerName: "", phone: "", dueDate: "", dueTime: "", notes: "" };

const AddReminderModal = ({ onSave, onClose }) => {
  const [form, setForm]       = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: "" })); };

  const validate = () => {
    const e = {};
    if (!form.title.trim())   e.title   = "Required";
    if (!form.dueDate)        e.dueDate = "Required";
    return e;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await onSave(form);
    setLoading(false);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(14,12,40,0.5)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: "var(--z-modal)", padding: "var(--space-4)" }}>
      <div style={{ background: "var(--color-surface)", borderRadius: "var(--radius-2xl)", padding: "var(--space-8)", maxWidth: 480, width: "100%", boxShadow: "var(--shadow-xl)", animation: "slideUp 220ms ease" }}>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-xl)", fontWeight: "var(--font-bold)", marginBottom: "var(--space-6)" }}>New Reminder</h2>

        <div className="form-group">
          <label className="form-label">Reminder Title <span style={{ color: "var(--color-danger)" }}>*</span></label>
          <input className={`form-input${errors.title ? " error" : ""}`} placeholder="e.g. Follow up with Rahul" value={form.title} onChange={(e) => set("title", e.target.value)} />
          {errors.title && <p className="form-error">{errors.title}</p>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input className="form-input" placeholder="Optional" value={form.customerName} onChange={(e) => set("customerName", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" type="tel" placeholder="Optional" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Due Date <span style={{ color: "var(--color-danger)" }}>*</span></label>
            <input className={`form-input${errors.dueDate ? " error" : ""}`} type="date" value={form.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
            {errors.dueDate && <p className="form-error">{errors.dueDate}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Due Time</label>
            <input className="form-input" type="time" value={form.dueTime} onChange={(e) => set("dueTime", e.target.value)} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-textarea" rows={2} style={{ minHeight: "auto" }} placeholder="What to discuss..." value={form.notes} onChange={(e) => set("notes", e.target.value)} />
        </div>

        <div style={{ display: "flex", gap: "var(--space-3)", justifyContent: "flex-end", marginTop: "var(--space-4)" }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: "#fff" }} /> : <><Bell size={15} strokeWidth={2} /> Save Reminder</>}
          </button>
        </div>
      </div>
    </div>
  );
};

const Reminders = () => {
  const { reminders, loading } = useReminders();
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter]       = useState("All");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const categorized = {
    Overdue:  reminders.filter((r) => !r.done && r.dueDate && new Date(r.dueDate) < today),
    Today:    reminders.filter((r) => !r.done && r.dueDate && new Date(r.dueDate).toDateString() === today.toDateString()),
    Upcoming: reminders.filter((r) => !r.done && r.dueDate && new Date(r.dueDate) > today),
    Done:     reminders.filter((r) => r.done),
  };

  const filtered = filter === "All" ? reminders.filter((r) => !r.done) : (categorized[filter] || []);

  const handleSave = async (form) => {
    await addReminder({ ...form, done: false });
    setModalOpen(false);
  };

  const handleDone = async (id) => {
    await updateReminder(id, { done: true });
  };

  const handleDelete = async (id) => {
    await deleteReminder(id);
  };

  const isOverdue = (r) => r.dueDate && new Date(r.dueDate) < today && !r.done;
  const isToday   = (r) => r.dueDate && new Date(r.dueDate).toDateString() === today.toDateString();

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Reminders</h2>
          <p className="page-subtitle">Track follow-ups and never miss a customer callback.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={15} strokeWidth={2.5} /> Add Reminder
        </button>
      </div>

      {/* Filter tabs */}
      <div className="card" style={{ padding: "var(--space-4) var(--space-5)", marginBottom: "var(--space-5)" }}>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          {["All", "Overdue", "Today", "Upcoming", "Done"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: "5px 14px", borderRadius: "var(--radius-full)", border: "1.5px solid", borderColor: filter === f ? "var(--color-primary)" : "var(--color-border)", background: filter === f ? "var(--color-primary)" : "transparent", color: filter === f ? "#fff" : "var(--color-text-secondary)", fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)", fontFamily: "var(--font-display)", cursor: "pointer", transition: "all var(--transition-fast)" }}>
              {f}
              {f !== "All" && categorized[f] && <span style={{ marginLeft: 5, opacity: 0.7 }}>({categorized[f].length})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-16)" }}><span className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state" style={{ padding: "var(--space-16)" }}>
            <div style={{ width: 52, height: 52, borderRadius: "var(--radius-lg)", background: "#F59E0B12", display: "flex", alignItems: "center", justifyContent: "center", color: "#F59E0B", marginBottom: "var(--space-4)" }}>
              <Bell size={22} strokeWidth={1.5} />
            </div>
            <p className="empty-state-title">{filter === "All" ? "No reminders yet" : `No ${filter.toLowerCase()} reminders`}</p>
            <p className="empty-state-desc">Add a reminder to track follow-ups.</p>
          </div>
        </div>
      ) : (
        <div className="rmdr-list">
          {filtered.map((r) => (
            <div key={r.id} className={`rmdr-item${r.done ? " rmdr-done" : isOverdue(r) ? " rmdr-overdue" : isToday(r) ? " rmdr-today" : ""}`}>
              <div className="rmdr-item-left">
                <button
                  className={`rmdr-check${r.done ? " checked" : ""}`}
                  onClick={() => !r.done && handleDone(r.id)}
                  title={r.done ? "Done" : "Mark as done"}
                >
                  {r.done && <Check size={12} strokeWidth={3} />}
                </button>
              </div>
              <div className="rmdr-item-body">
                <p className="rmdr-item-title">{r.title}</p>
                <div className="rmdr-item-meta">
                  {r.customerName && (
                    <span className="rmdr-meta-chip">
                      <Phone size={10} strokeWidth={2} />{r.customerName}
                    </span>
                  )}
                  {r.dueDate && (
                    <span className={`rmdr-meta-chip${isOverdue(r) ? " overdue" : isToday(r) ? " today" : ""}`}>
                      <Calendar size={10} strokeWidth={2} />
                      {new Date(r.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                      {r.dueTime && ` · ${r.dueTime}`}
                    </span>
                  )}
                </div>
                {r.notes && <p className="rmdr-item-notes">{r.notes}</p>}
              </div>
              <div className="rmdr-item-actions">
                {r.phone && !r.done && (
                  <button className="btn-icon" title="WhatsApp" onClick={() => openWhatsApp(r.phone, `Hi ${r.customerName}, following up regarding your enquiry.`)} style={{ background: "#dcfce7", color: "#16a34a" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  </button>
                )}
                <button className="btn-icon" title="Delete" onClick={() => handleDelete(r.id)} style={{ color: "var(--color-danger)" }}>
                  <Trash2 size={13} strokeWidth={2} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && <AddReminderModal onSave={handleSave} onClose={() => setModalOpen(false)} />}
    </div>
  );
};

export default Reminders;

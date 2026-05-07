import { useState } from "react";
import {
  Plus, Search, Pencil, Trash2, Copy,
  MessageCircle, CheckCircle2, X, Send,
} from "lucide-react";
import { addTemplate, updateTemplate, deleteTemplate } from "../../services/templateService";
import useTemplates from "../../hooks/useTemplates";
import { openWhatsApp } from "../../utils/whatsapp";
import "./templates.css";

/* ── Variable tags that can be inserted ── */
const VARIABLES = [
  { tag: "{{name}}",        label: "Customer Name" },
  { tag: "{{pickup}}",      label: "Pickup"        },
  { tag: "{{destination}}", label: "Destination"   },
  { tag: "{{date}}",        label: "Trip Date"     },
  { tag: "{{vehicle}}",     label: "Vehicle"       },
  { tag: "{{fare}}",        label: "Fare"          },
  { tag: "{{phone}}",       label: "Phone"         },
];

const CATEGORIES = ["All", "Enquiry", "Booking", "Follow Up", "Reminder", "General"];

const INITIAL_FORM = { title: "", category: "General", message: "" };

/* ── Preview: replace variables with sample values ── */
const SAMPLE = {
  "{{name}}":        "Rahul Sharma",
  "{{pickup}}":      "Guwahati Airport",
  "{{destination}}": "Shillong",
  "{{date}}":        "15 Jun 2026",
  "{{vehicle}}":     "Innova",
  "{{fare}}":        "₹3,500",
  "{{phone}}":       "+91 98765 43210",
};

const renderPreview = (msg) =>
  msg.replace(/\{\{(\w+)\}\}/g, (match) => SAMPLE[match] || match);

/* ── Template Form Modal ── */
const TemplateForm = ({ initial, onSave, onClose }) => {
  const [form, setForm]       = useState(initial || INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});
  const textareaRef           = useState(null);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const insertVar = (tag) => {
    set("message", form.message + tag);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim())   e.title   = "Required";
    if (!form.message.trim()) e.message = "Required";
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
    <div className="tmpl-modal-overlay">
      <div className="tmpl-modal">
        {/* Header */}
        <div className="tmpl-modal-header">
          <div>
            <h2 className="tmpl-modal-title">{initial?.id ? "Edit Template" : "New Template"}</h2>
            <p className="tmpl-modal-sub">Create a reusable WhatsApp message</p>
          </div>
          <button className="tmpl-modal-close" onClick={onClose}>
            <X size={15} strokeWidth={2} />
          </button>
        </div>

        <div className="tmpl-modal-body">
          {/* Left — form */}
          <div className="tmpl-form-col">
            <div className="form-group">
              <label className="form-label">Template Title <span style={{ color: "var(--color-danger)" }}>*</span></label>
              <input
                className={`form-input${errors.title ? " error" : ""}`}
                placeholder="e.g. Booking Confirmation"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
              />
              {errors.title && <p className="form-error">{errors.title}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)" }}>
                {CATEGORIES.filter(c => c !== "All").map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => set("category", c)}
                    style={{
                      padding: "5px 14px",
                      borderRadius: "var(--radius-full)",
                      border: "1.5px solid",
                      borderColor: form.category === c ? "var(--color-primary)" : "var(--color-border)",
                      background: form.category === c ? "var(--color-primary)" : "transparent",
                      color: form.category === c ? "#fff" : "var(--color-text-secondary)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-semibold)",
                      fontFamily: "var(--font-display)",
                      cursor: "pointer",
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Message <span style={{ color: "var(--color-danger)" }}>*</span></label>
              <textarea
                className={`form-textarea${errors.message ? " error" : ""}`}
                placeholder="Hi {{name}}, your trip from {{pickup}} to {{destination}} is confirmed for {{date}}."
                value={form.message}
                onChange={(e) => set("message", e.target.value)}
                rows={5}
                style={{ minHeight: "120px" }}
              />
              {errors.message && <p className="form-error">{errors.message}</p>}

              {/* Variable chips */}
              <div className="tmpl-vars">
                <span className="tmpl-vars-label">Insert variable:</span>
                {VARIABLES.map((v) => (
                  <button
                    key={v.tag}
                    type="button"
                    className="tmpl-var-chip"
                    onClick={() => insertVar(v.tag)}
                    title={v.tag}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right — preview */}
          <div className="tmpl-preview-col">
            <p className="tmpl-preview-label">Live Preview</p>
            <div className="tmpl-phone-frame">
              <div className="tmpl-phone-header">
                <div className="tmpl-phone-avatar">D</div>
                <div>
                  <p className="tmpl-phone-name">Driveast</p>
                  <p className="tmpl-phone-status">online</p>
                </div>
              </div>
              <div className="tmpl-phone-body">
                {form.message ? (
                  <div className="tmpl-bubble">
                    {renderPreview(form.message)}
                    <span className="tmpl-bubble-time">now</span>
                  </div>
                ) : (
                  <p className="tmpl-preview-empty">Your message will appear here</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="tmpl-modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading
              ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: "#fff" }} />
              : <><CheckCircle2 size={15} strokeWidth={2} /> Save Template</>
            }
          </button>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════ */
const Templates = () => {
  const { templates, loading } = useTemplates();
  const [search, setSearch]         = useState("");
  const [catFilter, setCatFilter]   = useState("All");
  const [formOpen, setFormOpen]     = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copied, setCopied]         = useState(null);

  const filtered = templates.filter((t) => {
    const matchSearch = t.title?.toLowerCase().includes(search.toLowerCase()) ||
                        t.message?.toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter === "All" || t.category === catFilter;
    return matchSearch && matchCat;
  });

  const handleSave = async (form) => {
    if (editTarget?.id) {
      await updateTemplate(editTarget.id, form);
    } else {
      await addTemplate(form);
    }
    setFormOpen(false);
    setEditTarget(null);
  };

  const handleDelete = async () => {
    await deleteTemplate(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleCopy = (msg) => {
    navigator.clipboard.writeText(msg);
    setCopied(msg);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleSendWA = (t) => {
    openWhatsApp("", t.message);
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">WhatsApp Templates</h2>
          <p className="page-subtitle">Create and manage reusable message templates for quick customer communication.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTarget(null); setFormOpen(true); }}>
          <Plus size={15} strokeWidth={2.5} />
          New Template
        </button>
      </div>

      {/* Toolbar */}
      <div className="card" style={{ padding: "var(--space-4) var(--space-5)", marginBottom: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "300px" }}>
            <Search size={14} strokeWidth={2} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)", pointerEvents: "none" }} />
            <input
              className="form-input"
              placeholder="Search templates..."
              style={{ paddingLeft: 36 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                style={{
                  padding: "5px 14px", borderRadius: "var(--radius-full)",
                  border: "1.5px solid",
                  borderColor: catFilter === c ? "var(--color-primary)" : "var(--color-border)",
                  background: catFilter === c ? "var(--color-primary)" : "transparent",
                  color: catFilter === c ? "#fff" : "var(--color-text-secondary)",
                  fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)",
                  fontFamily: "var(--font-display)", cursor: "pointer",
                  transition: "all var(--transition-fast)",
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-16)" }}>
          <span className="spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state" style={{ padding: "var(--space-16)" }}>
            <div style={{ width: 52, height: 52, borderRadius: "var(--radius-lg)", background: "#25D36612", display: "flex", alignItems: "center", justifyContent: "center", color: "#25D366", marginBottom: "var(--space-4)" }}>
              <MessageCircle size={22} strokeWidth={1.5} />
            </div>
            <p className="empty-state-title">{search ? "No templates found" : "No templates yet"}</p>
            <p className="empty-state-desc">Create your first template to speed up WhatsApp communication.</p>
          </div>
        </div>
      ) : (
        <div className="tmpl-grid">
          {filtered.map((t) => (
            <div key={t.id} className="tmpl-card">
              {/* Card header */}
              <div className="tmpl-card-header">
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <p className="tmpl-card-title">{t.title}</p>
                  <span className="tmpl-card-cat">{t.category}</span>
                </div>
                <div style={{ display: "flex", gap: "var(--space-1)", flexShrink: 0 }}>
                  <button className="btn-icon" title="Edit" onClick={() => { setEditTarget(t); setFormOpen(true); }}>
                    <Pencil size={13} strokeWidth={2} />
                  </button>
                  <button className="btn-icon" title="Copy" onClick={() => handleCopy(t.message)}
                    style={{ background: copied === t.message ? "var(--color-success-bg)" : undefined, color: copied === t.message ? "var(--color-success)" : undefined }}>
                    {copied === t.message ? <CheckCircle2 size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={2} />}
                  </button>
                  <button className="btn-icon" title="Delete" onClick={() => setDeleteTarget(t)}
                    style={{ color: "var(--color-danger)" }}>
                    <Trash2 size={13} strokeWidth={2} />
                  </button>
                </div>
              </div>

              {/* Message preview */}
              <div className="tmpl-card-message">
                {t.message}
              </div>

              {/* WhatsApp preview */}
              <div className="tmpl-card-preview">
                <p className="tmpl-card-preview-label">Preview with sample data</p>
                <p className="tmpl-card-preview-text">{renderPreview(t.message)}</p>
              </div>

              {/* Footer */}
              <div className="tmpl-card-footer">
                <button
                  className="tmpl-wa-btn"
                  onClick={() => handleSendWA(t)}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Open in WhatsApp
                </button>
                <span className="tmpl-card-vars">
                  {(t.message.match(/\{\{(\w+)\}\}/g) || []).map((v) => (
                    <span key={v} className="tmpl-var-tag">{v}</span>
                  ))}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form modal */}
      {formOpen && (
        <TemplateForm
          initial={editTarget}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditTarget(null); }}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(14,12,40,0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: "var(--z-modal)", padding: "var(--space-4)" }}>
          <div style={{ background: "var(--color-surface)", borderRadius: "var(--radius-xl)", padding: "var(--space-8)", maxWidth: 380, width: "100%", boxShadow: "var(--shadow-xl)" }}>
            <div style={{ width: 48, height: 48, borderRadius: "var(--radius-lg)", background: "var(--color-danger-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-danger)", marginBottom: "var(--space-4)" }}>
              <Trash2 size={22} strokeWidth={1.8} />
            </div>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", fontWeight: "var(--font-bold)", marginBottom: "var(--space-2)" }}>Delete Template?</h3>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-6)" }}>
              "<strong>{deleteTarget.title}</strong>" will be permanently deleted.
            </p>
            <div style={{ display: "flex", gap: "var(--space-3)", justifyContent: "flex-end" }}>
              <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn" style={{ background: "var(--color-danger)", color: "#fff" }} onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Templates;

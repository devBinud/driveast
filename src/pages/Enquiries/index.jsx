import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, Search, Phone, MapPin, Calendar,
  MoreHorizontal, Pencil, Trash2, CheckCircle2,
  ChevronDown, CalendarCheck,
} from "lucide-react";
import useEnquiries from "../../hooks/useEnquiries";
import { deleteEnquiry, updateEnquiry } from "../../services/enquiryService";
import { addReminder } from "../../services/reminderService";
import { addBooking } from "../../services/bookingService";
import { ENQUIRY_STATUS, BOOKING_STATUS } from "../../utils/constants";
import { openWhatsApp } from "../../utils/whatsapp";
import "./enquiry.css";

const STATUS_BADGE = {
  [ENQUIRY_STATUS.NEW]:       "badge-primary",
  [ENQUIRY_STATUS.FOLLOW_UP]: "badge-warning",
  [ENQUIRY_STATUS.CONFIRMED]: "badge-success",
  [ENQUIRY_STATUS.CANCELLED]: "badge-danger",
  [ENQUIRY_STATUS.COMPLETED]: "badge-neutral",
};

/* ── Row action dropdown ── */
const ActionMenu = ({ enquiry, onEdit, onDelete, onStatusChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button
        className="btn-icon"
        onClick={() => setOpen((v) => !v)}
        title="Actions"
      >
        <MoreHorizontal size={15} strokeWidth={2} />
      </button>

      {open && (
        <div className="enq-action-menu">
          {/* Edit */}
          <button
            className="enq-action-item"
            onClick={() => { setOpen(false); onEdit(enquiry); }}
          >
            <Pencil size={13} strokeWidth={2} />
            Edit Enquiry
          </button>

          {/* Change Status */}
          <div className="enq-action-divider">Change Status</div>
          {Object.values(ENQUIRY_STATUS)
            .filter((s) => s !== enquiry.status)
            .map((s) => (
              <button
                key={s}
                className="enq-action-item"
                onClick={() => { setOpen(false); onStatusChange(enquiry.id, s); }}
              >
                <span
                  style={{
                    width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
                    background:
                      s === ENQUIRY_STATUS.CONFIRMED ? "var(--color-success)" :
                      s === ENQUIRY_STATUS.FOLLOW_UP ? "var(--color-warning)" :
                      s === ENQUIRY_STATUS.CANCELLED  ? "var(--color-danger)"  :
                      s === ENQUIRY_STATUS.COMPLETED  ? "var(--color-text-muted)" :
                      "var(--color-primary)",
                  }}
                />
                Mark as {s}
              </button>
            ))}

          {/* WhatsApp */}
          <div className="enq-action-divider" />
          <button
            className="enq-action-item enq-action-wa"
            onClick={() => {
              setOpen(false);
              openWhatsApp(
                enquiry.phone,
                `Hi ${enquiry.customerName}, regarding your trip from ${enquiry.pickup} to ${enquiry.destination} on ${enquiry.tripDate}.`
              );
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Send WhatsApp
          </button>

          {/* Delete */}
          <button
            className="enq-action-item enq-action-delete"
            onClick={() => { setOpen(false); onDelete(enquiry); }}
          >
            <Trash2 size={13} strokeWidth={2} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

/* ── Delete confirm ── */
const DeleteConfirm = ({ enquiry, onConfirm, onCancel }) => (
  <div style={{
    position: "fixed", inset: 0, background: "rgba(14,12,40,0.45)",
    backdropFilter: "blur(4px)", display: "flex", alignItems: "center",
    justifyContent: "center", zIndex: "var(--z-modal)", padding: "var(--space-4)",
  }}>
    <div style={{
      background: "var(--color-surface)", borderRadius: "var(--radius-xl)",
      padding: "var(--space-8)", maxWidth: "380px", width: "100%",
      boxShadow: "var(--shadow-xl)", animation: "slideUp 200ms ease",
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: "var(--radius-lg)",
        background: "var(--color-danger-bg)", display: "flex",
        alignItems: "center", justifyContent: "center",
        color: "var(--color-danger)", marginBottom: "var(--space-4)",
      }}>
        <Trash2 size={22} strokeWidth={1.8} />
      </div>
      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", fontWeight: "var(--font-bold)", marginBottom: "var(--space-2)" }}>
        Delete Enquiry?
      </h3>
      <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-6)" }}>
        This will permanently delete the enquiry for <strong>{enquiry.customerName}</strong>. This action cannot be undone.
      </p>
      <div style={{ display: "flex", gap: "var(--space-3)", justifyContent: "flex-end" }}>
        <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm}
          style={{ background: "var(--color-danger)", color: "#fff" }}>
          Delete
        </button>
      </div>
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════ */
const Enquiries = () => {
  const navigate = useNavigate();
  const { enquiries, loading } = useEnquiries();
  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = enquiries.filter((e) => {
    const matchSearch =
      e.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      e.phone?.includes(search) ||
      e.destination?.toLowerCase().includes(search.toLowerCase()) ||
      e.pickup?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleEdit = (enquiry) => {
    navigate(`/enquiries/edit/${enquiry.id}`);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteEnquiry(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleStatusChange = async (id, newStatus) => {
    await updateEnquiry(id, { status: newStatus });
    // AUTO: create reminder when status → Follow Up
    if (newStatus === ENQUIRY_STATUS.FOLLOW_UP) {
      const enq = enquiries.find((e) => e.id === id);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      await addReminder({
        title:        `Follow up: ${enq?.customerName}`,
        customerName: enq?.customerName || "",
        phone:        enq?.phone || "",
        dueDate:      tomorrow.toISOString().split("T")[0],
        dueTime:      "10:00",
        notes:        `Enquiry: ${enq?.pickup} → ${enq?.destination}`,
        enquiryId:    id,
        done:         false,
      });
    }
    // AUTO: create booking when status → Confirmed
    if (newStatus === ENQUIRY_STATUS.CONFIRMED) {
      const enq = enquiries.find((e) => e.id === id);
      if (enq) {
        await addBooking({
          customerName:  enq.customerName,
          customerPhone: enq.phone,
          pickup:        enq.pickup,
          destination:   enq.destination,
          tripDate:      enq.tripDate,
          tripTime:      enq.tripTime,
          tripType:      enq.tripType,
          vehicleType:   enq.vehicleType,
          passengers:    enq.passengers,
          fare:          enq.estimatedFare,
          notes:         enq.notes,
          enquiryId:     id,
          status:        BOOKING_STATUS.PENDING,
        });
      }
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Enquiries</h2>
          <p className="page-subtitle">Manage and track all customer enquiries.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/enquiries/new")}>
          <Plus size={15} strokeWidth={2.5} />
          Add Enquiry
        </button>
      </div>

      {/* Toolbar */}
      <div className="card" style={{ padding: "var(--space-4) var(--space-5)", marginBottom: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Search size={14} strokeWidth={2} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)", pointerEvents: "none" }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search by name, phone, destination..."
              style={{ paddingLeft: "36px" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            {["All", ...Object.values(ENQUIRY_STATUS)].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                style={{
                  padding: "5px 14px", borderRadius: "var(--radius-full)",
                  border: "1.5px solid",
                  borderColor: statusFilter === s ? "var(--color-primary)" : "var(--color-border)",
                  background: statusFilter === s ? "var(--color-primary)" : "transparent",
                  color: statusFilter === s ? "#fff" : "var(--color-text-secondary)",
                  fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)",
                  fontFamily: "var(--font-display)", cursor: "pointer",
                  transition: "all var(--transition-fast)", whiteSpace: "nowrap",
                }}
              >
                {s}
                {s !== "All" && (
                  <span style={{ marginLeft: "5px", opacity: 0.7 }}>
                    ({enquiries.filter(e => e.status === s).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "visible" }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-16)" }}>
            <span className="spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state" style={{ padding: "var(--space-16)" }}>
            <div style={{ width: "52px", height: "52px", borderRadius: "var(--radius-lg)", background: "#6C63FF12", display: "flex", alignItems: "center", justifyContent: "center", color: "#6C63FF", marginBottom: "var(--space-4)" }}>
              <Search size={22} strokeWidth={1.5} />
            </div>
            <p className="empty-state-title">{search || statusFilter !== "All" ? "No results found" : "No enquiries yet"}</p>
            <p className="empty-state-desc">
              {search || statusFilter !== "All" ? "Try adjusting your search or filter." : "Click 'Add Enquiry' to get started."}
            </p>
          </div>
        ) : (
          <>
          {/* ── Desktop table ── */}
          <div className="table-wrapper mobile-hide-table" style={{ border: "none", borderRadius: "var(--radius-xl)", overflow: "visible" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Trip Details</th>
                  <th>Date</th>
                  <th>Vehicle</th>
                  <th>Fare</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                        <div style={{ width: "34px", height: "34px", borderRadius: "var(--radius-full)", background: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "var(--font-bold)", fontSize: "var(--text-sm)", fontFamily: "var(--font-display)", flexShrink: 0 }}>
                          {e.customerName?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p style={{ fontWeight: "var(--font-semibold)", fontSize: "var(--text-sm)", color: "var(--color-text-primary)" }}>{e.customerName}</p>
                          <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: "3px" }}>
                            <Phone size={10} strokeWidth={2} />{e.phone || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-primary)", display: "flex", alignItems: "center", gap: "4px" }}>
                          <MapPin size={11} strokeWidth={2} style={{ color: "var(--color-success)", flexShrink: 0 }} />{e.pickup}
                        </p>
                        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", display: "flex", alignItems: "center", gap: "4px" }}>
                          <MapPin size={11} strokeWidth={2} style={{ color: "var(--color-danger)", flexShrink: 0 }} />{e.destination}
                        </p>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
                        <Calendar size={12} strokeWidth={2} />
                        {e.tripDate ? new Date(e.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                      </div>
                      {e.tripTime && <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: "2px" }}>{e.tripTime}</p>}
                    </td>
                    <td>
                      <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>{e.vehicleType || "—"}</p>
                      <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{e.tripType} · {e.passengers} pax</p>
                    </td>
                    <td>
                      <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>
                        {e.estimatedFare ? `₹${Number(e.estimatedFare).toLocaleString("en-IN")}` : "—"}
                      </p>
                    </td>
                    <td><span className={`badge ${STATUS_BADGE[e.status] ?? "badge-neutral"}`}>{e.status}</span></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                        <button className="btn-icon" title="Edit" onClick={() => handleEdit(e)}>
                          <Pencil size={14} strokeWidth={1.8} />
                        </button>
                        {e.status === ENQUIRY_STATUS.CONFIRMED && (
                          <button className="btn btn-secondary btn-sm" title="Create Booking" onClick={() => navigate(`/bookings/new?from=${e.id}`)} style={{ gap: 4, fontSize: "var(--text-xs)" }}>
                            <CalendarCheck size={12} strokeWidth={2} /> Book
                          </button>
                        )}
                        <ActionMenu enquiry={e} onEdit={handleEdit} onDelete={setDeleteTarget} onStatusChange={handleStatusChange} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Mobile card list ── */}
          <div className="mobile-card-list">
            {filtered.map((e) => (
              <div key={e.id} className="mobile-record-card">
                <div className="mobile-record-top">
                  <div className="mobile-record-customer">
                    <div className="mobile-record-avatar">{e.customerName?.[0]?.toUpperCase()}</div>
                    <div style={{ overflow: "hidden" }}>
                      <p className="mobile-record-name">{e.customerName}</p>
                      <p className="mobile-record-phone"><Phone size={10} strokeWidth={2} />{e.phone || "—"}</p>
                    </div>
                  </div>
                  <span className={`badge ${STATUS_BADGE[e.status] ?? "badge-neutral"}`}>{e.status}</span>
                </div>
                <div className="mobile-record-rows">
                  <div className="mobile-record-row">
                    <span className="mobile-record-label">From</span>
                    <span className="mobile-record-val" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <MapPin size={10} strokeWidth={2} style={{ color: "var(--color-success)", flexShrink: 0 }} />{e.pickup || "—"}
                    </span>
                  </div>
                  <div className="mobile-record-row">
                    <span className="mobile-record-label">To</span>
                    <span className="mobile-record-val" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <MapPin size={10} strokeWidth={2} style={{ color: "var(--color-danger)", flexShrink: 0 }} />{e.destination || "—"}
                    </span>
                  </div>
                  <div className="mobile-record-row">
                    <span className="mobile-record-label">Date</span>
                    <span className="mobile-record-val">{e.tripDate ? new Date(e.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}{e.tripTime ? ` · ${e.tripTime}` : ""}</span>
                  </div>
                  <div className="mobile-record-row">
                    <span className="mobile-record-label">Vehicle</span>
                    <span className="mobile-record-val">{e.vehicleType || "—"} · {e.passengers} pax</span>
                  </div>
                  {e.estimatedFare && (
                    <div className="mobile-record-row">
                      <span className="mobile-record-label">Fare</span>
                      <span className="mobile-record-val" style={{ fontWeight: "var(--font-bold)", color: "var(--color-text-primary)" }}>₹{Number(e.estimatedFare).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                </div>
                <div className="mobile-record-footer">
                  <div className="mobile-record-actions">
                    <button className="btn-icon" title="Edit" onClick={() => handleEdit(e)}><Pencil size={14} strokeWidth={1.8} /></button>
                    {e.status === ENQUIRY_STATUS.CONFIRMED && (
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/bookings/new?from=${e.id}`)} style={{ gap: 4 }}>
                        <CalendarCheck size={12} strokeWidth={2} /> Book
                      </button>
                    )}
                    <ActionMenu enquiry={e} onEdit={handleEdit} onDelete={setDeleteTarget} onStatusChange={handleStatusChange} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          </>
        )}
      </div>

      {/* Delete confirm modal */}
      {deleteTarget && (
        <DeleteConfirm
          enquiry={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default Enquiries;

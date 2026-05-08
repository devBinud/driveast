import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, Search, CalendarCheck, MapPin, Car,
  Phone, Pencil, Trash2, MoreHorizontal, User,
  CheckCircle2, Clock, XCircle, Share2, Mail,
} from "lucide-react";
import useBookings from "../../hooks/useBookings";
import useDrivers  from "../../hooks/useDrivers";
import { deleteBooking, updateBooking } from "../../services/bookingService";
import { updateDriver } from "../../services/driverService";
import { sendTripEmail, isEmailConfigured } from "../../services/emailService";
import { BOOKING_STATUS, DRIVER_STATUS } from "../../utils/constants";
import { openWhatsApp } from "../../utils/whatsapp";
import EmailConfirmModal from "../../components/ui/EmailConfirmModal";
import Toast from "../../components/ui/Toast";
import "./booking.css";

const STATUS_BADGE = {
  [BOOKING_STATUS.PENDING]:     "badge-neutral",
  [BOOKING_STATUS.ASSIGNED]:    "badge-info",
  [BOOKING_STATUS.IN_PROGRESS]: "badge-warning",
  [BOOKING_STATUS.COMPLETED]:   "badge-success",
  [BOOKING_STATUS.CANCELLED]:   "badge-danger",
};

/* ── Assign Driver Modal ── */
const AssignDriverModal = ({ booking, drivers, onAssign, onClose }) => {
  const available = drivers.filter((d) => d.status === DRIVER_STATUS.AVAILABLE);
  const [selected, setSelected] = useState(booking.driverId || "");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(14,12,40,0.5)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: "var(--z-modal)", padding: "var(--space-4)" }}>
      <div style={{ background: "var(--color-surface)", borderRadius: "var(--radius-2xl)", padding: "var(--space-8)", maxWidth: 460, width: "100%", boxShadow: "var(--shadow-xl)", animation: "slideUp 220ms ease" }}>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-xl)", fontWeight: "var(--font-bold)", marginBottom: "var(--space-2)" }}>Assign Driver</h2>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-muted)", marginBottom: "var(--space-6)" }}>
          Trip: <strong>{booking.pickup} → {booking.destination}</strong>
        </p>

        {available.length === 0 ? (
          <div style={{ textAlign: "center", padding: "var(--space-8)", color: "var(--color-text-muted)" }}>
            <Car size={32} strokeWidth={1.5} style={{ margin: "0 auto var(--space-3)" }} />
            <p>No drivers available right now.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-6)" }}>
            {available.map((d) => (
              <button
                key={d.id}
                onClick={() => setSelected(d.id)}
                style={{
                  display: "flex", alignItems: "center", gap: "var(--space-3)",
                  padding: "var(--space-3) var(--space-4)", borderRadius: "var(--radius-lg)",
                  border: "1.5px solid", cursor: "pointer", textAlign: "left",
                  borderColor: selected === d.id ? "var(--color-primary)" : "var(--color-border)",
                  background: selected === d.id ? "var(--color-primary-light)" : "var(--color-surface)",
                  transition: "all var(--transition-fast)",
                }}
              >
                <div style={{ width: 38, height: 38, borderRadius: "var(--radius-full)", background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "var(--font-bold)", fontFamily: "var(--font-display)", flexShrink: 0 }}>
                  {d.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: "var(--font-display)", fontWeight: "var(--font-semibold)", fontSize: "var(--text-sm)", color: "var(--color-text-primary)" }}>{d.name}</p>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{d.vehicleType} {d.vehicleNumber ? `· ${d.vehicleNumber}` : ""}</p>
                </div>
                <span className="badge badge-success">Available</span>
              </button>
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: "var(--space-3)", justifyContent: "flex-end" }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!selected} onClick={() => onAssign(selected, drivers.find((d) => d.id === selected))}>
            <CheckCircle2 size={15} strokeWidth={2} /> Assign Driver
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Row action menu ── */
const ActionMenu = ({ booking, onEdit, onDelete, onStatusChange, onAssign }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button className="btn-icon" onClick={() => setOpen((v) => !v)} title="Actions">
        <MoreHorizontal size={15} strokeWidth={2} />
      </button>
      {open && (
        <div className="bkg-action-menu">
          <button className="bkg-action-item" onClick={() => { setOpen(false); onEdit(booking); }}>
            <Pencil size={13} strokeWidth={2} /> Edit
          </button>
          <button className="bkg-action-item" onClick={() => { setOpen(false); onAssign(booking); }}>
            <User size={13} strokeWidth={2} /> Assign Driver
          </button>
          <div className="bkg-action-divider">Change Status</div>
          {Object.values(BOOKING_STATUS).filter((s) => s !== booking.status).map((s) => (
            <button key={s} className="bkg-action-item" onClick={() => { setOpen(false); onStatusChange(booking, s); }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: s === BOOKING_STATUS.COMPLETED ? "var(--color-success)" : s === BOOKING_STATUS.IN_PROGRESS ? "var(--color-warning)" : s === BOOKING_STATUS.CANCELLED ? "var(--color-danger)" : "var(--color-primary)" }} />
              Mark as {s}
            </button>
          ))}
          <div className="bkg-action-divider" />
          <button className="bkg-action-item bkg-action-wa" onClick={() => { setOpen(false); openWhatsApp(booking.customerPhone, `Hi ${booking.customerName}, your trip from ${booking.pickup} to ${booking.destination} on ${booking.tripDate} is confirmed.`); }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp
          </button>
          <button className="bkg-action-item bkg-action-delete" onClick={() => { setOpen(false); onDelete(booking); }}>
            <Trash2 size={13} strokeWidth={2} /> Delete
          </button>
        </div>
      )}
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════ */
const Bookings = () => {
  const navigate = useNavigate();
  const { bookings, loading: bLoading } = useBookings();
  const { drivers }                     = useDrivers();
  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [assignTarget, setAssignTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [emailTarget, setEmailTarget]   = useState(null);
  const [toast, setToast]               = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const filtered = bookings.filter((b) => {
    const matchSearch =
      b.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      b.customerPhone?.includes(search) ||
      b.destination?.toLowerCase().includes(search.toLowerCase()) ||
      b.pickup?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  /* ── Auto-chain: status change with driver sync ── */
  const handleStatusChange = async (booking, newStatus) => {
    await updateBooking(booking.id, { status: newStatus });
    // Free driver when booking completed or cancelled
    if ((newStatus === BOOKING_STATUS.COMPLETED || newStatus === BOOKING_STATUS.CANCELLED) && booking.driverId) {
      await updateDriver(booking.driverId, { status: DRIVER_STATUS.AVAILABLE, currentBookingId: null });
    }
    // Mark driver on trip when in progress
    if (newStatus === BOOKING_STATUS.IN_PROGRESS && booking.driverId) {
      await updateDriver(booking.driverId, { status: DRIVER_STATUS.ON_TRIP });
    }
  };

  /* ── Assign driver ── */
  const handleAssign = async (driverId, driver) => {
    await updateBooking(assignTarget.id, {
      driverId,
      driverName:    driver.name,
      driverPhone:   driver.phone,
      vehicleNumber: driver.vehicleNumber,
      vehicleType:   driver.vehicleType,
      status:        BOOKING_STATUS.ASSIGNED,
    });
    await updateDriver(driverId, { status: DRIVER_STATUS.ON_TRIP, currentBookingId: assignTarget.id });
    setAssignTarget(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    // Free driver if assigned
    if (deleteTarget.driverId) {
      await updateDriver(deleteTarget.driverId, { status: DRIVER_STATUS.AVAILABLE, currentBookingId: null });
    }
    await deleteBooking(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Bookings</h2>
          <p className="page-subtitle">Manage all confirmed trip bookings and driver assignments.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/bookings/new")}>
          <Plus size={15} strokeWidth={2.5} /> New Booking
        </button>
      </div>

      {/* Toolbar */}
      <div className="card" style={{ padding: "var(--space-4) var(--space-5)", marginBottom: "var(--space-5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Search size={14} strokeWidth={2} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)", pointerEvents: "none" }} />
            <input type="text" className="form-input" placeholder="Search bookings..." style={{ paddingLeft: "36px" }} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            {["All", ...Object.values(BOOKING_STATUS)].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)} style={{ padding: "5px 14px", borderRadius: "var(--radius-full)", border: "1.5px solid", borderColor: statusFilter === s ? "var(--color-primary)" : "var(--color-border)", background: statusFilter === s ? "var(--color-primary)" : "transparent", color: statusFilter === s ? "#fff" : "var(--color-text-secondary)", fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)", fontFamily: "var(--font-display)", cursor: "pointer", transition: "all var(--transition-fast)", whiteSpace: "nowrap" }}>
                {s}{s !== "All" && <span style={{ marginLeft: "5px", opacity: 0.7 }}>({bookings.filter((b) => b.status === s).length})</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "visible" }}>
        {bLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-16)" }}><span className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state" style={{ padding: "var(--space-16)" }}>
            <div style={{ width: 52, height: 52, borderRadius: "var(--radius-lg)", background: "#00C89612", display: "flex", alignItems: "center", justifyContent: "center", color: "#00C896", marginBottom: "var(--space-4)" }}>
              <CalendarCheck size={22} strokeWidth={1.5} />
            </div>
            <p className="empty-state-title">{search || statusFilter !== "All" ? "No results found" : "No bookings yet"}</p>
            <p className="empty-state-desc">{search || statusFilter !== "All" ? "Try adjusting your search." : "Create a booking from a confirmed enquiry."}</p>
          </div>
        ) : (
          <>
          {/* ── Desktop table ── */}
          <div className="table-wrapper mobile-hide-table" style={{ border: "none", borderRadius: "var(--radius-xl)", overflow: "visible" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th><th>Trip</th><th>Date</th><th>Driver</th><th>Fare</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                        <div style={{ width: 34, height: 34, borderRadius: "var(--radius-full)", background: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "var(--font-bold)", fontSize: "var(--text-sm)", fontFamily: "var(--font-display)", flexShrink: 0 }}>
                          {b.customerName?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p style={{ fontWeight: "var(--font-semibold)", fontSize: "var(--text-sm)" }}>{b.customerName}</p>
                          <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: 3 }}><Phone size={10} strokeWidth={2} />{b.customerPhone || "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p style={{ fontSize: "var(--text-sm)", display: "flex", alignItems: "center", gap: 4 }}><MapPin size={11} strokeWidth={2} style={{ color: "var(--color-success)", flexShrink: 0 }} />{b.pickup}</p>
                      <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", display: "flex", alignItems: "center", gap: 4 }}><MapPin size={11} strokeWidth={2} style={{ color: "var(--color-danger)", flexShrink: 0 }} />{b.destination}</p>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
                        <Clock size={12} strokeWidth={2} />
                        {b.tripDate ? new Date(b.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                      </div>
                      {b.tripTime && <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", marginTop: 2 }}>{b.tripTime}</p>}
                    </td>
                    <td>
                      {b.driverName ? (
                        <div>
                          <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", display: "flex", alignItems: "center", gap: 4 }}><User size={11} strokeWidth={2} />{b.driverName}</p>
                          {b.vehicleNumber && <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}>{b.vehicleNumber}</p>}
                        </div>
                      ) : (
                        <button className="btn btn-secondary btn-sm" onClick={() => setAssignTarget(b)} style={{ gap: 4 }}>
                          <User size={12} strokeWidth={2} /> Assign
                        </button>
                      )}
                    </td>
                    <td><p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)" }}>{b.fare ? `₹${Number(b.fare).toLocaleString("en-IN")}` : "—"}</p></td>
                    <td><span className={`badge ${STATUS_BADGE[b.status] ?? "badge-neutral"}`}>{b.status}</span></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                        <button className="btn-icon" title="Edit" onClick={() => navigate(`/bookings/edit/${b.id}`)}><Pencil size={14} strokeWidth={1.8} /></button>
                        <button className="btn-icon" title="Share trip on WhatsApp" onClick={() => { const url = `${import.meta.env.VITE_APP_URL || window.location.origin}/trip/${b.id}`; const msg = `Hi ${b.customerName}! 🚗 Your trip is confirmed.\n\n📍 ${b.pickup} → ${b.destination}\n📅 ${b.tripDate ? new Date(b.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}${b.tripTime ? ` at ${b.tripTime}` : ""}\n🚙 ${b.vehicleType || "Vehicle"}${b.vehicleNumber ? ` · ${b.vehicleNumber}` : ""}${b.driverName ? `\n👤 Driver: ${b.driverName}${b.driverPhone ? ` · ${b.driverPhone}` : ""}` : ""}${b.fare ? `\n💰 Fare: ₹${Number(b.fare).toLocaleString("en-IN")}` : ""}\n\n🔗 View details: ${url}\n\n— Driveast Team`; window.open(`https://wa.me/${b.customerPhone}?text=${encodeURIComponent(msg)}`, "_blank"); }} style={{ background: "#dcfce7", color: "#16a34a" }}><Share2 size={14} strokeWidth={2} /></button>
                        <button className="btn-icon" title="Send trip email" onClick={async () => { if (!isEmailConfigured()) { showToast("EmailJS not configured.", "error"); return; } setEmailTarget(b); }} style={{ background: "#dbeafe", color: "#2563eb" }}><Mail size={14} strokeWidth={2} /></button>
                        <ActionMenu booking={b} onEdit={(bk) => navigate(`/bookings/edit/${bk.id}`)} onDelete={setDeleteTarget} onStatusChange={handleStatusChange} onAssign={setAssignTarget} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Mobile card list ── */}
          <div className="mobile-card-list">
            {filtered.map((b) => (
              <div key={b.id} className="mobile-record-card">
                <div className="mobile-record-top">
                  <div className="mobile-record-customer">
                    <div className="mobile-record-avatar">{b.customerName?.[0]?.toUpperCase()}</div>
                    <div style={{ overflow: "hidden" }}>
                      <p className="mobile-record-name">{b.customerName}</p>
                      <p className="mobile-record-phone"><Phone size={10} strokeWidth={2} />{b.customerPhone || "—"}</p>
                    </div>
                  </div>
                  <span className={`badge ${STATUS_BADGE[b.status] ?? "badge-neutral"}`}>{b.status}</span>
                </div>
                <div className="mobile-record-rows">
                  <div className="mobile-record-row">
                    <span className="mobile-record-label">From</span>
                    <span className="mobile-record-val" style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={10} strokeWidth={2} style={{ color: "var(--color-success)", flexShrink: 0 }} />{b.pickup || "—"}</span>
                  </div>
                  <div className="mobile-record-row">
                    <span className="mobile-record-label">To</span>
                    <span className="mobile-record-val" style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={10} strokeWidth={2} style={{ color: "var(--color-danger)", flexShrink: 0 }} />{b.destination || "—"}</span>
                  </div>
                  <div className="mobile-record-row">
                    <span className="mobile-record-label">Date</span>
                    <span className="mobile-record-val">{b.tripDate ? new Date(b.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}{b.tripTime ? ` · ${b.tripTime}` : ""}</span>
                  </div>
                  <div className="mobile-record-row">
                    <span className="mobile-record-label">Driver</span>
                    <span className="mobile-record-val">{b.driverName || <button className="btn btn-secondary btn-sm" onClick={() => setAssignTarget(b)} style={{ gap: 4, height: 26 }}><User size={11} strokeWidth={2} />Assign</button>}</span>
                  </div>
                  {b.fare && (
                    <div className="mobile-record-row">
                      <span className="mobile-record-label">Fare</span>
                      <span className="mobile-record-val" style={{ fontWeight: "var(--font-bold)" }}>₹{Number(b.fare).toLocaleString("en-IN")}</span>
                    </div>
                  )}
                </div>
                <div className="mobile-record-footer">
                  <div className="mobile-record-actions">
                    <button className="btn-icon" title="Edit" onClick={() => navigate(`/bookings/edit/${b.id}`)}><Pencil size={14} strokeWidth={1.8} /></button>
                    <button className="btn-icon" style={{ background: "#dcfce7", color: "#16a34a" }} title="Share on WhatsApp" onClick={() => { const url = `${import.meta.env.VITE_APP_URL || window.location.origin}/trip/${b.id}`; const msg = `Hi ${b.customerName}! Your trip from ${b.pickup} to ${b.destination} is confirmed.\n\n🔗 ${url}`; window.open(`https://wa.me/${b.customerPhone}?text=${encodeURIComponent(msg)}`, "_blank"); }}><Share2 size={14} strokeWidth={2} /></button>
                    <button className="btn-icon" style={{ background: "#dbeafe", color: "#2563eb" }} title="Send email" onClick={() => { if (!isEmailConfigured()) { showToast("EmailJS not configured.", "error"); return; } setEmailTarget(b); }}><Mail size={14} strokeWidth={2} /></button>
                    <ActionMenu booking={b} onEdit={(bk) => navigate(`/bookings/edit/${bk.id}`)} onDelete={setDeleteTarget} onStatusChange={handleStatusChange} onAssign={setAssignTarget} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          </>
        )}
      </div>

      {/* Assign Driver Modal */}
      {assignTarget && (
        <AssignDriverModal booking={assignTarget} drivers={drivers} onAssign={handleAssign} onClose={() => setAssignTarget(null)} />
      )}

      {/* Email Confirm Modal */}
      {emailTarget && (
        <EmailConfirmModal
          booking={emailTarget}
          onClose={() => setEmailTarget(null)}
          onConfirm={async (bookingWithEmail) => {
            try {
              await sendTripEmail(bookingWithEmail);
              // Save email to booking if it was newly entered
              if (bookingWithEmail.customerEmail !== emailTarget.customerEmail) {
                await updateBooking(emailTarget.id, { customerEmail: bookingWithEmail.customerEmail });
              }
              setEmailTarget(null);
              showToast(`✅ Email sent to ${bookingWithEmail.customerEmail}`, "success");
            } catch (err) {
              setEmailTarget(null);
              showToast(`Failed to send email: ${err.message}`, "error");
            }
          }}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(14,12,40,0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: "var(--z-modal)", padding: "var(--space-4)" }}>
          <div style={{ background: "var(--color-surface)", borderRadius: "var(--radius-xl)", padding: "var(--space-8)", maxWidth: 380, width: "100%", boxShadow: "var(--shadow-xl)" }}>
            <div style={{ width: 48, height: 48, borderRadius: "var(--radius-lg)", background: "var(--color-danger-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-danger)", marginBottom: "var(--space-4)" }}><Trash2 size={22} strokeWidth={1.8} /></div>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", fontWeight: "var(--font-bold)", marginBottom: "var(--space-2)" }}>Delete Booking?</h3>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-6)" }}>This will permanently delete the booking for <strong>{deleteTarget.customerName}</strong>. The assigned driver will be freed.</p>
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

export default Bookings;

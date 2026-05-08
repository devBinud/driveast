import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, Search, Car, Phone, Pencil, Trash2,
  MoreHorizontal, CheckCircle2,
} from "lucide-react";
import useDrivers from "../../hooks/useDrivers";
import { deleteDriver, updateDriver } from "../../services/driverService";
import { DRIVER_STATUS } from "../../utils/constants";
import "./driver.css";

const STATUS_BADGE = {
  [DRIVER_STATUS.AVAILABLE]: "badge-success",
  [DRIVER_STATUS.ON_TRIP]:   "badge-warning",
  [DRIVER_STATUS.INACTIVE]:  "badge-neutral",
};

const STATUS_SELECT_CLASS = {
  [DRIVER_STATUS.AVAILABLE]: "drv-status-available",
  [DRIVER_STATUS.ON_TRIP]:   "drv-status-on-trip",
  [DRIVER_STATUS.INACTIVE]:  "drv-status-inactive",
};

/* ── Card action menu ── */
const CardMenu = ({ driver, onEdit, onDelete }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button
        className="btn-icon"
        onClick={() => setOpen((v) => !v)}
        title="Actions"
        style={{ width: 30, height: 30 }}
      >
        <MoreHorizontal size={14} strokeWidth={2} />
      </button>
      {open && (
        <div className="drv-action-menu">
          <button
            className="drv-action-item"
            onClick={() => { setOpen(false); onEdit(driver); }}
          >
            <Pencil size={13} strokeWidth={2} />
            Edit Driver
          </button>
          <button
            className="drv-action-item drv-action-delete"
            onClick={() => { setOpen(false); onDelete(driver); }}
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
const DeleteConfirm = ({ driver, onConfirm, onCancel }) => (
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
        Delete Driver?
      </h3>
      <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-6)" }}>
        This will permanently delete <strong>{driver.name}</strong>. This action cannot be undone.
      </p>
      <div style={{ display: "flex", gap: "var(--space-3)", justifyContent: "flex-end" }}>
        <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button
          className="btn"
          style={{ background: "var(--color-danger)", color: "#fff" }}
          onClick={onConfirm}
        >
          Delete
        </button>
      </div>
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════ */
const Drivers = () => {
  const navigate = useNavigate();
  const { drivers, loading } = useDrivers();
  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = drivers.filter((d) => {
    const matchSearch =
      d.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.phone?.includes(search) ||
      d.vehicleNumber?.toLowerCase().includes(search.toLowerCase()) ||
      d.vehicleType?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleEdit = (driver) => navigate(`/drivers/edit/${driver.id}`);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteDriver(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleStatusChange = async (id, newStatus) => {
    await updateDriver(id, { status: newStatus });
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Drivers</h2>
          <p className="page-subtitle">Manage your driver fleet and availability.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/drivers/new")}>
          <Plus size={15} strokeWidth={2.5} />
          Add Driver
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
              placeholder="Search by name, phone, vehicle..."
              style={{ paddingLeft: "36px" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            {["All", ...Object.values(DRIVER_STATUS)].map((s) => (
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
                    ({drivers.filter((d) => d.status === s).length})
                  </span>
                )}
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
            <div style={{ width: 52, height: 52, borderRadius: "var(--radius-lg)", background: "#3B82F612", display: "flex", alignItems: "center", justifyContent: "center", color: "#3B82F6", marginBottom: "var(--space-4)" }}>
              <Car size={22} strokeWidth={1.5} />
            </div>
            <p className="empty-state-title">{search || statusFilter !== "All" ? "No drivers found" : "No drivers added"}</p>
            <p className="empty-state-desc">
              {search || statusFilter !== "All" ? "Try adjusting your search or filter." : "Click 'Add Driver' to get started."}
            </p>
          </div>
        </div>
      ) : (
        <div className="drv-grid">
          {filtered.map((driver) => (
            <div key={driver.id} className="drv-card">
              {/* Top */}
              <div className="drv-card-top">
                <div className="drv-avatar">
                  {driver.name?.[0]?.toUpperCase() ?? "D"}
                </div>
                <div className="drv-card-info">
                  <p className="drv-card-name">{driver.name}</p>
                  <p className="drv-card-phone">
                    <Phone size={10} strokeWidth={2} />
                    {driver.phone || "—"}
                  </p>
                </div>
                <CardMenu driver={driver} onEdit={handleEdit} onDelete={setDeleteTarget} />
              </div>

              {/* Body */}
              <div className="drv-card-body">
                {driver.vehicleType && (
                  <div className="drv-card-row">
                    <Car size={12} strokeWidth={2} className="drv-card-row-icon" />
                    <span>{driver.vehicleType}</span>
                    {driver.vehicleNumber && (
                      <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
                        {driver.vehicleNumber}
                      </span>
                    )}
                  </div>
                )}
                {driver.licenseNumber && (
                  <div className="drv-card-row">
                    <CheckCircle2 size={12} strokeWidth={2} className="drv-card-row-icon" />
                    <span>License: {driver.licenseNumber}</span>
                  </div>
                )}
                {driver.alternatePhone && (
                  <div className="drv-card-row">
                    <Phone size={12} strokeWidth={2} className="drv-card-row-icon" />
                    <span>Alt: {driver.alternatePhone}</span>
                  </div>
                )}
                {driver.notes && (
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", fontStyle: "italic", marginTop: "var(--space-1)" }}>
                    {driver.notes}
                  </p>
                )}
              </div>

              {/* Footer */}
              <div className="drv-card-footer">
                <select
                  className={`drv-status-select ${STATUS_SELECT_CLASS[driver.status] ?? ""}`}
                  value={driver.status || DRIVER_STATUS.AVAILABLE}
                  onChange={(e) => handleStatusChange(driver.id, e.target.value)}
                >
                  {Object.values(DRIVER_STATUS).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleEdit(driver)}
                >
                  <Pencil size={12} strokeWidth={2} />
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <DeleteConfirm
          driver={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default Drivers;

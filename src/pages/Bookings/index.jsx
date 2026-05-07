import { Plus, Search, Filter, CalendarCheck } from "lucide-react";

const Bookings = () => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Bookings</h2>
          <p className="page-subtitle">View and manage all trip bookings.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={15} strokeWidth={2.5} />
          New Booking
        </button>
      </div>

      <div
        className="card"
        style={{
          padding: "var(--space-4) var(--space-5)",
          marginBottom: "var(--space-5)",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-3)",
        }}
      >
        <div style={{ position: "relative", flex: 1, maxWidth: "320px" }}>
          <Search
            size={14}
            strokeWidth={2}
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--color-text-muted)",
              pointerEvents: "none",
            }}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Search bookings..."
            style={{ paddingLeft: "36px" }}
          />
        </div>
        <button className="btn btn-secondary btn-sm" style={{ gap: "6px" }}>
          <Filter size={13} strokeWidth={2} />
          Filter
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="empty-state" style={{ padding: "var(--space-16)" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "var(--radius-lg)",
              background: "#00C89612",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#00C896",
              marginBottom: "var(--space-4)",
            }}
          >
            <CalendarCheck size={22} strokeWidth={1.5} />
          </div>
          <p className="empty-state-title">No bookings yet</p>
          <p className="empty-state-desc">
            Create your first booking to get started.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Bookings;

import { Plus, Search, Car } from "lucide-react";

const Drivers = () => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Drivers</h2>
          <p className="page-subtitle">Manage your driver fleet and availability.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={15} strokeWidth={2.5} />
          Add Driver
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
            placeholder="Search drivers..."
            style={{ paddingLeft: "36px" }}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="empty-state" style={{ padding: "var(--space-16)" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "var(--radius-lg)",
              background: "#3B82F612",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#3B82F6",
              marginBottom: "var(--space-4)",
            }}
          >
            <Car size={22} strokeWidth={1.5} />
          </div>
          <p className="empty-state-title">No drivers added</p>
          <p className="empty-state-desc">
            Add your first driver to start assigning trips.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Drivers;

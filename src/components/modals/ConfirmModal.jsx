import { AlertTriangle, X } from "lucide-react";

const ConfirmModal = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal" style={{ maxWidth: "420px" }}>
        <button className="modal-close" onClick={onCancel} aria-label="Close">
          <X size={15} strokeWidth={2} />
        </button>

        <div
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "var(--radius-lg)",
            background: "var(--color-warning-bg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--color-warning-dark)",
            marginBottom: "var(--space-4)",
          }}
        >
          <AlertTriangle size={22} strokeWidth={1.8} />
        </div>

        <h2 className="modal-title" style={{ marginBottom: "var(--space-2)" }}>
          Are you sure?
        </h2>
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
          {message}
        </p>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;

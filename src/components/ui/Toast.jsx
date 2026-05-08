import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, X } from "lucide-react";
import "./toast.css";

const Toast = ({ message, type = "success", onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-icon">
        {type === "success"
          ? <CheckCircle2 size={18} strokeWidth={2} />
          : <XCircle size={18} strokeWidth={2} />}
      </div>
      <p className="toast-msg">{message}</p>
      <button className="toast-close" onClick={onClose} aria-label="Close">
        <X size={14} strokeWidth={2} />
      </button>
    </div>
  );
};

export default Toast;

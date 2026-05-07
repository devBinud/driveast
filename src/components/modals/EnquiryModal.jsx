import { X } from "lucide-react";
import EnquiryForm from "../forms/EnquiryForm";

const EnquiryModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal">
        <button className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={15} strokeWidth={2} />
        </button>
        <h2 className="modal-title">New Enquiry</h2>
        <EnquiryForm onSubmit={onClose} />
      </div>
    </div>
  );
};

export default EnquiryModal;

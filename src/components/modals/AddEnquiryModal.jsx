import { useState } from "react";
import { X, User, Phone, MapPin, Calendar, FileText, ChevronDown } from "lucide-react";
import { addEnquiry } from "../../services/enquiryService";
import { ENQUIRY_STATUS } from "../../utils/constants";
import "./modal.css";

const INITIAL = {
  customerName: "",
  phone: "",
  alternatePhone: "",
  pickup: "",
  destination: "",
  tripDate: "",
  tripTime: "",
  passengers: "1",
  tripType: "One Way",
  vehicleType: "",
  estimatedFare: "",
  status: ENQUIRY_STATUS.NEW,
  notes: "",
  source: "Direct Call",
};

const TRIP_TYPES   = ["One Way", "Round Trip", "Multi-Day", "Local"];
const VEHICLE_TYPES = ["Sedan", "SUV", "Innova", "Tempo Traveller", "Bus", "Any"];
const SOURCES      = ["Direct Call", "WhatsApp", "Website", "Referral", "Walk-in", "Other"];

const Field = ({ label, required, children }) => (
  <div className="aemodal-field">
    <label className="aemodal-label">
      {label} {required && <span className="aemodal-required">*</span>}
    </label>
    {children}
  </div>
);

const AddEnquiryModal = ({ isOpen, onClose, onSuccess }) => {
  const [form, setForm]       = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  if (!isOpen) return null;

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.customerName.trim()) e.customerName = "Customer name is required";
    if (!form.phone.trim())        e.phone        = "Phone number is required";
    if (!form.pickup.trim())       e.pickup       = "Pickup location is required";
    if (!form.destination.trim())  e.destination  = "Destination is required";
    if (!form.tripDate)            e.tripDate     = "Trip date is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await addEnquiry({
        ...form,
        passengers: parseInt(form.passengers, 10) || 1,
        estimatedFare: form.estimatedFare ? parseFloat(form.estimatedFare) : null,
      });
      setForm(INITIAL);
      setErrors({});
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Failed to add enquiry:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setForm(INITIAL);
    setErrors({});
    onClose();
  };

  return (
    <div className="aemodal-overlay" role="dialog" aria-modal="true" aria-label="Add Enquiry">
      <div className="aemodal">

        {/* Header */}
        <div className="aemodal-header">
          <div>
            <h2 className="aemodal-title">New Enquiry</h2>
            <p className="aemodal-subtitle">Fill in the customer and trip details</p>
          </div>
          <button className="aemodal-close" onClick={handleClose} aria-label="Close">
            <X size={16} strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="aemodal-body">

            {/* ── Section: Customer ── */}
            <div className="aemodal-section">
              <div className="aemodal-section-header">
                <User size={14} strokeWidth={2} />
                <span>Customer Details</span>
              </div>
              <div className="aemodal-grid-2">
                <Field label="Customer Name" required>
                  <input
                    className={`aemodal-input${errors.customerName ? " error" : ""}`}
                    placeholder="e.g. Rahul Sharma"
                    value={form.customerName}
                    onChange={(e) => set("customerName", e.target.value)}
                  />
                  {errors.customerName && <p className="aemodal-error">{errors.customerName}</p>}
                </Field>

                <Field label="Source">
                  <div className="aemodal-select-wrap">
                    <select
                      className="aemodal-select"
                      value={form.source}
                      onChange={(e) => set("source", e.target.value)}
                    >
                      {SOURCES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <ChevronDown size={14} className="aemodal-select-icon" />
                  </div>
                </Field>

                <Field label="Phone Number" required>
                  <div className="aemodal-input-icon-wrap">
                    <Phone size={14} className="aemodal-input-icon" />
                    <input
                      className={`aemodal-input with-icon${errors.phone ? " error" : ""}`}
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      type="tel"
                    />
                  </div>
                  {errors.phone && <p className="aemodal-error">{errors.phone}</p>}
                </Field>

                <Field label="Alternate Phone">
                  <div className="aemodal-input-icon-wrap">
                    <Phone size={14} className="aemodal-input-icon" />
                    <input
                      className="aemodal-input with-icon"
                      placeholder="Optional"
                      value={form.alternatePhone}
                      onChange={(e) => set("alternatePhone", e.target.value)}
                      type="tel"
                    />
                  </div>
                </Field>
              </div>
            </div>

            {/* ── Section: Trip ── */}
            <div className="aemodal-section">
              <div className="aemodal-section-header">
                <MapPin size={14} strokeWidth={2} />
                <span>Trip Details</span>
              </div>
              <div className="aemodal-grid-2">
                <Field label="Pickup Location" required>
                  <div className="aemodal-input-icon-wrap">
                    <MapPin size={14} className="aemodal-input-icon" style={{ color: "var(--color-success)" }} />
                    <input
                      className={`aemodal-input with-icon${errors.pickup ? " error" : ""}`}
                      placeholder="e.g. Guwahati Airport"
                      value={form.pickup}
                      onChange={(e) => set("pickup", e.target.value)}
                    />
                  </div>
                  {errors.pickup && <p className="aemodal-error">{errors.pickup}</p>}
                </Field>

                <Field label="Destination" required>
                  <div className="aemodal-input-icon-wrap">
                    <MapPin size={14} className="aemodal-input-icon" style={{ color: "var(--color-danger)" }} />
                    <input
                      className={`aemodal-input with-icon${errors.destination ? " error" : ""}`}
                      placeholder="e.g. Shillong"
                      value={form.destination}
                      onChange={(e) => set("destination", e.target.value)}
                    />
                  </div>
                  {errors.destination && <p className="aemodal-error">{errors.destination}</p>}
                </Field>

                <Field label="Trip Date" required>
                  <div className="aemodal-input-icon-wrap">
                    <Calendar size={14} className="aemodal-input-icon" />
                    <input
                      className={`aemodal-input with-icon${errors.tripDate ? " error" : ""}`}
                      type="date"
                      value={form.tripDate}
                      onChange={(e) => set("tripDate", e.target.value)}
                    />
                  </div>
                  {errors.tripDate && <p className="aemodal-error">{errors.tripDate}</p>}
                </Field>

                <Field label="Trip Time">
                  <input
                    className="aemodal-input"
                    type="time"
                    value={form.tripTime}
                    onChange={(e) => set("tripTime", e.target.value)}
                  />
                </Field>

                <Field label="Trip Type">
                  <div className="aemodal-select-wrap">
                    <select
                      className="aemodal-select"
                      value={form.tripType}
                      onChange={(e) => set("tripType", e.target.value)}
                    >
                      {TRIP_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <ChevronDown size={14} className="aemodal-select-icon" />
                  </div>
                </Field>

                <Field label="Vehicle Type">
                  <div className="aemodal-select-wrap">
                    <select
                      className="aemodal-select"
                      value={form.vehicleType}
                      onChange={(e) => set("vehicleType", e.target.value)}
                    >
                      <option value="">Select vehicle</option>
                      {VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}
                    </select>
                    <ChevronDown size={14} className="aemodal-select-icon" />
                  </div>
                </Field>

                <Field label="No. of Passengers">
                  <input
                    className="aemodal-input"
                    type="number"
                    min="1"
                    max="50"
                    value={form.passengers}
                    onChange={(e) => set("passengers", e.target.value)}
                  />
                </Field>

                <Field label="Estimated Fare (₹)">
                  <input
                    className="aemodal-input"
                    type="number"
                    placeholder="e.g. 2500"
                    value={form.estimatedFare}
                    onChange={(e) => set("estimatedFare", e.target.value)}
                  />
                </Field>
              </div>
            </div>

            {/* ── Section: Status & Notes ── */}
            <div className="aemodal-section">
              <div className="aemodal-section-header">
                <FileText size={14} strokeWidth={2} />
                <span>Status & Notes</span>
              </div>
              <div className="aemodal-grid-2">
                <Field label="Enquiry Status">
                  <div className="aemodal-status-group">
                    {Object.values(ENQUIRY_STATUS).map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`aemodal-status-chip${form.status === s ? " selected" : ""}`}
                        onClick={() => set("status", s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>

              <Field label="Notes / Remarks">
                <textarea
                  className="aemodal-textarea"
                  placeholder="Any special requirements, pickup instructions, or follow-up notes..."
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  rows={3}
                />
              </Field>
            </div>

          </div>

          {/* Footer */}
          <div className="aemodal-footer">
            <button type="button" className="btn btn-secondary" onClick={handleClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <span className="spinner" style={{ width: "16px", height: "16px", borderWidth: "2px", borderTopColor: "#fff" }} />
              ) : (
                "Save Enquiry"
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default AddEnquiryModal;

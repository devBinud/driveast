import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User, Phone, MapPin, Calendar, FileText,
  ChevronDown, ArrowLeft, Save,
} from "lucide-react";
import { addEnquiry } from "../../services/enquiryService";
import { ENQUIRY_STATUS } from "../../utils/constants";
import "./enquiry.css";

const INITIAL = {
  customerName:  "",
  phone:         "",
  alternatePhone:"",
  pickup:        "",
  destination:   "",
  tripDate:      "",
  tripTime:      "",
  passengers:    "1",
  tripType:      "One Way",
  vehicleType:   "",
  estimatedFare: "",
  status:        ENQUIRY_STATUS.NEW,
  notes:         "",
  source:        "Direct Call",
};

const TRIP_TYPES    = ["One Way", "Round Trip", "Multi-Day", "Local"];
const VEHICLE_TYPES = ["Sedan", "SUV", "Innova", "Tempo Traveller", "Bus", "Any"];
const SOURCES       = ["Direct Call", "WhatsApp", "Website", "Referral", "Walk-in", "Other"];

const sanitizePhone = (val) => val.replace(/\D/g, "").slice(0, 10);

/* ── Reusable field wrapper ── */
const Field = ({ label, required, error, children, span }) => (
  <div className={`enq-field${span ? " enq-field-span" : ""}`}>
    <label className="enq-label">
      {label}
      {required && <span className="enq-required"> *</span>}
    </label>
    {children}
    {error && <p className="enq-error">{error}</p>}
  </div>
);

const NewEnquiry = () => {
  const navigate = useNavigate();
  const [form, setForm]       = useState(() => {
    // Pre-fill from chat parser if available
    const prefill = sessionStorage.getItem("prefillEnquiry");
    if (prefill) {
      sessionStorage.removeItem("prefillEnquiry");
      return { ...INITIAL, ...JSON.parse(prefill) };
    }
    return INITIAL;
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const setPhone = (key, val) => set(key, sanitizePhone(val));

  const validate = () => {
    const e = {};
    if (!form.customerName.trim())           e.customerName = "Required";
    if (!form.phone.trim())                  e.phone        = "Required";
    else if (form.phone.length !== 10)       e.phone        = "Enter a valid 10-digit number";
    if (form.alternatePhone && form.alternatePhone.length !== 10)
                                             e.alternatePhone = "Enter a valid 10-digit number";
    if (!form.pickup.trim())                 e.pickup       = "Required";
    if (!form.destination.trim())            e.destination  = "Required";
    if (!form.tripDate)                      e.tripDate     = "Required";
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
        passengers:    parseInt(form.passengers, 10) || 1,
        estimatedFare: form.estimatedFare ? parseFloat(form.estimatedFare) : null,
      });
      navigate("/enquiries");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="enq-page">

      {/* ── Page Header ── */}
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
          <button
            className="btn-icon"
            onClick={() => navigate("/enquiries")}
            title="Back to Enquiries"
          >
            <ArrowLeft size={16} strokeWidth={2} />
          </button>
          <div>
            <h2 className="page-title">New Enquiry</h2>
            <p className="page-subtitle">Fill in the customer and trip details below.</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)" }}>
          <button className="btn btn-secondary" onClick={() => navigate("/enquiries")}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading
              ? <span className="spinner" style={{ width: "16px", height: "16px", borderWidth: "2px", borderTopColor: "#fff" }} />
              : <><Save size={15} strokeWidth={2} /> Save Enquiry</>
            }
          </button>
        </div>
      </div>

      {/* ── Form ── */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="enq-layout">

          {/* ── LEFT COLUMN ── */}
          <div className="enq-col-main">

            {/* Customer Details */}
            <div className="enq-card">
              <div className="enq-card-header">
                <User size={15} strokeWidth={2} />
                <span>Customer Details</span>
              </div>
              <div className="enq-grid">

                <Field label="Customer Name" required error={errors.customerName}>
                  <input
                    className={`enq-input${errors.customerName ? " error" : ""}`}
                    placeholder="e.g. Rahul Sharma"
                    value={form.customerName}
                    onChange={(e) => set("customerName", e.target.value)}
                  />
                </Field>

                <Field label="Source">
                  <div className="enq-select-wrap">
                    <select className="enq-select" value={form.source} onChange={(e) => set("source", e.target.value)}>
                      {SOURCES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <ChevronDown size={13} className="enq-select-icon" />
                  </div>
                </Field>

                <Field label="Phone Number" required error={errors.phone}>
                  <div className="enq-input-wrap">
                    <Phone size={13} className="enq-input-icon" />
                    <input
                      className={`enq-input icon${errors.phone ? " error" : ""}`}
                      placeholder="+91 98765 43210"
                      type="tel"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => setPhone("phone", e.target.value)}
                    />
                  </div>
                  {form.phone.length > 0 && (
                    <p style={{ fontSize: "var(--text-xs)", color: form.phone.length === 10 ? "var(--color-success)" : "var(--color-text-muted)", marginTop: 2 }}>
                      {form.phone.length}/10 digits
                    </p>
                  )}
                </Field>

                <Field label="Alternate Phone" error={errors.alternatePhone}>
                  <div className="enq-input-wrap">
                    <Phone size={13} className="enq-input-icon" />
                    <input
                      className={`enq-input icon${errors.alternatePhone ? " error" : ""}`}
                      placeholder="Optional"
                      type="tel"
                      maxLength={10}
                      value={form.alternatePhone}
                      onChange={(e) => setPhone("alternatePhone", e.target.value)}
                    />
                  </div>
                </Field>

              </div>
            </div>

            {/* Trip Details */}
            <div className="enq-card">
              <div className="enq-card-header">
                <MapPin size={15} strokeWidth={2} />
                <span>Trip Details</span>
              </div>
              <div className="enq-grid">

                <Field label="Pickup Location" required error={errors.pickup}>
                  <div className="enq-input-wrap">
                    <MapPin size={13} className="enq-input-icon" style={{ color: "var(--color-success)" }} />
                    <input
                      className={`enq-input icon${errors.pickup ? " error" : ""}`}
                      placeholder="e.g. Guwahati Airport"
                      value={form.pickup}
                      onChange={(e) => set("pickup", e.target.value)}
                    />
                  </div>
                </Field>

                <Field label="Destination" required error={errors.destination}>
                  <div className="enq-input-wrap">
                    <MapPin size={13} className="enq-input-icon" style={{ color: "var(--color-danger)" }} />
                    <input
                      className={`enq-input icon${errors.destination ? " error" : ""}`}
                      placeholder="e.g. Shillong"
                      value={form.destination}
                      onChange={(e) => set("destination", e.target.value)}
                    />
                  </div>
                </Field>

                <Field label="Trip Date" required error={errors.tripDate}>
                  <div className="enq-input-wrap">
                    <Calendar size={13} className="enq-input-icon" />
                    <input
                      className={`enq-input icon${errors.tripDate ? " error" : ""}`}
                      type="date"
                      value={form.tripDate}
                      onChange={(e) => set("tripDate", e.target.value)}
                    />
                  </div>
                </Field>

                <Field label="Trip Time">
                  <input
                    className="enq-input"
                    type="time"
                    value={form.tripTime}
                    onChange={(e) => set("tripTime", e.target.value)}
                  />
                </Field>

                <Field label="Trip Type">
                  <div className="enq-select-wrap">
                    <select className="enq-select" value={form.tripType} onChange={(e) => set("tripType", e.target.value)}>
                      {TRIP_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <ChevronDown size={13} className="enq-select-icon" />
                  </div>
                </Field>

                <Field label="Vehicle Type">
                  <div className="enq-select-wrap">
                    <select className="enq-select" value={form.vehicleType} onChange={(e) => set("vehicleType", e.target.value)}>
                      <option value="">Select vehicle</option>
                      {VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}
                    </select>
                    <ChevronDown size={13} className="enq-select-icon" />
                  </div>
                </Field>

                <Field label="No. of Passengers">
                  <input
                    className="enq-input"
                    type="number"
                    min="1"
                    max="50"
                    value={form.passengers}
                    onChange={(e) => set("passengers", e.target.value)}
                  />
                </Field>

                <Field label="Estimated Fare (₹)">
                  <input
                    className="enq-input"
                    type="number"
                    placeholder="e.g. 2500"
                    value={form.estimatedFare}
                    onChange={(e) => set("estimatedFare", e.target.value)}
                  />
                </Field>

              </div>
            </div>

            {/* Notes */}
            <div className="enq-card">
              <div className="enq-card-header">
                <FileText size={15} strokeWidth={2} />
                <span>Notes & Remarks</span>
              </div>
              <textarea
                className="enq-textarea"
                placeholder="Any special requirements, pickup instructions, or follow-up notes..."
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                rows={4}
              />
            </div>

          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="enq-col-side">

            {/* Status */}
            <div className="enq-card">
              <div className="enq-card-header">
                <span>Enquiry Status</span>
              </div>
              <div className="enq-status-list">
                {Object.values(ENQUIRY_STATUS).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`enq-status-item${form.status === s ? " selected" : ""}`}
                    onClick={() => set("status", s)}
                  >
                    <span className="enq-status-dot" />
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Summary preview */}
            <div className="enq-card enq-summary">
              <div className="enq-card-header">
                <span>Summary</span>
              </div>
              <div className="enq-summary-rows">
                <div className="enq-summary-row">
                  <span className="enq-summary-key">Customer</span>
                  <span className="enq-summary-val">{form.customerName || "—"}</span>
                </div>
                <div className="enq-summary-row">
                  <span className="enq-summary-key">Phone</span>
                  <span className="enq-summary-val">{form.phone || "—"}</span>
                </div>
                <div className="enq-summary-row">
                  <span className="enq-summary-key">From</span>
                  <span className="enq-summary-val">{form.pickup || "—"}</span>
                </div>
                <div className="enq-summary-row">
                  <span className="enq-summary-key">To</span>
                  <span className="enq-summary-val">{form.destination || "—"}</span>
                </div>
                <div className="enq-summary-row">
                  <span className="enq-summary-key">Date</span>
                  <span className="enq-summary-val">
                    {form.tripDate
                      ? new Date(form.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                      : "—"}
                  </span>
                </div>
                <div className="enq-summary-row">
                  <span className="enq-summary-key">Vehicle</span>
                  <span className="enq-summary-val">{form.vehicleType || "—"}</span>
                </div>
                <div className="enq-summary-row">
                  <span className="enq-summary-key">Fare</span>
                  <span className="enq-summary-val">
                    {form.estimatedFare ? `₹${Number(form.estimatedFare).toLocaleString("en-IN")}` : "—"}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </form>
    </div>
  );
};

export default NewEnquiry;

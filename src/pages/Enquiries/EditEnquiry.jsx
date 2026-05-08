import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, ChevronDown, MapPin, Phone, Calendar, User, FileText } from "lucide-react";
import { getDocument } from "../../firebase/firestore";
import { updateEnquiry } from "../../services/enquiryService";
import { ENQUIRY_STATUS } from "../../utils/constants";
import "./enquiry.css";

const TRIP_TYPES    = ["One Way", "Round Trip", "Multi-Day", "Local"];
const VEHICLE_TYPES = ["Sedan", "SUV", "Innova", "Tempo Traveller", "Bus", "Any"];
const SOURCES       = ["Direct Call", "WhatsApp", "Website", "Referral", "Walk-in", "Other"];

const sanitizePhone = (val) => val.replace(/\D/g, "").slice(0, 10);

const Field = ({ label, required, error, children }) => (
  <div className="enq-field">
    <label className="enq-label">{label}{required && <span className="enq-required"> *</span>}</label>
    {children}
    {error && <p className="enq-error">{error}</p>}
  </div>
);

const EditEnquiry = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [form, setForm]       = useState(null);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    getDocument("enquiries", id).then((data) => {
      if (data) setForm(data);
      setFetching(false);
    });
  }, [id]);

  if (fetching) return (
    <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-16)" }}>
      <span className="spinner" />
    </div>
  );

  if (!form) return (
    <div className="empty-state">
      <p className="empty-state-title">Enquiry not found</p>
      <button className="btn btn-secondary" onClick={() => navigate("/enquiries")}>Back</button>
    </div>
  );

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const setPhone = (key, val) => set(key, sanitizePhone(val));

  const validate = () => {
    const e = {};
    if (!form.customerName?.trim())          e.customerName = "Required";
    if (!form.phone?.trim())                 e.phone        = "Required";
    else if (form.phone.length !== 10)       e.phone        = "Enter a valid 10-digit number";
    if (form.alternatePhone && form.alternatePhone.length !== 10)
                                             e.alternatePhone = "Enter a valid 10-digit number";
    if (!form.pickup?.trim())                e.pickup       = "Required";
    if (!form.destination?.trim())           e.destination  = "Required";
    if (!form.tripDate)                      e.tripDate     = "Required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await updateEnquiry(id, {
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
      {/* Header */}
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
          <button className="btn-icon" onClick={() => navigate("/enquiries")} title="Back">
            <ArrowLeft size={16} strokeWidth={2} />
          </button>
          <div>
            <h2 className="page-title">Edit Enquiry</h2>
            <p className="page-subtitle">Update details for {form.customerName}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)" }}>
          <button className="btn btn-secondary" onClick={() => navigate("/enquiries")}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading
              ? <span className="spinner" style={{ width: "16px", height: "16px", borderWidth: "2px", borderTopColor: "#fff" }} />
              : <><Save size={15} strokeWidth={2} /> Update Enquiry</>}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="enq-layout">
          {/* LEFT */}
          <div className="enq-col-main">

            {/* Customer */}
            <div className="enq-card">
              <div className="enq-card-header"><User size={15} strokeWidth={2} /><span>Customer Details</span></div>
              <div className="enq-grid">
                <Field label="Customer Name" required error={errors.customerName}>
                  <input className={`enq-input${errors.customerName ? " error" : ""}`} value={form.customerName || ""} onChange={(e) => set("customerName", e.target.value)} />
                </Field>
                <Field label="Source">
                  <div className="enq-select-wrap">
                    <select className="enq-select" value={form.source || "Direct Call"} onChange={(e) => set("source", e.target.value)}>
                      {SOURCES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <ChevronDown size={13} className="enq-select-icon" />
                  </div>
                </Field>
                <Field label="Phone Number" required error={errors.phone}>
                  <div className="enq-input-wrap">
                    <Phone size={13} className="enq-input-icon" />
                    <input className={`enq-input icon${errors.phone ? " error" : ""}`} type="tel" maxLength={10} value={form.phone || ""} onChange={(e) => setPhone("phone", e.target.value)} />
                  </div>
                  {form.phone?.length > 0 && (
                    <p style={{ fontSize: "var(--text-xs)", color: form.phone.length === 10 ? "var(--color-success)" : "var(--color-text-muted)", marginTop: 2 }}>
                      {form.phone.length}/10 digits
                    </p>
                  )}
                </Field>
                <Field label="Alternate Phone" error={errors.alternatePhone}>
                  <div className="enq-input-wrap">
                    <Phone size={13} className="enq-input-icon" />
                    <input className={`enq-input icon${errors.alternatePhone ? " error" : ""}`} type="tel" maxLength={10} value={form.alternatePhone || ""} onChange={(e) => setPhone("alternatePhone", e.target.value)} />
                  </div>
                </Field>
              </div>
            </div>

            {/* Trip */}
            <div className="enq-card">
              <div className="enq-card-header"><MapPin size={15} strokeWidth={2} /><span>Trip Details</span></div>
              <div className="enq-grid">
                <Field label="Pickup Location" required error={errors.pickup}>
                  <div className="enq-input-wrap">
                    <MapPin size={13} className="enq-input-icon" style={{ color: "var(--color-success)" }} />
                    <input className={`enq-input icon${errors.pickup ? " error" : ""}`} value={form.pickup || ""} onChange={(e) => set("pickup", e.target.value)} />
                  </div>
                </Field>
                <Field label="Destination" required error={errors.destination}>
                  <div className="enq-input-wrap">
                    <MapPin size={13} className="enq-input-icon" style={{ color: "var(--color-danger)" }} />
                    <input className={`enq-input icon${errors.destination ? " error" : ""}`} value={form.destination || ""} onChange={(e) => set("destination", e.target.value)} />
                  </div>
                </Field>
                <Field label="Trip Date" required error={errors.tripDate}>
                  <div className="enq-input-wrap">
                    <Calendar size={13} className="enq-input-icon" />
                    <input className={`enq-input icon${errors.tripDate ? " error" : ""}`} type="date" value={form.tripDate || ""} onChange={(e) => set("tripDate", e.target.value)} />
                  </div>
                </Field>
                <Field label="Trip Time">
                  <input className="enq-input" type="time" value={form.tripTime || ""} onChange={(e) => set("tripTime", e.target.value)} />
                </Field>
                <Field label="Trip Type">
                  <div className="enq-select-wrap">
                    <select className="enq-select" value={form.tripType || "One Way"} onChange={(e) => set("tripType", e.target.value)}>
                      {TRIP_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                    <ChevronDown size={13} className="enq-select-icon" />
                  </div>
                </Field>
                <Field label="Vehicle Type">
                  <div className="enq-select-wrap">
                    <select className="enq-select" value={form.vehicleType || ""} onChange={(e) => set("vehicleType", e.target.value)}>
                      <option value="">Select vehicle</option>
                      {VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}
                    </select>
                    <ChevronDown size={13} className="enq-select-icon" />
                  </div>
                </Field>
                <Field label="No. of Passengers">
                  <input className="enq-input" type="number" min="1" max="50" value={form.passengers || 1} onChange={(e) => set("passengers", e.target.value)} />
                </Field>
                <Field label="Estimated Fare (₹)">
                  <input className="enq-input" type="number" value={form.estimatedFare || ""} onChange={(e) => set("estimatedFare", e.target.value)} />
                </Field>
              </div>
            </div>

            {/* Notes */}
            <div className="enq-card">
              <div className="enq-card-header"><FileText size={15} strokeWidth={2} /><span>Notes & Remarks</span></div>
              <textarea className="enq-textarea" rows={4} value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} placeholder="Any special requirements or notes..." />
            </div>
          </div>

          {/* RIGHT */}
          <div className="enq-col-side">
            <div className="enq-card">
              <div className="enq-card-header"><span>Enquiry Status</span></div>
              <div className="enq-status-list">
                {Object.values(ENQUIRY_STATUS).map((s) => (
                  <button key={s} type="button"
                    className={`enq-status-item${form.status === s ? " selected" : ""}`}
                    onClick={() => set("status", s)}>
                    <span className="enq-status-dot" />{s}
                  </button>
                ))}
              </div>
            </div>

            <div className="enq-card enq-summary">
              <div className="enq-card-header"><span>Summary</span></div>
              <div className="enq-summary-rows">
                {[
                  ["Customer", form.customerName],
                  ["Phone",    form.phone],
                  ["From",     form.pickup],
                  ["To",       form.destination],
                  ["Date",     form.tripDate ? new Date(form.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : null],
                  ["Vehicle",  form.vehicleType],
                  ["Fare",     form.estimatedFare ? `₹${Number(form.estimatedFare).toLocaleString("en-IN")}` : null],
                ].map(([key, val]) => (
                  <div className="enq-summary-row" key={key}>
                    <span className="enq-summary-key">{key}</span>
                    <span className="enq-summary-val">{val || "—"}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditEnquiry;

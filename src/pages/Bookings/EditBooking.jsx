import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, User, MapPin, Calendar, Car, FileText, ChevronDown } from "lucide-react";
import { getDocument } from "../../firebase/firestore";
import { updateBooking } from "../../services/bookingService";
import { BOOKING_STATUS } from "../../utils/constants";

const VEHICLE_TYPES = ["Sedan", "SUV", "Innova", "Tempo Traveller", "Bus", "Any"];
const TRIP_TYPES    = ["One Way", "Round Trip", "Multi-Day", "Local"];

const Field = ({ label, required, error, children }) => (
  <div className="enq-field">
    <label className="enq-label">{label}{required && <span className="enq-required"> *</span>}</label>
    {children}
    {error && <p className="enq-error">{error}</p>}
  </div>
);

const EditBooking = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [form, setForm]       = useState(null);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    getDocument("bookings", id).then((data) => {
      if (data) setForm({ ...data, fare: data.fare ? String(data.fare) : "", passengers: String(data.passengers || 1) });
      setFetching(false);
    });
  }, [id]);

  if (fetching) return <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-16)" }}><span className="spinner" /></div>;
  if (!form) return <div className="empty-state"><p className="empty-state-title">Booking not found</p><button className="btn btn-secondary" onClick={() => navigate("/bookings")}>Back</button></div>;

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.customerName?.trim()) e.customerName = "Required";
    if (!form.pickup?.trim())       e.pickup       = "Required";
    if (!form.destination?.trim())  e.destination  = "Required";
    if (!form.tripDate)             e.tripDate     = "Required";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await updateBooking(id, {
        ...form,
        passengers: parseInt(form.passengers, 10) || 1,
        fare: form.fare ? parseFloat(form.fare) : null,
      });
      navigate("/bookings");
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="enq-page">
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
          <button className="btn-icon" onClick={() => navigate("/bookings")}><ArrowLeft size={16} strokeWidth={2} /></button>
          <div>
            <h2 className="page-title">Edit Booking</h2>
            <p className="page-subtitle">Update trip details for {form.customerName}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)" }}>
          <button className="btn btn-secondary" onClick={() => navigate("/bookings")}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: "#fff" }} />
              : <><Save size={15} strokeWidth={2} /> Update Booking</>}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="enq-layout">
          <div className="enq-col-main">
            <div className="enq-card">
              <div className="enq-card-header"><User size={15} strokeWidth={2} /><span>Customer Details</span></div>
              <div className="enq-grid">
                <Field label="Customer Name" required error={errors.customerName}>
                  <input className={`enq-input${errors.customerName ? " error" : ""}`} value={form.customerName || ""} onChange={(e) => set("customerName", e.target.value)} />
                </Field>
                <Field label="Phone Number">
                  <input className="enq-input" type="tel" value={form.customerPhone || ""} onChange={(e) => set("customerPhone", e.target.value)} />
                </Field>
                <Field label="Email Address">
                  <input className="enq-input" type="email" placeholder="customer@email.com" value={form.customerEmail || ""} onChange={(e) => set("customerEmail", e.target.value)} />
                </Field>
              </div>
            </div>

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
                <Field label="Passengers">
                  <input className="enq-input" type="number" min="1" max="50" value={form.passengers || 1} onChange={(e) => set("passengers", e.target.value)} />
                </Field>
                <Field label="Fare (₹)">
                  <input className="enq-input" type="number" value={form.fare || ""} onChange={(e) => set("fare", e.target.value)} />
                </Field>
              </div>
            </div>

            <div className="enq-card">
              <div className="enq-card-header"><FileText size={15} strokeWidth={2} /><span>Notes</span></div>
              <textarea className="enq-textarea" rows={3} value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} />
            </div>
          </div>

          <div className="enq-col-side">
            <div className="enq-card">
              <div className="enq-card-header"><span>Booking Status</span></div>
              <div className="enq-status-list">
                {Object.values(BOOKING_STATUS).map((s) => (
                  <button key={s} type="button" className={`enq-status-item${form.status === s ? " selected" : ""}`} onClick={() => set("status", s)}>
                    <span className="enq-status-dot" />{s}
                  </button>
                ))}
              </div>
            </div>
            <div className="enq-card enq-summary">
              <div className="enq-card-header"><span>Summary</span></div>
              <div className="enq-summary-rows">
                {[["Customer", form.customerName], ["From", form.pickup], ["To", form.destination], ["Date", form.tripDate ? new Date(form.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : null], ["Driver", form.driverName], ["Fare", form.fare ? `₹${Number(form.fare).toLocaleString("en-IN")}` : null]].map(([k, v]) => (
                  <div className="enq-summary-row" key={k}>
                    <span className="enq-summary-key">{k}</span>
                    <span className="enq-summary-val">{v || "—"}</span>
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

export default EditBooking;

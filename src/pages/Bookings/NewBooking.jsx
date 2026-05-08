import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Save, User, MapPin, Calendar, Car, FileText } from "lucide-react";
import { addBooking } from "../../services/bookingService";
import { updateEnquiry } from "../../services/enquiryService";
import { getDocument } from "../../firebase/firestore";
import { BOOKING_STATUS, ENQUIRY_STATUS } from "../../utils/constants";

const VEHICLE_TYPES = ["Sedan", "SUV", "Innova", "Tempo Traveller", "Bus", "Any"];
const TRIP_TYPES    = ["One Way", "Round Trip", "Multi-Day", "Local"];

const INITIAL = {
  customerName: "", customerPhone: "", customerEmail: "", pickup: "", destination: "",
  tripDate: "", tripTime: "", tripType: "One Way", vehicleType: "",
  passengers: "1", fare: "", notes: "", status: BOOKING_STATUS.PENDING,
  enquiryId: "",
};

const Field = ({ label, required, error, children }) => (
  <div className="enq-field">
    <label className="enq-label">{label}{required && <span className="enq-required"> *</span>}</label>
    {children}
    {error && <p className="enq-error">{error}</p>}
  </div>
);

const NewBooking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const enquiryId = searchParams.get("from"); // ?from=enquiryId

  const [form, setForm]       = useState(INITIAL);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  // Pre-fill from enquiry if coming from enquiry page
  useEffect(() => {
    if (enquiryId) {
      getDocument("enquiries", enquiryId).then((enq) => {
        if (enq) {
          setForm((f) => ({
            ...f,
            customerName:  enq.customerName || "",
            customerPhone: enq.phone || "",
            pickup:        enq.pickup || "",
            destination:   enq.destination || "",
            tripDate:      enq.tripDate || "",
            tripTime:      enq.tripTime || "",
            tripType:      enq.tripType || "One Way",
            vehicleType:   enq.vehicleType || "",
            passengers:    String(enq.passengers || 1),
            fare:          enq.estimatedFare ? String(enq.estimatedFare) : "",
            notes:         enq.notes || "",
            enquiryId,
          }));
          setPrefilled(true);
        }
      });
    }
  }, [enquiryId]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.customerName.trim()) e.customerName = "Required";
    if (!form.pickup.trim())       e.pickup       = "Required";
    if (!form.destination.trim())  e.destination  = "Required";
    if (!form.tripDate)            e.tripDate     = "Required";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await addBooking({
        ...form,
        passengers: parseInt(form.passengers, 10) || 1,
        fare: form.fare ? parseFloat(form.fare) : null,
      });
      // Auto-update enquiry status to Confirmed
      if (form.enquiryId) {
        await updateEnquiry(form.enquiryId, { status: ENQUIRY_STATUS.CONFIRMED });
      }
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
            <h2 className="page-title">New Booking</h2>
            <p className="page-subtitle">
              {prefilled ? "✅ Pre-filled from enquiry — review and confirm." : "Create a new trip booking."}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)" }}>
          <button className="btn btn-secondary" onClick={() => navigate("/bookings")}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: "#fff" }} />
              : <><Save size={15} strokeWidth={2} /> Save Booking</>}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="enq-layout">
          <div className="enq-col-main">

            {/* Customer */}
            <div className="enq-card">
              <div className="enq-card-header"><User size={15} strokeWidth={2} /><span>Customer Details</span></div>
              <div className="enq-grid">
                <Field label="Customer Name" required error={errors.customerName}>
                  <input className={`enq-input${errors.customerName ? " error" : ""}`} placeholder="e.g. Rahul Sharma" value={form.customerName} onChange={(e) => set("customerName", e.target.value)} />
                </Field>
                <Field label="Phone Number">
                  <input className="enq-input" type="tel" placeholder="+91 98765 43210" value={form.customerPhone} onChange={(e) => set("customerPhone", e.target.value)} />
                </Field>
                <Field label="Email Address">
                  <input className="enq-input" type="email" placeholder="customer@email.com" value={form.customerEmail} onChange={(e) => set("customerEmail", e.target.value)} />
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
                    <input className={`enq-input icon${errors.pickup ? " error" : ""}`} placeholder="e.g. Guwahati Airport" value={form.pickup} onChange={(e) => set("pickup", e.target.value)} />
                  </div>
                </Field>
                <Field label="Destination" required error={errors.destination}>
                  <div className="enq-input-wrap">
                    <MapPin size={13} className="enq-input-icon" style={{ color: "var(--color-danger)" }} />
                    <input className={`enq-input icon${errors.destination ? " error" : ""}`} placeholder="e.g. Shillong" value={form.destination} onChange={(e) => set("destination", e.target.value)} />
                  </div>
                </Field>
                <Field label="Trip Date" required error={errors.tripDate}>
                  <div className="enq-input-wrap">
                    <Calendar size={13} className="enq-input-icon" />
                    <input className={`enq-input icon${errors.tripDate ? " error" : ""}`} type="date" value={form.tripDate} onChange={(e) => set("tripDate", e.target.value)} />
                  </div>
                </Field>
                <Field label="Trip Time">
                  <input className="enq-input" type="time" value={form.tripTime} onChange={(e) => set("tripTime", e.target.value)} />
                </Field>
                <Field label="Trip Type">
                  <div className="enq-select-wrap">
                    <select className="enq-select" value={form.tripType} onChange={(e) => set("tripType", e.target.value)}>
                      {TRIP_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </Field>
                <Field label="Vehicle Type">
                  <div className="enq-select-wrap">
                    <select className="enq-select" value={form.vehicleType} onChange={(e) => set("vehicleType", e.target.value)}>
                      <option value="">Select vehicle</option>
                      {VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}
                    </select>
                  </div>
                </Field>
                <Field label="Passengers">
                  <input className="enq-input" type="number" min="1" max="50" value={form.passengers} onChange={(e) => set("passengers", e.target.value)} />
                </Field>
                <Field label="Fare (₹)">
                  <input className="enq-input" type="number" placeholder="e.g. 3500" value={form.fare} onChange={(e) => set("fare", e.target.value)} />
                </Field>
              </div>
            </div>

            <div className="enq-card">
              <div className="enq-card-header"><FileText size={15} strokeWidth={2} /><span>Notes</span></div>
              <textarea className="enq-textarea" rows={3} placeholder="Special instructions, pickup notes..." value={form.notes} onChange={(e) => set("notes", e.target.value)} />
            </div>
          </div>

          {/* Right sidebar */}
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
                {[["Customer", form.customerName], ["Phone", form.customerPhone], ["From", form.pickup], ["To", form.destination], ["Date", form.tripDate ? new Date(form.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : null], ["Vehicle", form.vehicleType], ["Fare", form.fare ? `₹${Number(form.fare).toLocaleString("en-IN")}` : null]].map(([k, v]) => (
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

export default NewBooking;

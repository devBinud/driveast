import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, User, Phone, Car, FileText, ChevronDown } from "lucide-react";
import { getDocument } from "../../firebase/firestore";
import { updateDriver } from "../../services/driverService";
import { DRIVER_STATUS } from "../../utils/constants";

const VEHICLE_TYPES = ["Sedan", "SUV", "Innova", "Tempo Traveller", "Bus"];

const Field = ({ label, required, error, children }) => (
  <div className="enq-field">
    <label className="enq-label">{label}{required && <span className="enq-required"> *</span>}</label>
    {children}
    {error && <p className="enq-error">{error}</p>}
  </div>
);

const sanitizePhone = (val) => val.replace(/\D/g, "").slice(0, 10);

const EditDriver = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [form, setForm]       = useState(null);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    getDocument("drivers", id).then((data) => {
      if (data) setForm(data);
      setFetching(false);
    });
  }, [id]);

  if (fetching) return <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-16)" }}><span className="spinner" /></div>;
  if (!form) return <div className="empty-state"><p className="empty-state-title">Driver not found</p><button className="btn btn-secondary" onClick={() => navigate("/drivers")}>Back</button></div>;

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const setPhone = (k, v) => set(k, sanitizePhone(v));

  const validate = () => {
    const e = {};
    if (!form.name?.trim())              e.name  = "Full name is required";
    if (!form.phone?.trim())             e.phone = "Phone number is required";
    else if (form.phone.length !== 10)   e.phone = "Enter a valid 10-digit phone number";
    if (form.alternatePhone && form.alternatePhone.length !== 10)
                                         e.alternatePhone = "Enter a valid 10-digit number";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await updateDriver(id, form);
      navigate("/drivers");
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="drv-form-page">
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
          <button className="btn-icon" onClick={() => navigate("/drivers")}><ArrowLeft size={16} strokeWidth={2} /></button>
          <div>
            <h2 className="page-title">Edit Driver</h2>
            <p className="page-subtitle">Update details for {form.name}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)" }}>
          <button className="btn btn-secondary" onClick={() => navigate("/drivers")}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: "#fff" }} />
              : <><Save size={15} strokeWidth={2} /> Update Driver</>}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="enq-card" style={{ marginBottom: "var(--space-5)" }}>
          <div className="enq-card-header"><User size={15} strokeWidth={2} /><span>Personal Details</span></div>
          <div className="enq-grid">
            <Field label="Full Name" required error={errors.name}>
              <input className={`enq-input${errors.name ? " error" : ""}`} value={form.name || ""} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label="Status">
              <div className="enq-select-wrap">
                <select className="enq-select" value={form.status || DRIVER_STATUS.AVAILABLE} onChange={(e) => set("status", e.target.value)}>
                  {Object.values(DRIVER_STATUS).map((s) => <option key={s}>{s}</option>)}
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

        <div className="enq-card" style={{ marginBottom: "var(--space-5)" }}>
          <div className="enq-card-header"><Car size={15} strokeWidth={2} /><span>Vehicle Details</span></div>
          <div className="enq-grid">
            <Field label="Vehicle Type">
              <div className="enq-select-wrap">
                <select className="enq-select" value={form.vehicleType || ""} onChange={(e) => set("vehicleType", e.target.value)}>
                  <option value="">Select type</option>
                  {VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}
                </select>
                <ChevronDown size={13} className="enq-select-icon" />
              </div>
            </Field>
            <Field label="Vehicle Model">
              <input className="enq-input" value={form.vehicleModel || ""} onChange={(e) => set("vehicleModel", e.target.value)} />
            </Field>
            <Field label="Vehicle Number">
              <input className="enq-input" value={form.vehicleNumber || ""} onChange={(e) => set("vehicleNumber", e.target.value.toUpperCase())} style={{ fontFamily: "var(--font-mono)" }} />
            </Field>
            <Field label="License Number">
              <input className="enq-input" value={form.licenseNumber || ""} onChange={(e) => set("licenseNumber", e.target.value.toUpperCase())} style={{ fontFamily: "var(--font-mono)" }} />
            </Field>
          </div>
        </div>

        <div className="enq-card">
          <div className="enq-card-header"><FileText size={15} strokeWidth={2} /><span>Notes</span></div>
          <textarea className="enq-textarea" rows={3} value={form.notes || ""} onChange={(e) => set("notes", e.target.value)} />
        </div>
      </form>
    </div>
  );
};

export default EditDriver;

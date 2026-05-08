import {
  MessageSquare, CalendarCheck, Car, CheckCircle2,
  Plus, ArrowRight, Bell, Calendar, TrendingUp,
  Clock, AlertTriangle, Users, IndianRupee,
  Activity, Target,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatCard     from "../../components/cards/StatCard";
import useEnquiries from "../../hooks/useEnquiries";
import useBookings  from "../../hooks/useBookings";
import useDrivers   from "../../hooks/useDrivers";
import useReminders from "../../hooks/useReminders";
import { ENQUIRY_STATUS, BOOKING_STATUS, DRIVER_STATUS } from "../../utils/constants";
import { formatDate } from "../../utils/formatDate";
import "./dashboard.css";

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
};

/* ── Mini bar chart ── */
const MiniBar = ({ value, max, color }) => (
  <div style={{ flex: 1, height: 6, background: "var(--color-surface-3)", borderRadius: 99, overflow: "hidden" }}>
    <div style={{ width: `${max ? Math.round((value / max) * 100) : 0}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.6s ease" }} />
  </div>
);

/* ── Donut ring ── */
const DonutRing = ({ value, total, color, size = 64 }) => {
  const pct   = total ? Math.round((value / total) * 100) : 0;
  const r     = (size - 10) / 2;
  const circ  = 2 * Math.PI * r;
  const dash  = (pct / 100) * circ;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--color-surface-3)" strokeWidth={8} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={8}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.6s ease" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-display)", fontSize: "var(--text-sm)", fontWeight: "var(--font-bold)", color: "var(--color-text-primary)" }}>
        {pct}%
      </div>
    </div>
  );
};

/* ── Empty state ── */
const EmptyState = ({ icon: Icon, title, desc, iconColor }) => (
  <div className="empty-state" style={{ padding: "var(--space-8)" }}>
    <div style={{ width: 44, height: 44, borderRadius: "var(--radius-lg)", background: iconColor ? `${iconColor}12` : "var(--color-surface-2)", display: "flex", alignItems: "center", justifyContent: "center", color: iconColor ?? "var(--color-text-muted)", marginBottom: "var(--space-3)" }}>
      <Icon size={20} strokeWidth={1.5} />
    </div>
    <p className="empty-state-title" style={{ fontSize: "var(--text-sm)" }}>{title}</p>
    <p className="empty-state-desc" style={{ fontSize: "var(--text-xs)" }}>{desc}</p>
  </div>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const { enquiries } = useEnquiries();
  const { bookings  } = useBookings();
  const { drivers   } = useDrivers();
  const { reminders } = useReminders();

  /* ── Computed stats ── */
  const totalRevenue      = bookings.filter(b => b.status === BOOKING_STATUS.COMPLETED && b.fare).reduce((s, b) => s + Number(b.fare), 0);
  const activeBookings    = bookings.filter(b => b.status === BOOKING_STATUS.ASSIGNED || b.status === BOOKING_STATUS.IN_PROGRESS);
  const completedTrips    = bookings.filter(b => b.status === BOOKING_STATUS.COMPLETED);
  const cancelledTrips    = bookings.filter(b => b.status === BOOKING_STATUS.CANCELLED);
  const pendingBookings   = bookings.filter(b => b.status === BOOKING_STATUS.PENDING);
  const availableDrivers  = drivers.filter(d => d.status === DRIVER_STATUS.AVAILABLE);
  const onTripDrivers     = drivers.filter(d => d.status === DRIVER_STATUS.ON_TRIP);
  const overdueReminders  = reminders.filter(r => !r.done && r.dueDate && new Date(r.dueDate) < new Date());
  const pendingReminders  = reminders.filter(r => !r.done);

  /* Enquiry breakdown */
  const enqNew       = enquiries.filter(e => e.status === ENQUIRY_STATUS.NEW).length;
  const enqFollowUp  = enquiries.filter(e => e.status === ENQUIRY_STATUS.FOLLOW_UP).length;
  const enqConfirmed = enquiries.filter(e => e.status === ENQUIRY_STATUS.CONFIRMED).length;
  const enqCancelled = enquiries.filter(e => e.status === ENQUIRY_STATUS.CANCELLED).length;
  const conversionRate = enquiries.length ? Math.round((enqConfirmed / enquiries.length) * 100) : 0;

  /* Recent / upcoming */
  const recentEnquiries  = enquiries.slice(0, 5);
  const upcomingBookings = bookings.filter(b => b.status === BOOKING_STATUS.PENDING || b.status === BOOKING_STATUS.ASSIGNED).slice(0, 5);
  const todayReminders   = reminders.filter(r => !r.done).slice(0, 4);

  const STATS = [
    { title: "Total Enquiries",  value: enquiries.length.toString(),     icon: MessageSquare, color: "#6C63FF", trendLabel: `${enqNew} new` },
    { title: "Active Bookings",  value: activeBookings.length.toString(), icon: CalendarCheck, color: "#00C896", trendLabel: `${pendingBookings.length} pending` },
    { title: "Total Drivers",    value: drivers.length.toString(),        icon: Car,           color: "#3B82F6", trendLabel: `${availableDrivers.length} available` },
    { title: "Trips Completed",  value: completedTrips.length.toString(), icon: CheckCircle2,  color: "#F59E0B", trendLabel: "All time" },
  ];

  return (
    <div>
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h2 className="page-title">{getGreeting()}, Admin</h2>
          <p className="page-subtitle">Take a look at the smart automation process behind Driveast.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/enquiries/new")}>
          <Plus size={15} strokeWidth={2.5} /> New Enquiry
        </button>
      </div>

      {/* ── Stat Cards ── */}
      <div className="dash-stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "var(--space-5)", marginBottom: "var(--space-6)" }}>
        {STATS.map((s) => <StatCard key={s.title} {...s} />)}
      </div>

      {/* ── Revenue + Conversion row ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--space-5)", marginBottom: "var(--space-5)" }}>

        {/* Revenue */}
        <div className="card dash-metric-card">
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-4)" }}>
            <div style={{ width: 38, height: 38, borderRadius: "var(--radius-md)", background: "#00C89615", display: "flex", alignItems: "center", justifyContent: "center", color: "#00C896" }}>
              <IndianRupee size={18} strokeWidth={1.8} />
            </div>
            <div>
              <p style={{ fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Total Revenue</p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", fontWeight: "var(--font-extrabold)", color: "var(--color-text-primary)", letterSpacing: "-0.02em", lineHeight: 1 }}>
                ₹{totalRevenue.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>From {completedTrips.length} completed trips</p>
        </div>

        {/* Conversion rate */}
        <div className="card dash-metric-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-3)" }}>
            <div>
              <p style={{ fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Conversion Rate</p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", fontWeight: "var(--font-extrabold)", color: "var(--color-text-primary)", letterSpacing: "-0.02em", lineHeight: 1 }}>
                {conversionRate}%
              </p>
            </div>
            <DonutRing value={enqConfirmed} total={enquiries.length} color="#6C63FF" />
          </div>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{enqConfirmed} of {enquiries.length} enquiries confirmed</p>
        </div>

        {/* Alerts */}
        <div className="card dash-metric-card" style={{ borderColor: overdueReminders.length > 0 ? "var(--color-danger)" : "var(--color-border)", background: overdueReminders.length > 0 ? "#fff8f8" : "var(--color-surface)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-4)" }}>
            <div style={{ width: 38, height: 38, borderRadius: "var(--radius-md)", background: overdueReminders.length > 0 ? "var(--color-danger-bg)" : "var(--color-warning-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: overdueReminders.length > 0 ? "var(--color-danger)" : "var(--color-warning)" }}>
              <AlertTriangle size={18} strokeWidth={1.8} />
            </div>
            <div>
              <p style={{ fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Needs Attention</p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", fontWeight: "var(--font-extrabold)", color: overdueReminders.length > 0 ? "var(--color-danger)" : "var(--color-text-primary)", letterSpacing: "-0.02em", lineHeight: 1 }}>
                {overdueReminders.length}
              </p>
            </div>
          </div>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
            {overdueReminders.length > 0 ? `${overdueReminders.length} overdue follow-up${overdueReminders.length > 1 ? "s" : ""}` : "All follow-ups on track"}
          </p>
        </div>
      </div>

      {/* ── Enquiry breakdown + Booking pipeline ── */}
      <div className="dash-content-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)", marginBottom: "var(--space-5)" }}>

        {/* Enquiry breakdown */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Enquiry Breakdown</h3>
              <p className="card-subtitle">Status distribution</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/enquiries")} style={{ gap: 4 }}>
              View all <ArrowRight size={13} strokeWidth={2} />
            </button>
          </div>
          {enquiries.length === 0 ? (
            <EmptyState icon={MessageSquare} iconColor="#6C63FF" title="No enquiries yet" desc="Add your first enquiry to see stats." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {[
                { label: "New",       count: enqNew,       color: "#6C63FF", bg: "#EEF0FF" },
                { label: "Follow Up", count: enqFollowUp,  color: "#F59E0B", bg: "#FEF3C7" },
                { label: "Confirmed", count: enqConfirmed, color: "#22C55E", bg: "#DCFCE7" },
                { label: "Cancelled", count: enqCancelled, color: "#EF4444", bg: "#FEE2E2" },
              ].map(({ label, count, color, bg }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <span style={{ minWidth: 80, fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)", color: "var(--color-text-secondary)", fontFamily: "var(--font-display)" }}>{label}</span>
                  <MiniBar value={count} max={enquiries.length} color={color} />
                  <span style={{ minWidth: 28, textAlign: "right", fontSize: "var(--text-sm)", fontWeight: "var(--font-bold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>{count}</span>
                  <span style={{ fontSize: "var(--text-xs)", padding: "2px 8px", borderRadius: "var(--radius-full)", background: bg, color, fontWeight: "var(--font-semibold)", minWidth: 40, textAlign: "center" }}>
                    {enquiries.length ? Math.round((count / enquiries.length) * 100) : 0}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Booking pipeline */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Booking Pipeline</h3>
              <p className="card-subtitle">Current trip status</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/bookings")} style={{ gap: 4 }}>
              View all <ArrowRight size={13} strokeWidth={2} />
            </button>
          </div>
          {bookings.length === 0 ? (
            <EmptyState icon={CalendarCheck} iconColor="#00C896" title="No bookings yet" desc="Bookings will appear here." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {[
                { label: "Pending",     count: pendingBookings.length,  color: "#A0A3BD", bg: "#F2F3F8" },
                { label: "Assigned",    count: bookings.filter(b => b.status === BOOKING_STATUS.ASSIGNED).length, color: "#3B82F6", bg: "#DBEAFE" },
                { label: "In Progress", count: bookings.filter(b => b.status === BOOKING_STATUS.IN_PROGRESS).length, color: "#F59E0B", bg: "#FEF3C7" },
                { label: "Completed",   count: completedTrips.length,   color: "#22C55E", bg: "#DCFCE7" },
                { label: "Cancelled",   count: cancelledTrips.length,   color: "#EF4444", bg: "#FEE2E2" },
              ].map(({ label, count, color, bg }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <span style={{ minWidth: 80, fontSize: "var(--text-xs)", fontWeight: "var(--font-semibold)", color: "var(--color-text-secondary)", fontFamily: "var(--font-display)" }}>{label}</span>
                  <MiniBar value={count} max={bookings.length} color={color} />
                  <span style={{ minWidth: 28, textAlign: "right", fontSize: "var(--text-sm)", fontWeight: "var(--font-bold)", color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>{count}</span>
                  <span style={{ fontSize: "var(--text-xs)", padding: "2px 8px", borderRadius: "var(--radius-full)", background: bg, color, fontWeight: "var(--font-semibold)", minWidth: 40, textAlign: "center" }}>
                    {bookings.length ? Math.round((count / bookings.length) * 100) : 0}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Enquiries + Upcoming Trips ── */}
      <div className="dash-content-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)", marginBottom: "var(--space-5)" }}>

        {/* Recent Enquiries */}
        <div className="card">
          <div className="card-header">
            <div><h3 className="card-title">Recent Enquiries</h3><p className="card-subtitle">Latest customer enquiries</p></div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/enquiries")} style={{ gap: 4 }}>View all <ArrowRight size={13} strokeWidth={2} /></button>
          </div>
          {recentEnquiries.length === 0 ? (
            <EmptyState icon={MessageSquare} iconColor="#6C63FF" title="No enquiries yet" desc="New enquiries will appear here." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {recentEnquiries.map((e) => (
                <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: "var(--color-surface-2)", cursor: "pointer" }} onClick={() => navigate("/enquiries")}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <div style={{ width: 32, height: 32, borderRadius: "var(--radius-full)", background: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "var(--font-bold)", fontSize: "var(--text-sm)", fontFamily: "var(--font-display)", flexShrink: 0 }}>
                      {e.customerName?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>{e.customerName}</p>
                      <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{e.pickup} → {e.destination}</p>
                    </div>
                  </div>
                  <span className={`badge badge-${e.status === ENQUIRY_STATUS.NEW ? "primary" : e.status === ENQUIRY_STATUS.CONFIRMED ? "success" : e.status === ENQUIRY_STATUS.FOLLOW_UP ? "warning" : "neutral"}`}>{e.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Trips */}
        <div className="card">
          <div className="card-header">
            <div><h3 className="card-title">Upcoming Trips</h3><p className="card-subtitle">Pending & assigned bookings</p></div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/bookings")} style={{ gap: 4 }}>View all <ArrowRight size={13} strokeWidth={2} /></button>
          </div>
          {upcomingBookings.length === 0 ? (
            <EmptyState icon={Calendar} iconColor="#00C896" title="No upcoming trips" desc="Confirmed bookings will show up here." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {upcomingBookings.map((b) => (
                <div key={b.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: "var(--color-surface-2)", cursor: "pointer" }} onClick={() => navigate("/bookings")}>
                  <div>
                    <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>{b.customerName}</p>
                    <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                      <Clock size={10} strokeWidth={2} />
                      {b.tripDate ? new Date(b.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "—"} · {b.destination}
                    </p>
                  </div>
                  <span className={`badge badge-${b.status === BOOKING_STATUS.ASSIGNED ? "success" : "warning"}`}>{b.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Driver Status + Reminders ── */}
      <div className="dash-content-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)" }}>

        {/* Driver Status */}
        <div className="card">
          <div className="card-header">
            <div><h3 className="card-title">Driver Fleet</h3><p className="card-subtitle">Real-time availability</p></div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/drivers")} style={{ gap: 4 }}>Manage <ArrowRight size={13} strokeWidth={2} /></button>
          </div>
          {/* Fleet summary pills */}
          {drivers.length > 0 && (
            <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
              <span className="badge badge-success">{availableDrivers.length} Available</span>
              <span className="badge badge-warning">{onTripDrivers.length} On Trip</span>
              <span className="badge badge-neutral">{drivers.filter(d => d.status === DRIVER_STATUS.INACTIVE).length} Inactive</span>
            </div>
          )}
          {drivers.length === 0 ? (
            <EmptyState icon={Car} iconColor="#3B82F6" title="No drivers added" desc="Add drivers to track availability." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {drivers.slice(0, 5).map((d) => (
                <div key={d.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: "var(--color-surface-2)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <div style={{ width: 32, height: 32, borderRadius: "var(--radius-full)", background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "var(--font-bold)", fontSize: "var(--text-sm)", fontFamily: "var(--font-display)", flexShrink: 0 }}>
                      {d.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>{d.name}</p>
                      <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{d.vehicleType || "—"}{d.vehicleNumber ? ` · ${d.vehicleNumber}` : ""}</p>
                    </div>
                  </div>
                  <span className={`badge badge-${d.status === DRIVER_STATUS.AVAILABLE ? "success" : d.status === DRIVER_STATUS.ON_TRIP ? "warning" : "neutral"}`}>{d.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reminders */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Follow-up Reminders</h3>
              <p className="card-subtitle">{overdueReminders.length > 0 ? <span style={{ color: "var(--color-danger)", fontWeight: "var(--font-semibold)" }}>{overdueReminders.length} overdue!</span> : "Pending follow-ups"}</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/reminders")} style={{ gap: 4 }}>View all <ArrowRight size={13} strokeWidth={2} /></button>
          </div>
          {todayReminders.length === 0 ? (
            <EmptyState icon={Bell} iconColor="#F59E0B" title="All clear!" desc="No pending follow-ups." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {todayReminders.map((r) => {
                const isOverdue = r.dueDate && new Date(r.dueDate) < new Date();
                return (
                  <div key={r.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: isOverdue ? "#fff8f8" : "var(--color-surface-2)", border: isOverdue ? "1px solid var(--color-danger-bg)" : "1px solid transparent", cursor: "pointer" }} onClick={() => navigate("/reminders")}>
                    <div>
                      <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>{r.title}</p>
                      <p style={{ fontSize: "var(--text-xs)", color: isOverdue ? "var(--color-danger)" : "var(--color-text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                        <Clock size={10} strokeWidth={2} />
                        {r.dueDate ? new Date(r.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "—"}
                        {r.customerName ? ` · ${r.customerName}` : ""}
                      </p>
                    </div>
                    <span className={`badge badge-${isOverdue ? "danger" : "warning"}`}>{isOverdue ? "Overdue" : "Pending"}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import {
  MessageSquare,
  CalendarCheck,
  Car,
  CheckCircle2,
  Plus,
  ArrowRight,
  Bell,
  Calendar,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatCard     from "../../components/cards/StatCard";
import useEnquiries from "../../hooks/useEnquiries";
import useBookings  from "../../hooks/useBookings";
import useDrivers   from "../../hooks/useDrivers";
import useReminders from "../../hooks/useReminders";
import { ENQUIRY_STATUS, BOOKING_STATUS } from "../../utils/constants";
import { formatDate } from "../../utils/formatDate";

const EmptyState = ({ icon: Icon, title, desc, iconColor }) => (
  <div className="empty-state">
    <div
      style={{
        width: "52px",
        height: "52px",
        borderRadius: "var(--radius-lg)",
        background: iconColor ? `${iconColor}12` : "var(--color-surface-2)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: iconColor ?? "var(--color-text-muted)",
        marginBottom: "var(--space-4)",
      }}
    >
      <Icon size={22} strokeWidth={1.5} />
    </div>
    <p className="empty-state-title">{title}</p>
    <p className="empty-state-desc">{desc}</p>
  </div>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const { enquiries, loading: eLoading } = useEnquiries();
  const { bookings,  loading: bLoading } = useBookings();
  const { drivers,   loading: dLoading } = useDrivers();
  const { reminders, loading: rLoading } = useReminders();

  const activeBookings   = bookings.filter((b) => b.status === BOOKING_STATUS.ASSIGNED || b.status === BOOKING_STATUS.IN_PROGRESS);
  const completedTrips   = bookings.filter((b) => b.status === BOOKING_STATUS.COMPLETED);
  const recentEnquiries  = enquiries.slice(0, 5);
  const upcomingBookings = bookings.filter((b) => b.status === BOOKING_STATUS.PENDING || b.status === BOOKING_STATUS.ASSIGNED).slice(0, 5);
  const availableDrivers = drivers.filter((d) => d.status === "Available");
  const todayReminders   = reminders.slice(0, 5);

  const STATS = [
    {
      title: "Total Enquiries",
      value: eLoading ? "—" : enquiries.length.toString(),
      icon: MessageSquare,
      color: "#6C63FF",
      trendLabel: `${enquiries.filter(e => e.status === ENQUIRY_STATUS.NEW).length} new`,
    },
    {
      title: "Active Bookings",
      value: bLoading ? "—" : activeBookings.length.toString(),
      icon: CalendarCheck,
      color: "#00C896",
      trendLabel: `${completedTrips.length} completed`,
    },
    {
      title: "Total Drivers",
      value: dLoading ? "—" : drivers.length.toString(),
      icon: Car,
      color: "#3B82F6",
      trendLabel: `${availableDrivers.length} available`,
    },
    {
      title: "Trips Completed",
      value: bLoading ? "—" : completedTrips.length.toString(),
      icon: CheckCircle2,
      color: "#F59E0B",
      trendLabel: "All time",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Good morning, Admin</h2>
          <p className="page-subtitle">Here's what's happening with DrivEast today.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/enquiries/new")}>
          <Plus size={15} strokeWidth={2.5} />
          New Enquiry
        </button>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
          gap: "var(--space-5)",
          marginBottom: "var(--space-7)",
        }}
      >
        {STATS.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Content Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)" }}>

        {/* Recent Enquiries */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Enquiries</h3>
              <p className="card-subtitle">Latest customer enquiries</p>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ gap: "4px" }}>
              View all <ArrowRight size={13} strokeWidth={2} />
            </button>
          </div>
          {recentEnquiries.length === 0 ? (
            <EmptyState icon={MessageSquare} iconColor="#6C63FF" title="No enquiries yet" desc="New enquiries will appear here." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {recentEnquiries.map((e) => (
                <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: "var(--color-surface-2)" }}>
                  <div>
                    <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>{e.customerName}</p>
                    <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{e.phone} · {formatDate(e.createdAt?.toDate?.())}</p>
                  </div>
                  <span className={`badge badge-${e.status === ENQUIRY_STATUS.NEW ? "primary" : e.status === ENQUIRY_STATUS.CONFIRMED ? "success" : "neutral"}`}>
                    {e.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Trips */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Upcoming Trips</h3>
              <p className="card-subtitle">Confirmed bookings</p>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ gap: "4px" }}>
              View all <ArrowRight size={13} strokeWidth={2} />
            </button>
          </div>
          {upcomingBookings.length === 0 ? (
            <EmptyState icon={Calendar} iconColor="#00C896" title="No upcoming trips" desc="Confirmed bookings will show up here." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {upcomingBookings.map((b) => (
                <div key={b.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: "var(--color-surface-2)" }}>
                  <div>
                    <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>{b.customerName}</p>
                    <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{b.destination} · {formatDate(b.tripDate?.toDate?.())}</p>
                  </div>
                  <span className={`badge badge-${b.status === BOOKING_STATUS.ASSIGNED ? "success" : "warning"}`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Driver Status */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Driver Status</h3>
              <p className="card-subtitle">Real-time availability</p>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ gap: "4px" }}>
              Manage <ArrowRight size={13} strokeWidth={2} />
            </button>
          </div>
          {drivers.length === 0 ? (
            <EmptyState icon={Car} iconColor="#3B82F6" title="No drivers added" desc="Add drivers to track their availability." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {drivers.slice(0, 5).map((d) => (
                <div key={d.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: "var(--color-surface-2)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "var(--radius-full)", background: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "var(--font-bold)", fontSize: "var(--text-sm)", fontFamily: "var(--font-display)" }}>
                      {d.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>{d.name}</p>
                      <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{d.vehicle}</p>
                    </div>
                  </div>
                  <span className={`badge badge-${d.status === "Available" ? "success" : d.status === "On Trip" ? "warning" : "neutral"}`}>
                    {d.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Follow-up Reminders */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Follow-up Reminders</h3>
              <p className="card-subtitle">Pending follow-ups</p>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ gap: "4px" }}>
              View all <ArrowRight size={13} strokeWidth={2} />
            </button>
          </div>
          {todayReminders.length === 0 ? (
            <EmptyState icon={Bell} iconColor="#F59E0B" title="All clear!" desc="No pending follow-ups." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {todayReminders.map((r) => (
                <div key={r.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-3)", borderRadius: "var(--radius-md)", background: "var(--color-surface-2)" }}>
                  <div>
                    <p style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-text-primary)" }}>{r.title}</p>
                    <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{r.customerName} · {formatDate(r.dueDate?.toDate?.())}</p>
                  </div>
                  <span className="badge badge-warning">Pending</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;

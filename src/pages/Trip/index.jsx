import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getDocument } from "../../firebase/firestore";
import {
  MapPin, Calendar, Clock, Car, User,
  Phone, CheckCircle2, AlertCircle,
} from "lucide-react";
import logo from "../../assets/logo.png";
import "./trip.css";

const TripPage = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    getDocument("bookings", id).then((data) => {
      if (data) setBooking(data);
      else setNotFound(true);
      setLoading(false);
    });
  }, [id]);

  if (loading) return (
    <div className="trip-loading">
      <span className="spinner" />
    </div>
  );

  if (notFound) return (
    <div className="trip-loading">
      <AlertCircle size={40} strokeWidth={1.5} style={{ color: "var(--color-danger)", marginBottom: "var(--space-4)" }} />
      <p style={{ fontFamily: "var(--font-display)", fontWeight: "var(--font-semibold)", color: "var(--color-text-secondary)" }}>Trip not found</p>
    </div>
  );

  const statusColor = {
    "Pending":     "#A0A3BD",
    "Assigned":    "#3B82F6",
    "In Progress": "#F59E0B",
    "Completed":   "#22C55E",
    "Cancelled":   "#EF4444",
  }[booking.status] || "#A0A3BD";

  const formatDate = (d) => d
    ? new Date(d).toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })
    : "—";

  return (
    <div className="trip-root">
      {/* Header */}
      <div className="trip-header">
        <img src={logo} alt="Driveast" className="trip-logo" />
        <div>
          <p className="trip-brand">Driveast</p>
          <p className="trip-tagline">Let's Travel Northeast</p>
        </div>
      </div>

      {/* Status banner */}
      <div className="trip-status-banner" style={{ background: `${statusColor}18`, borderColor: `${statusColor}40` }}>
        <span className="trip-status-dot" style={{ background: statusColor }} />
        <span className="trip-status-text" style={{ color: statusColor }}>
          {booking.status}
        </span>
      </div>

      {/* Customer greeting */}
      <div className="trip-greeting">
        <h1 className="trip-greeting-name">Hi, {booking.customerName}! 👋</h1>
        <p className="trip-greeting-sub">Here are your trip details from Driveast.</p>
      </div>

      {/* Route card */}
      <div className="trip-card">
        <div className="trip-card-title">Trip Route</div>
        <div className="trip-route">
          <div className="trip-route-point">
            <div className="trip-route-dot pickup" />
            <div>
              <p className="trip-route-label">Pickup</p>
              <p className="trip-route-place">{booking.pickup}</p>
            </div>
          </div>
          <div className="trip-route-line" />
          <div className="trip-route-point">
            <div className="trip-route-dot destination" />
            <div>
              <p className="trip-route-label">Destination</p>
              <p className="trip-route-place">{booking.destination}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trip details */}
      <div className="trip-card">
        <div className="trip-card-title">Trip Details</div>
        <div className="trip-details-grid">
          <div className="trip-detail-row">
            <Calendar size={15} strokeWidth={2} className="trip-detail-icon" />
            <div>
              <p className="trip-detail-label">Date</p>
              <p className="trip-detail-val">{formatDate(booking.tripDate)}</p>
            </div>
          </div>
          {booking.tripTime && (
            <div className="trip-detail-row">
              <Clock size={15} strokeWidth={2} className="trip-detail-icon" />
              <div>
                <p className="trip-detail-label">Time</p>
                <p className="trip-detail-val">{booking.tripTime}</p>
              </div>
            </div>
          )}
          <div className="trip-detail-row">
            <Car size={15} strokeWidth={2} className="trip-detail-icon" />
            <div>
              <p className="trip-detail-label">Vehicle</p>
              <p className="trip-detail-val">{booking.vehicleType || "—"} · {booking.passengers || 1} passengers</p>
            </div>
          </div>
          {booking.fare && (
            <div className="trip-detail-row">
              <CheckCircle2 size={15} strokeWidth={2} className="trip-detail-icon" />
              <div>
                <p className="trip-detail-label">Fare</p>
                <p className="trip-detail-val">₹{Number(booking.fare).toLocaleString("en-IN")}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Driver card — only show if assigned */}
      {booking.driverName && (
        <div className="trip-card trip-driver-card">
          <div className="trip-card-title">Your Driver</div>
          <div className="trip-driver">
            <div className="trip-driver-avatar">
              {booking.driverName?.[0]?.toUpperCase()}
            </div>
            <div className="trip-driver-info">
              <p className="trip-driver-name">{booking.driverName}</p>
              {booking.vehicleNumber && (
                <p className="trip-driver-vehicle">
                  <Car size={12} strokeWidth={2} />
                  {booking.vehicleType} · {booking.vehicleNumber}
                </p>
              )}
            </div>
            {booking.driverPhone && (
              <a
                href={`tel:${booking.driverPhone}`}
                className="trip-call-btn"
                aria-label="Call driver"
              >
                <Phone size={16} strokeWidth={2} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Notes */}
      {booking.notes && (
        <div className="trip-card">
          <div className="trip-card-title">Special Instructions</div>
          <p className="trip-notes">{booking.notes}</p>
        </div>
      )}

      {/* Contact agency */}
      <div className="trip-footer">
        <p className="trip-footer-text">Need help? Contact Driveast</p>
        <a
          href={`https://wa.me/?text=Hi, I need help with my trip booking.`}
          target="_blank"
          rel="noopener noreferrer"
          className="trip-wa-btn"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Chat on WhatsApp
        </a>
        <p className="trip-footer-brand">© Driveast · Let's Travel Northeast</p>
      </div>
    </div>
  );
};

export default TripPage;

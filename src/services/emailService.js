import emailjs from "@emailjs/browser";

/**
 * EmailJS Configuration
 * 
 * SETUP STEPS (free, 200 emails/month):
 * 1. Go to https://www.emailjs.com and create a free account
 * 2. Add an Email Service (Gmail recommended) → copy Service ID
 * 3. Create an Email Template → copy Template ID
 * 4. Go to Account → copy Public Key
 * 5. Add all three to your .env file
 * 
 * Template variables to use in EmailJS dashboard:
 * {{to_email}}       - Customer email
 * {{to_name}}        - Customer name
 * {{pickup}}         - Pickup location
 * {{destination}}    - Destination
 * {{trip_date}}      - Trip date
 * {{trip_time}}      - Trip time
 * {{vehicle_type}}   - Vehicle type
 * {{vehicle_number}} - Vehicle number
 * {{driver_name}}    - Driver name
 * {{driver_phone}}   - Driver phone
 * {{passengers}}     - Number of passengers
 * {{fare}}           - Trip fare
 * {{notes}}          - Special instructions
 * {{trip_link}}      - Public trip page link
 * {{agency_name}}    - Agency name
 */

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID  || "";
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "";
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY  || "";

export const isEmailConfigured = () =>
  Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

/**
 * Send trip confirmation email to customer
 */
export const sendTripEmail = async (booking) => {
  if (!isEmailConfigured()) {
    throw new Error("EmailJS not configured. Please add VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY to your .env file.");
  }

  if (!booking.customerEmail) {
    throw new Error("Customer email address is required.");
  }

  const tripLink = `${import.meta.env.VITE_APP_URL || window.location.origin}/trip/${booking.id}`;

  const templateParams = {
    to_email:       booking.customerEmail,
    to_name:        booking.customerName || "Customer",
    pickup:         booking.pickup || "—",
    destination:    booking.destination || "—",
    trip_date:      booking.tripDate
      ? new Date(booking.tripDate).toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })
      : "—",
    trip_time:      booking.tripTime || "—",
    vehicle_type:   booking.vehicleType || "—",
    vehicle_number: booking.vehicleNumber || "—",
    driver_name:    booking.driverName || "Will be assigned soon",
    driver_phone:   booking.driverPhone || "—",
    passengers:     String(booking.passengers || 1),
    fare:           booking.fare ? `₹${Number(booking.fare).toLocaleString("en-IN")}` : "—",
    notes:          booking.notes || "None",
    trip_link:      tripLink,
    agency_name:    "Driveast",
  };

  return emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
};

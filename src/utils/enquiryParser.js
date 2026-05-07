/**
 * DRIVEAST — Smart Enquiry Text Parser v2
 * Pure JavaScript — no AI, no API calls
 */

// ── Vehicle keywords ──────────────────────────────────────────
const VEHICLE_MAP = {
  "innova crysta":  "Innova",
  "innova":         "Innova",
  "tempo traveller":"Tempo Traveller",
  "tempo":          "Tempo Traveller",
  "traveller":      "Tempo Traveller",
  "swift dzire":    "Sedan",
  "swift dezire":   "Sedan",
  "swift desire":   "Sedan",
  "swift":          "Sedan",
  "dzire":          "Sedan",
  "dezire":         "Sedan",
  "desire":         "Sedan",
  "etios":          "Sedan",
  "sedan":          "Sedan",
  "suv":            "SUV",
  "bolero":         "SUV",
  "scorpio":        "SUV",
  "ertiga":         "SUV",
  "xuv":            "SUV",
  "fortuner":       "SUV",
  "bus":            "Bus",
  "mini bus":       "Bus",
  "cab":            "Sedan",
  "taxi":           "Sedan",
};

// ── Trip type keywords ────────────────────────────────────────
const TRIP_TYPE_MAP = {
  "round trip":   "Round Trip",
  "return":       "Round Trip",
  "both side":    "Round Trip",
  "both ways":    "Round Trip",
  "one way":      "One Way",
  "oneway":       "One Way",
  "one-way":      "One Way",
  "multi day":    "Multi-Day",
  "multi-day":    "Multi-Day",
  "multiday":     "Multi-Day",
  "multiple day": "Multi-Day",
  "1 week":       "Multi-Day",
  "2 week":       "Multi-Day",
  "one week":     "Multi-Day",
  "two week":     "Multi-Day",
  "week":         "Multi-Day",
  "days trip":    "Multi-Day",
  "day trip":     "Multi-Day",
  "local":        "Local",
  "city":         "Local",
};

// ── Source keywords ───────────────────────────────────────────
const SOURCE_MAP = {
  "whatsapp": "WhatsApp",
  "wp":       "WhatsApp",
  "wa":       "WhatsApp",
  "website":  "Website",
  "web":      "Website",
  "referral": "Referral",
  "referred": "Referral",
  "walk in":  "Walk-in",
  "walkin":   "Walk-in",
  "walk-in":  "Walk-in",
  "call":     "Direct Call",
  "phone":    "Direct Call",
  "direct":   "Direct Call",
};

// ── Month names ───────────────────────────────────────────────
const MONTHS = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const MONTH_ABBRS = Object.keys(MONTHS);

const DAY_NAMES = {
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
};

// Noise words to strip before parsing route
const NOISE_WORDS = [
  "need", "needs", "want", "wants", "require", "requires",
  "book", "booking", "please", "kindly", "urgently",
  "a", "an", "the", "for", "with", "and",
];

// ── Helpers ───────────────────────────────────────────────────
const toYMD = (date) => date.toISOString().split("T")[0];

const capitalize = (str) =>
  str.trim().replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Normalize text: add spaces around "8may" → "8 may",
 * "15june" → "15 june", "9am" → "9 am" etc.
 */
const normalizeText = (text) => {
  return text
    // "8may" → "8 may", "15june" → "15 june"
    .replace(/(\d{1,2})(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/gi, "$1 $2")
    // "may8" → "may 8"
    .replace(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(\d{1,2})/gi, "$1 $2")
    // "9am" → "9 am", "9pm" → "9 pm"
    .replace(/(\d)(am|pm)/gi, "$1 $2");
};

const parseDate = (text) => {
  const lower = normalizeText(text).toLowerCase();
  const today = new Date();

  if (/\btoday\b/.test(lower)) return toYMD(today);

  if (/\btomorrow\b/.test(lower)) {
    const d = new Date(today); d.setDate(d.getDate() + 1); return toYMD(d);
  }

  if (/day after tomorrow/.test(lower)) {
    const d = new Date(today); d.setDate(d.getDate() + 2); return toYMD(d);
  }

  // "next monday" / "this friday"
  const dayMatch = lower.match(
    /(?:next|this)\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|wed|thu|fri|sat)/
  );
  if (dayMatch) {
    const target = DAY_NAMES[dayMatch[1]];
    const d = new Date(today);
    const diff = (target - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return toYMD(d);
  }

  // bare day name
  const bareDay = lower.match(
    /\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|wed|thu|fri|sat)\b/
  );
  if (bareDay) {
    const target = DAY_NAMES[bareDay[1]];
    const d = new Date(today);
    const diff = (target - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return toYMD(d);
  }

  // "15th June" / "15 June" / "15 June 2025"
  const monthNames = MONTH_ABBRS.join("|");
  const re1 = new RegExp(
    `(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthNames})(?:uary|ruary|ch|il|e|y|ust|ember|ober|tember)?(?:\\s+(\\d{4}))?`,
    "i"
  );
  const m1 = lower.match(re1);
  if (m1) {
    const day   = parseInt(m1[1]);
    const mKey  = m1[2].toLowerCase().slice(0, 3);
    const month = MONTHS[mKey];
    const year  = m1[3] ? parseInt(m1[3]) : today.getFullYear();
    const d = new Date(year, month, day);
    if (d < today && !m1[3]) d.setFullYear(d.getFullYear() + 1);
    return toYMD(d);
  }

  // "June 15" / "June 15 2025"
  const re2 = new RegExp(
    `(${monthNames})(?:uary|ruary|ch|il|e|y|ust|ember|ober|tember)?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:\\s+(\\d{4}))?`,
    "i"
  );
  const m2 = lower.match(re2);
  if (m2) {
    const mKey  = m2[1].toLowerCase().slice(0, 3);
    const month = MONTHS[mKey];
    const day   = parseInt(m2[2]);
    const year  = m2[3] ? parseInt(m2[3]) : today.getFullYear();
    const d = new Date(year, month, day);
    if (d < today && !m2[3]) d.setFullYear(d.getFullYear() + 1);
    return toYMD(d);
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const m3 = lower.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
  if (m3) {
    const day   = parseInt(m3[1]);
    const month = parseInt(m3[2]) - 1;
    const year  = m3[3]
      ? (m3[3].length === 2 ? 2000 + parseInt(m3[3]) : parseInt(m3[3]))
      : today.getFullYear();
    return toYMD(new Date(year, month, day));
  }

  return null;
};

const parseTime = (text) => {
  const lower = normalizeText(text).toLowerCase();
  const match = lower.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/);
  if (!match) {
    // 24h format
    const h24 = lower.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    if (h24) return `${h24[1].padStart(2,"0")}:${h24[2]}`;
    return null;
  }
  let hours  = parseInt(match[1]);
  const mins = match[2] ? parseInt(match[2]) : 0;
  const ampm = match[3];
  if (ampm === "pm" && hours < 12) hours += 12;
  if (ampm === "am" && hours === 12) hours = 0;
  return `${String(hours).padStart(2,"0")}:${String(mins).padStart(2,"0")}`;
};

const parsePhone = (text) => {
  const match = text.match(/(?:\+91|91|0)?[\s\-]?([6-9]\d{9})/);
  return match ? match[0].replace(/[\s\-]/g, "") : null;
};

const parsePassengers = (text) => {
  const lower = text.toLowerCase();
  const m = lower.match(/(\d+)\s*(?:passenger|pax|people|person|member|head|seat|travell)/);
  if (m) return parseInt(m[1]);
  const pm = lower.match(/(?:party|group)\s+of\s+(\d+)/);
  if (pm) return parseInt(pm[1]);
  return 1;
};

const parseFare = (text) => {
  const m = text.match(/(?:₹|rs\.?|inr|fare\s*[:\-]?\s*)[\s]?(\d+(?:,\d+)*(?:\.\d+)?)/i);
  if (m) return parseFloat(m[1].replace(/,/g, ""));
  return null;
};

/**
 * Parse full name — handles "Binud Panging", "Rahul Sharma" etc.
 * Looks for 1-3 capitalized words that aren't location/noise words.
 */
const parseName = (text) => {
  // Explicit label
  const labeled = text.match(
    /(?:name|customer|client|passenger)\s*[:\-]?\s*([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+){0,2})/
  );
  if (labeled) return labeled[1].trim();

  // Remove vehicle names so they don't get picked as name
  const vehiclePattern = Object.keys(VEHICLE_MAP)
    .sort((a, b) => b.length - a.length)
    .map((v) => v.replace(/\s+/g, "\\s+"))
    .join("|");
  const cleaned = text.replace(new RegExp(vehiclePattern, "gi"), " ");

  // Find first sequence of Title Case words (1-3 words)
  const SKIP = new Set([
    "from", "to", "pickup", "drop", "via", "airport", "station",
    "bus", "need", "needs", "want", "wants", "book", "trip",
    "for", "and", "the", "a", "an", "in", "on", "at",
    "dibrugarh", "guwahati", "shillong", "arunachal", "jorhat",
    "tezpur", "silchar", "kaziranga", "itanagar",
  ]);

  const words = cleaned.split(/\s+/);
  const nameWords = [];

  for (const word of words) {
    const clean = word.replace(/[^a-zA-Z]/g, "");
    if (
      /^[A-Z][a-z]{1,}$/.test(clean) &&
      !SKIP.has(clean.toLowerCase()) &&
      clean.length > 1
    ) {
      nameWords.push(clean);
      if (nameWords.length === 3) break;
    } else if (nameWords.length > 0 && !/^[A-Z]/.test(clean)) {
      break;
    }
  }

  return nameWords.length > 0 ? nameWords.join(" ") : null;
};

/**
 * Parse route — strips noise words before matching
 */
const parseRoute = (text) => {
  // Remove vehicle names first so they don't pollute route
  const vehiclePattern = Object.keys(VEHICLE_MAP)
    .sort((a, b) => b.length - a.length)
    .map((v) => v.replace(/\s+/g, "\\s+"))
    .join("|");

  let clean = text
    .replace(new RegExp(vehiclePattern, "gi"), " __VEH__ ")
    .replace(/\b(need|needs|want|wants|require|requires|book|booking)\b/gi, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

  const lower = clean.toLowerCase();

  // "from X to Y"
  const fromTo = lower.match(
    /from\s+([a-z][a-z\s]+?)\s+to\s+([a-z][a-z\s]+?)(?:\s+on|\s+at|\s+for|\s+trip|\s+\d|,|$)/
  );
  if (fromTo) {
    return {
      pickup:      capitalize(fromTo[1].trim()),
      destination: capitalize(fromTo[2].trim()),
    };
  }

  // "pickup: X" and "drop/destination: Y"
  const pickupM = lower.match(
    /(?:pickup|pick up|pick-up)\s*[:\-]?\s*([a-z][a-z\s,]+?)(?:\s+to|\s+drop|,|$)/
  );
  const dropM = lower.match(
    /(?:drop|destination|going to|to)\s*[:\-]?\s*([a-z][a-z\s,]+?)(?:\s+on|\s+at|\s+for|,|$)/
  );

  return {
    pickup:      pickupM ? capitalize(pickupM[1].trim()) : null,
    destination: dropM   ? capitalize(dropM[1].trim())   : null,
  };
};

const findInMap = (text, map) => {
  const lower = normalizeText(text).toLowerCase();
  const keys  = Object.keys(map).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (lower.includes(key)) return map[key];
  }
  return null;
};

// ── Duration → Multi-Day ─────────────────────────────────────
const parseDuration = (text) => {
  const lower = text.toLowerCase();
  // "1 week", "2 weeks", "7 days", "one week"
  if (/\d+\s*week|\bone\s+week\b|\btwo\s+week\b/.test(lower)) return "Multi-Day";
  if (/\d+\s*days?\s*trip/.test(lower)) return "Multi-Day";
  return null;
};

// ── Main Parser ───────────────────────────────────────────────
export const parseEnquiryText = (text) => {
  if (!text?.trim()) return null;

  const normalized = normalizeText(text);

  const phone        = parsePhone(normalized);
  const tripDate     = parseDate(normalized);
  const tripTime     = parseTime(normalized);
  const passengers   = parsePassengers(normalized);
  const fare         = parseFare(normalized);
  const vehicleType  = findInMap(normalized, VEHICLE_MAP);
  const tripTypeDur  = parseDuration(normalized);
  const tripType     = tripTypeDur || findInMap(normalized, TRIP_TYPE_MAP) || "One Way";
  const source       = findInMap(normalized, SOURCE_MAP) || "Direct Call";
  const { pickup, destination } = parseRoute(normalized);
  const customerName = parseName(text); // use original for name (case matters)

  const notesMatch = text.match(/(?:note|notes|remark|remarks|special|instruction)\s*[:\-]\s*(.+)/i);
  const notes = notesMatch ? notesMatch[1].trim() : null;

  return {
    customerName:   customerName || "",
    phone:          phone || "",
    alternatePhone: "",
    pickup:         pickup || "",
    destination:    destination || "",
    tripDate:       tripDate || "",
    tripTime:       tripTime || "",
    passengers,
    tripType,
    vehicleType:    vehicleType || "",
    estimatedFare:  fare,
    source,
    notes:          notes || "",
    status:         "New",
  };
};

// ── Confidence score ──────────────────────────────────────────
export const getParseConfidence = (parsed) => {
  if (!parsed) return 0;
  const checks = [
    { field: parsed.customerName, weight: 20 },
    { field: parsed.phone,        weight: 15 },
    { field: parsed.pickup,       weight: 20 },
    { field: parsed.destination,  weight: 20 },
    { field: parsed.tripDate,     weight: 15 },
    { field: parsed.vehicleType,  weight: 10 },
  ];
  return checks.reduce((sum, c) => sum + (c.field ? c.weight : 0), 0);
};

import { useState, useRef, useEffect } from "react";
import {
  Send, Plus, Trash2, MessageSquare,
  Sparkles, Clock, CheckCircle2, XCircle,
  User, Phone, MapPin, Calendar, Car, Zap,
} from "lucide-react";
import { parseEnquiryText, getParseConfidence } from "../../utils/enquiryParser";
import { addEnquiry } from "../../services/enquiryService";
import "./chat.css";

/* ── Detect enquiry intent ── */
const ENQUIRY_TRIGGERS = [
  "add", "new enquiry", "enquiry", "booking", "book", "trip",
  "customer", "pickup", "drop", "from", "to", "wants to go",
  "going to", "travel", "passenger", "cab", "taxi", "vehicle",
  "fare", "pax", "people", "route",
];
const isEnquiryIntent = (text) =>
  ENQUIRY_TRIGGERS.some((t) => text.toLowerCase().includes(t));

/* ── Smart reply for non-enquiry messages ── */
const getSmartReply = (text) => {
  const lower = text.toLowerCase();
  if (/hi|hello|hey/.test(lower))
    return "Hello! I'm your Driveast assistant. Describe a customer trip and I'll extract all the details instantly — no forms needed.";
  if (/help/.test(lower))
    return `Here's what you can type:\n\n• "Rahul from Guwahati to Shillong, SUV, 4 pax, 15th June"\n• "Priya Sharma +91 98765 43210, pickup Dibrugarh airport, drop Jorhat, tomorrow 9am"\n• "Customer wants Innova, Silchar to Guwahati, Sunday, 6 people, ₹4500"\n\nI'll extract name, phone, route, date, vehicle and save it directly.`;
  if (/how/.test(lower))
    return "Just type the trip details naturally — name, route, date, vehicle, passengers. I'll parse it and show you a confirmation card before saving.";
  if (/thank/.test(lower))
    return "You're welcome! Type another trip whenever you're ready.";
  return "I didn't catch that. Try describing a customer trip — like \"Rahul from Guwahati to Shillong, SUV, 4 pax, 15th June\" — and I'll extract all the details.";
};

/* ── Confidence color ── */
const confidenceColor = (score) => {
  if (score >= 80) return "var(--color-success)";
  if (score >= 50) return "var(--color-warning)";
  return "var(--color-danger)";
};

/* ── Confirm Card ── */
const EnquiryConfirmCard = ({ data, confidence, onConfirm, onEdit, onDiscard, saving }) => (
  <div className="chat-confirm-card">
    <div className="chat-confirm-header">
      <div className="chat-confirm-icon">
        <Zap size={14} strokeWidth={2} />
      </div>
      <div style={{ flex: 1 }}>
        <p className="chat-confirm-title">Enquiry Extracted</p>
        <p className="chat-confirm-sub">Review and confirm to save</p>
      </div>
      {/* Confidence badge */}
      <div style={{
        padding: "3px 10px",
        borderRadius: "var(--radius-full)",
        background: `${confidenceColor(confidence)}18`,
        color: confidenceColor(confidence),
        fontSize: "var(--text-xs)",
        fontWeight: "var(--font-bold)",
        fontFamily: "var(--font-display)",
      }}>
        {confidence}% match
      </div>
    </div>

    <div className="chat-confirm-grid">
      {[
        { icon: <User size={12} strokeWidth={2} />,     key: "Customer", val: data.customerName },
        { icon: <Phone size={12} strokeWidth={2} />,    key: "Phone",    val: data.phone },
        { icon: <MapPin size={12} strokeWidth={2} style={{ color: "var(--color-success)" }} />, key: "From", val: data.pickup },
        { icon: <MapPin size={12} strokeWidth={2} style={{ color: "var(--color-danger)" }} />,  key: "To",   val: data.destination },
        { icon: <Calendar size={12} strokeWidth={2} />, key: "Date",
          val: data.tripDate
            ? new Date(data.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
              + (data.tripTime ? ` · ${data.tripTime}` : "")
            : null },
        { icon: <Car size={12} strokeWidth={2} />,      key: "Vehicle",
          val: [data.vehicleType || "Any", `${data.passengers} pax`, data.tripType].filter(Boolean).join(" · ") },
        ...(data.estimatedFare ? [{ icon: null, key: "Fare", val: `₹${Number(data.estimatedFare).toLocaleString("en-IN")}` }] : []),
        ...(data.notes ? [{ icon: null, key: "Notes", val: data.notes }] : []),
      ].map(({ icon, key, val }) => (
        <div className="chat-confirm-row" key={key}>
          <span style={{ width: 14, flexShrink: 0 }}>{icon}</span>
          <span className="chat-confirm-key">{key}</span>
          <span className={`chat-confirm-val${!val ? " chat-confirm-empty" : ""}`}>
            {val || "Not found"}
          </span>
        </div>
      ))}
    </div>

    {confidence < 60 && (
      <div className="chat-confirm-warning">
        ⚠️ Some details couldn't be extracted. You can edit in the form before saving.
      </div>
    )}

    <div className="chat-confirm-actions">
      <button className="chat-confirm-btn discard" onClick={onDiscard} disabled={saving}>
        <XCircle size={13} strokeWidth={2} /> Discard
      </button>
      <button className="chat-confirm-btn edit" onClick={onEdit} disabled={saving}>
        Edit in Form
      </button>
      <button className="chat-confirm-btn confirm" onClick={onConfirm} disabled={saving}>
        {saving
          ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2, borderTopColor: "#fff" }} />
          : <><CheckCircle2 size={13} strokeWidth={2} /> Save Enquiry</>}
      </button>
    </div>
  </div>
);

/* ── Suggestions ── */
const SUGGESTIONS = [
  "Rahul from Guwahati to Shillong, SUV, 4 pax, 15th June",
  "Priya Sharma +91 98765 43210, pickup Dibrugarh airport, drop Jorhat, tomorrow 9am",
  "Customer wants Innova, Silchar to Guwahati, Sunday, 6 people, ₹4500",
  "Round trip booking: Amit, Tezpur to Kaziranga, 20th June, Sedan, 2 passengers",
];

const MOCK_HISTORY = [
  { id: 1, title: "Rahul - Guwahati to Shillong", time: "2h ago" },
  { id: 2, title: "Priya - Dibrugarh to Jorhat",  time: "Yesterday" },
  { id: 3, title: "Amit - Tezpur to Kaziranga",   time: "2 days ago" },
];

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════ */
const Chat = () => {
  const [messages, setMessages]           = useState([]);
  const [input, setInput]                 = useState("");
  const [activeHistory, setActiveHistory] = useState(null);
  const [processing, setProcessing]       = useState(false);
  const [historyOpen, setHistoryOpen]     = useState(false);
  const bottomRef   = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* Auto-resize textarea */
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [input]);

  const addMsg = (role, text, extra = {}) =>
    setMessages((prev) => [...prev, { id: Date.now() + Math.random(), role, text, ...extra }]);

  const handleSend = (text) => {
    const msg = (text ?? input).trim();
    if (!msg || processing) return;
    setInput("");
    setProcessing(true);

    // Add user message
    setMessages((prev) => [...prev, { id: Date.now(), role: "user", text: msg }]);

    // Simulate a tiny "thinking" delay (100ms) — feels natural
    setTimeout(() => {
      if (isEnquiryIntent(msg)) {
        const parsed     = parseEnquiryText(msg);
        const confidence = getParseConfidence(parsed);

        setMessages((prev) => [...prev, {
          id:          Date.now(),
          role:        "assistant",
          text:        `Got it! I've extracted the trip details from your message:`,
          confirmData: parsed,
          confidence,
        }]);
      } else {
        setMessages((prev) => [...prev, {
          id:   Date.now(),
          role: "assistant",
          text: getSmartReply(msg),
        }]);
      }
      setProcessing(false);
    }, 120);
  };

  const handleConfirm = async (msgId, data) => {
    setMessages((prev) => prev.map((m) => m.id === msgId ? { ...m, saving: true } : m));
    try {
      await addEnquiry({
        ...data,
        passengers:    parseInt(data.passengers, 10) || 1,
        estimatedFare: data.estimatedFare ? parseFloat(data.estimatedFare) : null,
      });
      setMessages((prev) => prev.map((m) =>
        m.id === msgId ? {
          ...m, saving: false, confirmData: null,
          text: `✅ Enquiry for **${data.customerName || "customer"}** saved! ${data.pickup} → ${data.destination}${data.tripDate ? ` on ${new Date(data.tripDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}` : ""}.`,
        } : m
      ));
    } catch (err) {
      setMessages((prev) => prev.map((m) =>
        m.id === msgId ? { ...m, saving: false, text: "❌ Failed to save. Please try again." } : m
      ));
    }
  };

  const handleDiscard = (msgId) =>
    setMessages((prev) => prev.map((m) =>
      m.id === msgId ? { ...m, confirmData: null, text: "Discarded. Type another trip whenever you're ready." } : m
    ));

  const handleEditInForm = (data) => {
    sessionStorage.setItem("prefillEnquiry", JSON.stringify(data));
    window.location.href = "/enquiries/new";
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const isEmptyChat = messages.length === 0;

  return (
    <div className="chat-layout">

      {/* ── Mobile history overlay ── */}
      {historyOpen && (
        <div
          className="chat-history-overlay"
          onClick={() => setHistoryOpen(false)}
        />
      )}

      {/* ── History ── */}
      <aside className={`chat-history${historyOpen ? " chat-history-open" : ""}`}>
        <div className="chat-history-header">
          <span className="chat-history-title">Conversations</span>
          <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
            <button className="chat-new-btn" onClick={() => { setMessages([]); setActiveHistory(null); setHistoryOpen(false); }}>
              <Plus size={14} strokeWidth={2.5} /> New
            </button>
            {/* Close button — mobile only */}
            <button
              className="chat-history-close-btn"
              onClick={() => setHistoryOpen(false)}
              aria-label="Close conversations"
            >
              <XCircle size={16} strokeWidth={1.8} />
            </button>
          </div>
        </div>
        <div className="chat-history-list">
          {MOCK_HISTORY.map((h) => (
            <button
              key={h.id}
              className={`chat-history-item${activeHistory === h.id ? " active" : ""}`}
              onClick={() => { setActiveHistory(h.id); setHistoryOpen(false); }}
            >
              <MessageSquare size={13} strokeWidth={1.8} className="chat-history-icon" />
              <div className="chat-history-item-body">
                <span className="chat-history-item-title">{h.title}</span>
                <span className="chat-history-item-time"><Clock size={10} strokeWidth={2} />{h.time}</span>
              </div>
              <button className="chat-history-delete" onClick={(e) => e.stopPropagation()} aria-label="Delete">
                <Trash2 size={12} strokeWidth={1.8} />
              </button>
            </button>
          ))}
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="chat-main">
        {/* Mobile top bar */}
        <div className="chat-mobile-bar">
          <button
            className="chat-history-toggle-btn"
            onClick={() => setHistoryOpen(true)}
            aria-label="Open conversations"
          >
            <MessageSquare size={15} strokeWidth={1.8} />
            <span>Conversations</span>
          </button>
          <button
            className="chat-new-btn"
            onClick={() => { setMessages([]); setActiveHistory(null); }}
          >
            <Plus size={14} strokeWidth={2.5} /> New
          </button>
        </div>

        <div className="chat-messages">
          {isEmptyChat ? (
            <div className="chat-empty">
              <div className="chat-empty-orb">
                <Zap size={28} strokeWidth={1.5} />
              </div>
              <h2 className="chat-empty-title">Add enquiries by just typing</h2>
              <p className="chat-empty-sub">
                Ask me anything or just describe a customer trip — I'll take care of the rest.
              </p>
              {/* ── Example only ── */}
              <div className="chat-example-hint">
                <span className="chat-example-label">Try this</span>
                <p
                  className="chat-example-text"
                  onClick={() => setInput("Rahul Sharma from Guwahati to Shillong, Innova, 4 pax, 15th June, 1 week, ₹8500, +91 98765 43210")}
                  title="Click to use this example"
                >
                  "Rahul Sharma from Guwahati to Shillong, Innova, 4 pax, 15th June, 1 week, ₹8500, +91 98765 43210"
                </p>
              </div>

              {/* Quick chips */}
              <div className="chat-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="chat-suggestion-chip" onClick={() => handleSend(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="chat-thread">
              {messages.map((m) => (
                <div key={m.id} className={`chat-bubble-wrap ${m.role}`}>
                  {m.role === "assistant" && (
                    <div className="chat-avatar-bot">
                      <Zap size={13} strokeWidth={2} />
                    </div>
                  )}
                  <div className="chat-bubble-col">
                    {m.text && (
                      <div className={`chat-bubble ${m.role}`}>
                        {m.text}
                      </div>
                    )}
                    {m.confirmData && (
                      <EnquiryConfirmCard
                        data={m.confirmData}
                        confidence={m.confidence}
                        saving={m.saving}
                        onConfirm={() => handleConfirm(m.id, m.confirmData)}
                        onDiscard={() => handleDiscard(m.id)}
                        onEdit={() => handleEditInForm(m.confirmData)}
                      />
                    )}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="chat-input-area">
          <div className="chat-input-box">
            <textarea
              ref={textareaRef}
              className="chat-input"
              placeholder='e.g. "Rahul from Guwahati to Shillong, SUV, 4 pax, 15th June, ₹3500"'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
            />
            <button
              className={`chat-send-btn${input.trim() ? " active" : ""}`}
              onClick={() => handleSend()}
              aria-label="Send"
              disabled={!input.trim()}
            >
              <Send size={15} strokeWidth={2} />
            </button>
          </div>
          <p className="chat-input-hint">
            <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new line · Powered By Binud.Ai
          </p>
        </div>
      </div>
    </div>
  );
};

export default Chat;

import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error("❌ VITE_GEMINI_API_KEY is missing from .env");
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Parse a natural language enquiry message into structured data.
 * Returns a JSON object with enquiry fields.
 */
export const parseEnquiryFromText = async (userText) => {
  const today = new Date().toISOString().split("T")[0];

  const prompt = `
You are a data extraction assistant for DrivEast, a taxi booking agency in Northeast India.

Extract enquiry details from the user's message and return ONLY a valid JSON object.
Today's date is ${today}.

Fields to extract:
- customerName (string)
- phone (string, include country code if mentioned)
- alternatePhone (string or null)
- pickup (string - pickup location)
- destination (string - drop location)
- tripDate (string - format YYYY-MM-DD, infer from relative terms like "tomorrow", "next Monday")
- tripTime (string - format HH:MM in 24h, or null)
- tripType (one of: "One Way", "Round Trip", "Multi-Day", "Local")
- vehicleType (one of: "Sedan", "SUV", "Innova", "Tempo Traveller", "Bus", "Any", or null)
- passengers (number, default 1)
- estimatedFare (number or null)
- source (one of: "Direct Call", "WhatsApp", "Website", "Referral", "Walk-in", "Other")
- notes (string - any extra info, or null)
- status (always "New")

Rules:
- If a field is not mentioned, use null or sensible defaults.
- For tripDate, if only a day name is given (e.g. "Sunday"), pick the next upcoming one.
- Return ONLY the JSON object, no explanation, no markdown, no code block.

User message: "${userText}"
`;

  const result = await model.generateContent(prompt);
  const text   = result.response.text().trim();

  // Strip markdown code fences if model wraps in them
  const clean = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();

  return JSON.parse(clean);
};

/**
 * Send a general chat message and get a response.
 * Keeps context of the conversation.
 */
export const chatWithAssistant = async (history, userMessage) => {
  const systemContext = `
You are DrivEast AI Assistant — a smart operations assistant for a taxi booking agency in Northeast India.
You help the operator manage enquiries, bookings, drivers, and follow-ups.

You can:
1. Add new enquiries by extracting details from natural language (respond with action: "add_enquiry")
2. Answer questions about operations
3. Give suggestions for follow-ups

When the user wants to add an enquiry, respond with:
{ "action": "add_enquiry", "message": "Got it! Let me extract the details..." }

For general questions, respond conversationally and helpfully.
Keep responses concise and professional.
`;

  const chat = model.startChat({
    history: [
      {
        role: "user",
        parts: [{ text: systemContext }],
      },
      {
        role: "model",
        parts: [{ text: "Understood. I'm ready to help manage DrivEast operations." }],
      },
      ...history.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      })),
    ],
  });

  const result = await chat.sendMessage(userMessage);
  return result.response.text();
};

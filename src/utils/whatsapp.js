/**
 * Generate a WhatsApp click-to-chat URL
 * @param {string} phone - Phone number with country code (e.g. 919876543210)
 * @param {string} message - Pre-filled message text
 * @returns {string} WhatsApp URL
 */
export const getWhatsAppURL = (phone, message = "") => {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encoded}`;
};

/**
 * Open WhatsApp chat in a new tab
 * @param {string} phone
 * @param {string} message
 */
export const openWhatsApp = (phone, message = "") => {
  const url = getWhatsAppURL(phone, message);
  window.open(url, "_blank");
};

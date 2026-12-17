/**
 * Tethys Chem — 2026 Visual-First Enhancements
 * Original 3-tier header, hero, and 3-pillar strip preserved 100%.
 */
(function () {
  "use strict";

  /* Shared enquiry helpers (drawer + contact page) */
  // Set a Formspree / Web3Forms / API endpoint here to POST silently.
  // While it is empty, both forms fall back to a prefilled email draft.
  const TETHYS_FORM_ENDPOINT = "";
  const TETHYS_CONTACT_EMAIL = "info@tethyschem.com";

  function tethysEnquiryMailto(payload) {
    const lines = ["Name / Company: " + (payload.name || ""), "Email: " + (payload.email || "")];
    if (payload.company) lines.push("Company: " + payload.company);
    if (payload.phone) lines.push("Phone: " + payload.phone);
    if (payload.product) lines.push("Product: " + payload.product);
    if (payload.volume) lines.push("Monthly Volume (MT): " + payload.volume);
    lines.push("", payload.message || "Please share the technical data sheet and availability.");
    return (
      "mailto:" +
      TETHYS_CONTACT_EMAIL +
      "?subject=" +
      encodeURIComponent(payload.subject || "Product Enquiry") +
      "&body=" +
      encodeURIComponent(lines.join("\n"))
    );
  }

  async function tethysSubmitEnquiry(payload) {
    if (!TETHYS_FORM_ENDPOINT) return { ok: false, reason: "no-endpoint" };
    try {
      const res = await fetch(TETHYS_FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      return { ok: res.ok, status: res.status };
    } catch (err) {
      return { ok: false, reason: "network" };
    }
  }

  window.TethysEnquiry = {
    endpoint: TETHYS_FORM_ENDPOINT,
    email: TETHYS_CONTACT_EMAIL,
    mailto: tethysEnquiryMailto,
    submit: tethysSubmitEnquiry,
  };

})();
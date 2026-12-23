(function () {
  "use strict";

  // The PHP renderer provides the session token when inbox storage is enabled.
  const token = document.querySelector('meta[name=inbox-token]')?.content;
  const TETHYS_FORM_ENDPOINT = token ? '/inbox' : '';
  const TETHYS_CONTACT_EMAIL = document.querySelector('meta[name=inbox-email]')?.content || 'info@tethyschem.com';

  function tethysEnquiryMailto(payload) {
    const lines = ["Name / Company: " + (payload.name || ""), "Email: " + (payload.email || "")];
    if (payload.company) lines.push("Company: " + payload.company);
    if (payload.phone) lines.push("Phone: " + payload.phone);
    if (payload.product) lines.push("Service: " + payload.product);
    if (payload.volume) lines.push("Monthly Volume (MT): " + payload.volume);
    lines.push("", payload.message || "Please share the technical data sheet and availability.");
    return (
      "mailto:" +
      TETHYS_CONTACT_EMAIL +
      "?subject=" +
      encodeURIComponent(payload.subject || "Service Enquiry") +
      "&body=" +
      encodeURIComponent(lines.join("\n"))
    );
  }

  async function tethysSubmitEnquiry(payload) {
    if (!TETHYS_FORM_ENDPOINT) return { ok: false, reason: "no-endpoint" };
    try {
      const res = await fetch(TETHYS_FORM_ENDPOINT, {
        method: "POST",
        mode: "same-origin", redirect: "error", signal: AbortSignal.timeout(15000),
        headers: { "X-Inbox-Token":token, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      return { ok: res.ok && (await res.json()).accepted === true, status: res.status };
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
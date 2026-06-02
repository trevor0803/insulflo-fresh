// =============================================================================
// /api/lead — Insulflo lead intake (Vercel Serverless Function)
//
// Receives the survey lead as JSON from public/index.html and forwards it to
// the GoHighLevel (GHL) CRM inbound webhook.
//
// SETUP: the webhook URL is read from the GHL_WEBHOOK_URL environment variable
// (never hardcoded). Create an inbound webhook in GHL (Automation → Workflows →
// Webhook trigger), copy its URL, and set it in Vercel:
//
//     vercel env add GHL_WEBHOOK_URL
//
// For local dev, put it in .env.local (see .env.example). .env files are
// gitignored so the URL is never committed.
//
// Runs on Vercel Fluid Compute (Node.js). No extra config needed.
// =============================================================================

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  // Vercel parses JSON bodies automatically; guard just in case.
  const lead = typeof req.body === "string" ? safeParse(req.body) : req.body || {};

  // --- Minimal server-side validation (front-end already validates) ---
  if (!lead || !lead.first_name || !lead.last_name || !lead.phone || !lead.email) {
    return res.status(400).json({ ok: false, error: "Missing required fields" });
  }

  // --- Webhook URL comes from the environment (never hardcoded) ---
  const webhookUrl = process.env.GHL_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error("[Insulflo /api/lead] GHL_WEBHOOK_URL is not set");
    return res.status(500).json({ ok: false, error: "Webhook not configured" });
  }

  // Map the survey's lead object to GHL contact / custom fields.
  // Adjust these keys to match your GHL workflow's expected payload.
  const payload = {
    first_name:    lead.first_name,
    last_name:     lead.last_name,
    phone:         lead.phone,
    email:         lead.email,
    postal_code:   lead.zip,
    service:       lead.service,
    property_type: lead.propertyType,
    timeline:      lead.timeline,
    // attribution
    utm_source:    lead.utm_source,
    utm_medium:    lead.utm_medium,
    utm_campaign:  lead.utm_campaign,
    utm_term:      lead.utm_term,
    utm_content:   lead.utm_content,
    fbclid:        lead.fbclid,
    page_url:      lead.page_url,
    referrer:      lead.referrer,
    source:        "Meta Ad — Insulflo Survey LP"
  };

  try {
    const ghlResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!ghlResponse.ok) {
      const detail = await ghlResponse.text().catch(() => "");
      console.error("[Insulflo /api/lead] GHL webhook failed:", ghlResponse.status, detail);
      return res.status(502).json({ ok: false, error: "Upstream webhook error" });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[Insulflo /api/lead] Error forwarding lead:", err);
    return res.status(502).json({ ok: false, error: "Failed to forward lead" });
  }
}

function safeParse(s) {
  try { return JSON.parse(s); } catch (_) { return {}; }
}

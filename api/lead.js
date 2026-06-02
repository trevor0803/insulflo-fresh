// =============================================================================
// /api/lead — Insulflo lead intake (Vercel Serverless Function)
//
// STATUS: STUB. This endpoint is NOT yet wired into the front-end. The survey
// in public/index.html currently logs the lead to the console and shows the
// success screen (see submitLead() there). When you're ready to go live:
//
//   1. In public/index.html, replace the stubbed submitLead() body with a
//      POST to "/api/lead" (the commented example is already in that file).
//   2. Fill in the GoHighLevel (GHL) inbound webhook call below.
//   3. Add the GHL webhook URL as a Vercel env var (see GHL_WEBHOOK_URL).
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
  if (!lead || !lead.name || !lead.phone || !lead.email) {
    return res.status(400).json({ ok: false, error: "Missing required fields" });
  }

  // ===========================================================================
  // GOHIGHLEVEL (GHL) WEBHOOK GOES HERE
  // ---------------------------------------------------------------------------
  // Create an inbound webhook in GHL (Automation → Workflows → Webhook trigger),
  // copy its URL, and set it as a Vercel environment variable:
  //
  //     vercel env add GHL_WEBHOOK_URL
  //
  // Then forward the lead. The shape below maps the survey's lead object to
  // GHL contact/custom fields — adjust keys to match your GHL workflow.
  //
  //   const url = process.env.GHL_WEBHOOK_URL;
  //   if (!url) return res.status(500).json({ ok: false, error: "Webhook not configured" });
  //
  //   const ghlResponse = await fetch(url, {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify({
  //       full_name:     lead.name,
  //       phone:         lead.phone,
  //       email:         lead.email,
  //       postal_code:   lead.zip,
  //       service:       lead.service,
  //       property_type: lead.propertyType,
  //       ownership:     lead.ownership,
  //       timeline:      lead.timeline,
  //       // attribution
  //       utm_source:    lead.utm_source,
  //       utm_medium:    lead.utm_medium,
  //       utm_campaign:  lead.utm_campaign,
  //       utm_term:      lead.utm_term,
  //       utm_content:   lead.utm_content,
  //       fbclid:        lead.fbclid,
  //       page_url:      lead.page_url,
  //       referrer:      lead.referrer,
  //       source:        "Meta Ad — Insulflo Survey LP"
  //     })
  //   });
  //   if (!ghlResponse.ok) throw new Error("GHL webhook failed: " + ghlResponse.status);
  // ===========================================================================

  // STUB: log on the server and acknowledge. Remove once the webhook is live.
  console.log("[Insulflo /api/lead] Lead received (STUB — webhook not yet wired):", lead);

  return res.status(200).json({ ok: true });
}

function safeParse(s) {
  try { return JSON.parse(s); } catch (_) { return {}; }
}

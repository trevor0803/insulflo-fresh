# Insulflo Energy Services — Survey Landing Page

A standalone, conversion-focused survey landing page built for **Meta (Facebook) ad traffic**.
No site navigation — just a multi-step survey that captures leads for Insulflo Energy Services
(insulation & window services across Central Florida).

> **Voice:** done right. · **Phone:** (863) 251-2991 · **Site:** [insulflo.com](https://insulflo.com)

## What it does

- **Multi-step survey**, one question per screen, with a progress bar.
- **Auto-advances** on choice questions; ZIP and contact fields are validated.
- Steps: Service needed → Property type → Own/Rent → Timeline → ZIP → Contact (name/phone/email).
- **Success screen** with a click-to-call button and an *"Ask us about FPL rebates"* trust line.
- **Tracking:** captures UTM params + `fbclid` from the URL and fires `fbq('track','Lead')` on submit
  *if* a Meta Pixel is present on the page.

## Project structure

```
public/
  index.html        Self-contained landing page (inline CSS/JS)
  robots.txt
  images/
    logo.png        Insulflo logo (shown in the header)
api/
  lead.js           Serverless lead endpoint — STUB, ready for the GHL webhook
vercel.json         Vercel config
.env.example        GHL_WEBHOOK_URL placeholder
```

## Submission status (IMPORTANT)

Submission is **stubbed**: the survey logs the lead object to the browser console and shows the
success screen. It does **not** yet send data anywhere.

To go live with the **GoHighLevel (GHL)** CRM:

1. In `public/index.html`, swap the stubbed `submitLead()` body for the commented `fetch("/api/lead", …)` call.
2. Wire the GHL inbound webhook inside `api/lead.js` (clearly marked `GOHIGHLEVEL WEBHOOK GOES HERE`).
3. Set `GHL_WEBHOOK_URL` in Vercel: `vercel env add GHL_WEBHOOK_URL`.

## Meta Pixel

Paste the Pixel base code into the marked `<!-- META (FACEBOOK) PIXEL -->` block in
`public/index.html`. Until then, the `Lead` event is skipped safely (guarded by a `typeof fbq` check).

## Local development

```bash
npm i -g vercel   # if not already installed
vercel dev        # serves public/ + /api functions
```

Or just open `public/index.html` in a browser (the `/api/lead` endpoint needs `vercel dev`).

## Deploy

Push to GitHub and import the repo at [vercel.com/new](https://vercel.com/new) — no build step,
it's a static `public/` directory plus serverless functions. Or:

```bash
vercel        # preview
vercel --prod # production
```

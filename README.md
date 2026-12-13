# #039 Email Automation — Intermediate

A **local simulation** of an email-automation workflow: templates, recipients, a schedule queue and a simulated send log.

## Features
- Templates with `{{name}}` / `{{email}}` placeholders, validated on save
- Recipient list with email validation, duplicate detection and bulk import (`Name, email` per line, bad lines reported and skipped)
- Personalised preview for the first recipient
- Schedule queue (future-time validation) with per-item "Simulate send" and cancel
- Simulated send log and live counters; everything persisted in `localStorage`

## How to run
Open `index.html` in any browser. Works from `file://`, fully offline.

## Tech
Single self-contained HTML file, inline CSS/JS, inline SVG logo, `localStorage` only. No CDN, no APIs, no network calls.

## Honest limits
- **No real email is ever sent.** There is no SMTP server, no API key and no network request in this page; "sends" only render the template and write a local log entry labelled SIMULATED. Scheduled items do not fire by themselves — you trigger the simulation manually.
- Real automation needs a mail provider (with consent, unsubscribe handling and deliverability rules), which is deliberately out of scope here.
- Data lives only in this browser's local storage.

Built by MITHAIGHAR TOUFIQ

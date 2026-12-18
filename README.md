# AI for Kids (`aiforkids.lk`) — Powered by AI with Deshan & Theekshana

Bilingual (**English / සිංහල**), mobile-first website & Student/Admin Class Portal for live online AI classes for Grade 6–9 students in Sri Lanka, taught by **Deshan Wijayasundara** & **Theekshana Dunukara**.

## Live Preview
- **Website:** https://deechandee.github.io/aiforkids/
- **Class Portal (Student & Admin Login):** https://deechandee.github.io/aiforkids/portal.html

> **Note:** On GitHub Pages (static hosting), `portal.html` automatically runs in an interactive browser-storage demo mode pre-loaded with sample accounts. To run the shared **SQLite** database backend locally or on a VPS, start `server.py` below.

## Running Locally with SQLite Backend
```bash
python3 server.py 8092
```
Open http://localhost:8092/ (website) or http://localhost:8092/portal.html (portal).

- Database file: `data/portal.db` (auto-created on first run, excluded from Git).
- Default Admin login: `aidteducation@gmail.com` / `Admin@2026` *(change inside **Settings** tab)*.

## Editable Course Placeholders
All `[[placeholder]]` fields (batch start date, class days/times, fees, free seminar date/link, social links, and optional Google Sheet webhook for the seminar form) can be updated in one place inside `js/config.js`.

# AimHfcLabel Local v1.0.1

> **Release Status**: Free local offline preview (`salesEnabled: false`, `checkoutEnabled: false`, `proUnlocked: false`). Zero server uploads, zero cookies, zero external CDNs (`CSP connect-src 'none'`).

100% browser-local, zero-upload **US EPA AIM Act Technology Transitions (40 CFR §§84.52, 84.54, 84.58, 84.64 & Appendix A)** compliance label prepress studio — updated for EPA's Final Reconsideration Rule (**91 FR 31329 / 2026-10387**, published May 26, 2026, effective July 27, 2026) — for U.S. HVACR, cold storage, supermarket, industrial process refrigeration, chiller, ice machine, heat pump, foam, aerosol OEMs, importers, and industrial laser/nameplate converters.

## Key Capabilities
- **All 5 Statutory Prepress & E-Commerce Modalities**:
  - `nameplate_4x2` (`4.00" x 2.00"`, US Letter 8-Up): Durable anodized-foil / thermal equipment or component nameplate in DeviceCMYK PDF, layered cutline SVG, and 1:1 ASCII R12 laser DXF.
  - `nameplate_5x3_qr` (`5.00" x 3.00"`, US Letter 4-Up): Industrial HVACR nameplate with pure-local ISO/IEC 18004 vector QR code (`§84.58(e)`, Model 2 ECC M + 4-module quiet zone) and mandatory adjacent purpose caption.
  - `compact_component_3x1_5` (`3.00" x 1.50"`, US Letter 10-Up): Specified component servicing nameplate (`§84.52` 5 component types) locking the mandatory high-contrast verbatim banner `"For servicing existing equipment only"` (`§84.58(b)`).
  - `foam_aerosol_3x2` (`3.00" x 2.00"`, US Letter 10-Up): Foam & aerosol compliance label enforcing `§84.58(c)(2)` relative HFC weight disclosure or validated `"GWP<150"` badge (hard-blocking false claims per `§84.54(i)`).
  - `ecommerce_card_4x4` (`4.00" x 4.00"` / `1200x1200 px`, US Letter 4-Up): High-contrast `§84.58(f)` online-commerce product listing & packaging disclosure graphic exported as DeviceCMYK PDF, SVG, and 1200×1200 PNG.
- **2026-07-27 Current Rule Engine (`91 FR 31329`) & Exact `§84.64` GWP Calculator**:
  - Enforces strict inequality `GWP < limit` (exact threshold values `150 / 300 / 700 / 1400` fail-closed block), 3-year `§84.54(b)` sell-through cutoff calculation, all 5 2026 reconsideration updates (intermodal containers `2026-07-27` `-35 °C`, residential split AC/HP pre-2025 component exemption with no install cutoff, cold storage `2026-07-27 <700 -> 2032 <150/<300`, supermarket remote condensing `2026-07-27 <1400` & supermarket systems `2027-01-01 <1400 -> 2032`, semiconductor up to 100 lb extended to `2030-01-01` & lab refrigerated centrifuges/shakers extended to `2028-01-01`), plus all 3 statutory restricted-list subsectors.
  - Built-in Appendix A (all 18 regulated HFCs) + `§84.64(b)` Table 1 (all 30 non-regulated constituents) with custom blend mass-fraction validation (`100.00% ± 0.01%`) and `EXEMPT_NO_REGULATED_HFC` guard against misleading labels on non-HFC substances (e.g., pure R-290 / R-744).
- **Press-Ready Native Outputs & Strict 18-Column Batch CSV (`/batch-csv/`)**:
  - Pure `DeviceCMYK` PDFs (`0` RGB, `100% Tz`, WinAnsi AFM metrics, ISO `/TrimBox` & `/BleedBox`, zero overlapping crop marks), layered SVGs, ASCII R12 laser DXFs, and 1200×1200 PNGs with **zero** copyright strings, logos, or disclaimers inside exported artwork.
  - Pure-local RFC-4180 18-column CSV batch validator (zero external CDNs, zero SheetJS) supporting all 5 modalities with `copies` `1..24`, duplicate sanitized `row_id` collision checks, and per-row PDF/SVG/DXF downloads.

## Local Preview & Offline Usage
Serve this directory from any local static HTTP server (no build step or external dependencies required):

```bash
npx serve .
# or
python -m http.server 8080
```

Open `http://localhost:8080/` in any desktop or mobile browser. Routes:
- `/` — Interactive 5-Mode 40 CFR §§84.54 / 84.58 / 84.64 AIM Act HFC Prepress Workbench
- `/batch-csv/` — Strict 18-Column RFC-4180 AIM Act HFC Batch Prepress Studio
- `/cfr-84-58-hfc-guide/` — Primary-Source `40 CFR §§84.52–84.64` & `91 FR 31329` Reference Guide

## Weather-Resistant Label, ASHRAE & Regulatory Disclaimer
AimHfcLabel Local is an independent offline prepress and compliance-audit utility based strictly on public-domain eCFR **US EPA 40 CFR §§84.52, 84.54, 84.58, 84.64 & Appendix A** (including EPA Final Reconsideration Rule **91 FR 31329 / 2026-10387**, effective July 27, 2026). It is **not** affiliated with, endorsed by, or approved by the **U.S. Environmental Protection Agency (EPA)**, does **not** reproduce any closed ASHRAE standard text, and does **not** constitute legal advice. Exported vector and PNG files are digital prepress artwork only; finished physical labels must be printed or laser-etched onto durable, weather-resistant, high-contrast material and permanently affixed to an external surface of the equipment or product per `40 CFR §84.58(d)`.

## Copyright & Intellectual Property Notice
© 2026 DeepFundAI · Original Work. All Rights Reserved. Unauthorized mirroring, scraping, or redistribution is prohibited.

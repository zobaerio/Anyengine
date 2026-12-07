# AnyEngine (repo: zobaerio/Anyengine)

Client project — brand **AnyEngine**, domain **anyengine.net** (chosen by the client, 2026-12-07).

A website hub built exactly like the design photo: one page where **any website can be added** and opened from a single place.

## Included websites
CivilOS AI plus the same 15 “Tools & applications” (Free Tools) that were added inside CivilOS AI on 2026-12-02 — each with its real logo (auto-loaded favicon), title, description and link: AI Building Tools, Photopea, Excalidraw, iLovePDF, iLoveIMG, AI Background Remover, Desmos Calculator, GeoGebra Calculator, Calculator.net, CalcResource, UnitConverters.net, Witeboard, JS Paint, FLUX Image Generator, You.com AI Chat. The list lives in `sites.js`.

## What it looks like
- Dark header with logo + **AnyEngine**, top bar with Call / Email / Address and social icons
- Navigation tabs: **HoME · Civil OS · Web 1 · Web 2 · Web 3 · Web 4 · Web 5 · Web 6 · Web 7 · Web 8 · Web 9 · news**
- Hero: *“Welcome to the World of Civil Engineering”* with an **Explore** button
- **HOW IT WORKS** section with a photo and cards: **Title 1 (Web 1), Title 2 (Web 2), Title 3 (Web 3), Title 4 (Web 4)** — plus Web 5–Web 9 cards
- News section at the bottom

## Features (v5)
- **Tool details modal** — click any card title, icon or description to see the tool's big logo, domain, full description, category, a "How to use" line, Visit Site button, favorite star and its star rating. Closes with ✕, outside tap or Esc.
- **Star ratings** — every card shows its average ★ rating (or "No ratings yet" until someone rates). A visitor can tap stars in the details modal once per tool per browser; averages save in that browser only (localStorage), no fake ratings.
- **Suggest a Tool** — visitors can suggest a tool (name + URL + why it's useful) via the 💡 Suggest a Tool button. Suggestions save in the browser and appear only in the Admin Panel → **💡 Suggestions** tab (with a count badge), where the admin can **Approve** (adds the site to the hub) or **Dismiss**. Public suggestions never appear on the site by themselves.

## Admin Panel — ADMIN ONLY
Visitors cannot change anything. Only the admin can, from the full Admin Panel:

1. Scroll to the footer and **click the © line** → the hidden **Admin Login** opens
2. Enter the admin password (default set as `ADMIN_PASSWORD` in `app.js`; also changeable in the panel)
3. The **Admin Panel** dashboard opens with 7 tabs:
   - **📊 Dashboard** — totals (websites / with links / without links / news / pending suggestions) + quick actions
   - **🌐 Websites** — search, add, edit, remove, and ⬆️⬇️ reorder every website
   - **💡 Suggestions** — approve or dismiss tools visitors suggested (with count badge)
   - **⚙️ Site Settings** — site name, tagline, phone, email, address, hero title & text (applied live)
   - **📰 News** — add, edit, remove news items
   - **💾 Backup** — download/import a full JSON backup, copy the site list for `sites.js`, or reset everything to defaults
   - **📝 Activity Log** — every admin action with date & time
   - **🔑 Security** — change the admin password

Admin changes save in the admin's own browser. **Permanent way (for everyone):** edit `sites.js` / use Backup → “Copy Site List for sites.js”, then commit and push.

Note: a static GitHub Pages site has no server, so the password is a light lock, not strong security.

## Run it
No build step. Just open `index.html`, or publish with GitHub Pages:
Settings → Pages → Deploy from branch → `main` / root.

Files: `index.html` (page) · `styles.css` (design) · `app.js` (tabs, cards, viewer, add/edit) · `sites.js` (website list + news)

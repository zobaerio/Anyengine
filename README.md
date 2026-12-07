# Your-Domain

A website hub built exactly like the design photo: one page where **any website can be added** and opened from a single place.

## Included websites
CivilOS AI plus the same 15 “Tools & applications” (Free Tools) that were added inside CivilOS AI on 2026-12-02 — each with its real logo (auto-loaded favicon), title, description and link: AI Building Tools, Photopea, Excalidraw, iLovePDF, iLoveIMG, AI Background Remover, Desmos Calculator, GeoGebra Calculator, Calculator.net, CalcResource, UnitConverters.net, Witeboard, JS Paint, FLUX Image Generator, You.com AI Chat. The list lives in `sites.js`.

## What it looks like
- Dark header with logo + **Domain Name**, top bar with Call / Email / Address and social icons
- Navigation tabs: **HoME · Civil OS · Web 1 · Web 2 · Web 3 · Web 4 · Web 5 · Web 6 · Web 7 · Web 8 · Web 9 · news**
- Hero: *“Welcome to the World of Civil Engineering”* with an **Explore** button
- **HOW IT WORKS** section with a photo and cards: **Title 1 (Web 1), Title 2 (Web 2), Title 3 (Web 3), Title 4 (Web 4)** — plus Web 5–Web 9 cards
- News section at the bottom

## How to add a website — ADMIN ONLY
Visitors cannot add or remove websites. Only the admin can:

1. Scroll to the footer and **click the © line** → the hidden **Admin Login** opens
2. Enter the admin password (set as `ADMIN_PASSWORD` in `app.js` — change it there and push)
3. The **Admin Panel** opens: **+ Add Website**, **✏️ Edit** and **🗑️ Remove** for every site, plus an Admin bar with Logout

Admin changes save in the admin's own browser. **Permanent way (for everyone):** edit `sites.js` — add one entry to `DEFAULT_SITES` with `name`, `title`, `url`, `desc`, `icon` — then commit and push. (The Admin Panel's “Copy Site List” button copies the current list to send for a permanent update.)

Note: a static GitHub Pages site has no server, so the password is a light lock, not strong security.

## Run it
No build step. Just open `index.html`, or publish with GitHub Pages:
Settings → Pages → Deploy from branch → `main` / root.

Files: `index.html` (page) · `styles.css` (design) · `app.js` (tabs, cards, viewer, add/edit) · `sites.js` (website list + news)

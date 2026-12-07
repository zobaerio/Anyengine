# Your-Domain

A website hub built exactly like the design photo: one page where **any website can be added** and opened from a single place.

## What it looks like
- Dark header with logo + **Domain Name**, top bar with Call / Email / Address and social icons
- Navigation tabs: **HoME · Civil OS · Web 1 · Web 2 · Web 3 · Web 4 · Web 5 · Web 6 · Web 7 · Web 8 · Web 9 · news**
- Hero: *“Welcome to the World of Civil Engineering”* with an **Explore** button
- **HOW IT WORKS** section with a photo and cards: **Title 1 (Web 1), Title 2 (Web 2), Title 3 (Web 3), Title 4 (Web 4)** — plus Web 5–Web 9 cards
- News section at the bottom

## How to add a website
**Easy way (no code):** open the page → tap **+ Add Website** → give a tab name and paste the link → Save. The site appears in the top tabs and cards immediately, and opens inside the hub when clicked (sites that block embedding get a big “Open Website” button instead).

**Permanent way (for everyone):** edit `sites.js` — add one entry to `DEFAULT_SITES` with `name`, `title`, `url`, `desc`, `icon` — then commit and push.

## Run it
No build step. Just open `index.html`, or publish with GitHub Pages:
Settings → Pages → Deploy from branch → `main` / root.

Files: `index.html` (page) · `styles.css` (design) · `app.js` (tabs, cards, viewer, add/edit) · `sites.js` (website list + news)

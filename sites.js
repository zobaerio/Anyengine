/* ============================================================
   Your-Domain — Website Directory Config
   ------------------------------------------------------------
   HOW TO ADD A WEBSITE PERMANENTLY (for everyone):
   Add one entry to the list below, commit, and push.
   - id:    unique, no spaces (e.g. "web10")
   - name:  label shown in the nav tab + card (e.g. "Web 10")
   - title: card heading
   - url:   full address, must start with https://
   - desc:  one short line shown on the card
   - icon:  one of: people, gear, browser, rocket, chart, home,
            money, book, globe, star
   Only the ADMIN can add websites on the page itself:
   click the © line in the footer, log in, then use the
   Admin Panel. Those saves live in the admin's browser
   (localStorage); edit this file to make them permanent.
   ============================================================ */
window.DEFAULT_SITES = [
  {
    id: "civilos",
    name: "Civil OS",
    title: "CivilOS AI",
    url: "https://civilosai.pro.bd",
    desc: "House design, estimation, BOQ, CAD, 3D and project management for civil engineers.",
    icon: "gear",
    featured: true
  },
  { id: "web1", name: "Web 1", title: "Title 1", url: "", desc: "A new website will be added here soon.", icon: "people" },
  { id: "web2", name: "Web 2", title: "Title 2", url: "", desc: "A new website will be added here soon.", icon: "gear" },
  { id: "web3", name: "Web 3", title: "Title 3", url: "", desc: "A new website will be added here soon.", icon: "browser" },
  { id: "web4", name: "Web 4", title: "Title 4", url: "", desc: "A new website will be added here soon.", icon: "rocket" },
  { id: "web5", name: "Web 5", title: "Title 5", url: "", desc: "A new website will be added here soon.", icon: "chart" },
  { id: "web6", name: "Web 6", title: "Title 6", url: "", desc: "A new website will be added here soon.", icon: "home" },
  { id: "web7", name: "Web 7", title: "Title 7", url: "", desc: "A new website will be added here soon.", icon: "money" },
  { id: "web8", name: "Web 8", title: "Title 8", url: "", desc: "A new website will be added here soon.", icon: "book" },
  { id: "web9", name: "Web 9", title: "Title 9", url: "", desc: "A new website will be added here soon.", icon: "globe" }
];

window.NEWS_ITEMS = [
  { date: "Latest", title: "Welcome to Your Domain hub", text: "All your websites in one place — Home, Civil OS, Web 1 to Web 9 and News, exactly as shown in the design." },
  { date: "How to", title: "Add any website in 10 seconds", text: "Tap + Add Website, give it a name and paste its link. It appears in the top tabs and in the cards below right away." },
  { date: "Tip", title: "Some sites open in a new tab", text: "A few websites block being shown inside another page. For those, the hub shows a big Open Website button instead." }
];

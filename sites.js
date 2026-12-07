/* ============================================================
   AnyEngine — Website Directory Config
   ------------------------------------------------------------
   HOW TO ADD A WEBSITE PERMANENTLY (for everyone):
   Add one entry to the list below, commit, and push.
   - id:    unique, no spaces (e.g. "web10")
   - name:  short label shown in the nav tab
   - title: full card heading
   - url:   full address, must start with https://
   - desc:  description shown on the card
   - icon:  fallback emoji icon if the site logo cannot load:
            people, gear, browser, rocket, chart, home,
            money, book, globe, star
   The card LOGO is taken automatically from the website's own
   favicon (Google favicon service) — no logo file needed.
   Only the ADMIN can add websites on the page itself:
   click the © line in the footer, log in, then use the
   Admin Panel. Those saves live in the admin's browser
   (localStorage); edit this file to make them permanent.

   The 15 tools below are the same "Tools & applications"
   (Free Tools) added inside CivilOS AI on 2026-12-02.
   ============================================================ */
window.DEFAULT_SITES = [
  {
    id: "civilos",
    cat: "Platform",
    name: "Civil OS",
    title: "CivilOS AI",
    url: "https://civilosai.pro.bd",
    desc: "House design, estimation, BOQ, CAD, 3D and project management for civil engineers.",
    icon: "gear",
    featured: true
  },
  {
    id: "aibuildingtools",
    cat: "AI Tools",
    name: "AI Building Tools",
    title: "AI Building Tools",
    url: "https://aibuildingtools.com",
    desc: "Directory of 125+ AI construction tools for architects, contractors, and project managers. Compare features, pricing, and reviews.",
    icon: "star"
  },
  {
    id: "photopea",
    cat: "Design & Drawing",
    name: "Photopea",
    title: "Photopea",
    url: "https://www.photopea.com",
    desc: "Full Photoshop-style image editor in the browser — layers, PSD files and export, no account needed.",
    icon: "browser"
  },
  {
    id: "excalidraw",
    cat: "Design & Drawing",
    name: "Excalidraw",
    title: "Excalidraw",
    url: "https://excalidraw.com",
    desc: "Hand-drawn style whiteboard for quick sketches, site diagrams and markups.",
    icon: "browser"
  },
  {
    id: "ilovepdf",
    cat: "Images & PDF",
    name: "iLovePDF",
    title: "iLovePDF",
    url: "https://www.ilovepdf.com",
    desc: "Merge, split, compress, convert and edit PDF files online for free.",
    icon: "book"
  },
  {
    id: "iloveimg",
    cat: "Images & PDF",
    name: "iLoveIMG",
    title: "iLoveIMG",
    url: "https://www.iloveimg.com",
    desc: "Compress, resize, convert and enhance images online, including AI image enhancement.",
    icon: "browser"
  },
  {
    id: "ai-background-remover",
    cat: "AI Tools",
    name: "BG Remover",
    title: "AI Background Remover",
    url: "https://not-lain-background-removal.hf.space",
    desc: "One-click AI removal of image backgrounds using the BiRefNet model.",
    icon: "star"
  },
  {
    id: "desmos-calculator",
    cat: "Calculators",
    name: "Desmos",
    title: "Desmos Calculator",
    url: "https://www.desmos.com/calculator",
    desc: "Free scientific and graphing calculator for curves, geometry checks and maths.",
    icon: "chart"
  },
  {
    id: "geogebra-calculator",
    cat: "Calculators",
    name: "GeoGebra",
    title: "GeoGebra Calculator",
    url: "https://www.geogebra.org/calculator",
    desc: "Geometry, graphing and 3D calculator suite for visualisation and checks.",
    icon: "chart"
  },
  {
    id: "calculator-net",
    cat: "Calculators",
    name: "Calculator",
    title: "Calculator.net",
    url: "https://www.calculator.net",
    desc: "200+ free calculators including construction, concrete, finance and maths.",
    icon: "chart"
  },
  {
    id: "calcresource",
    cat: "Calculators",
    name: "CalcResource",
    title: "CalcResource",
    url: "https://calcresource.com",
    desc: "Structural and mechanical engineering calculators — beams, sections and mechanics.",
    icon: "gear"
  },
  {
    id: "unitconverters-net",
    cat: "Calculators",
    name: "Unit Converter",
    title: "UnitConverters.net",
    url: "https://www.unitconverters.net",
    desc: "Unit conversion for length, area, volume, pressure and all engineering units.",
    icon: "chart"
  },
  {
    id: "witeboard",
    cat: "Design & Drawing",
    name: "Witeboard",
    title: "Witeboard",
    url: "https://witeboard.com",
    desc: "Instant shareable whiteboard — open, draw and share a link, no sign-up.",
    icon: "browser"
  },
  {
    id: "js-paint",
    cat: "Design & Drawing",
    name: "JS Paint",
    title: "JS Paint",
    url: "https://jspaint.app",
    desc: "MS Paint-style image editor in the browser for quick annotations on photos and screenshots.",
    icon: "browser"
  },
  {
    id: "flux-image-generator",
    cat: "AI Tools",
    name: "FLUX",
    title: "FLUX Image Generator",
    url: "https://black-forest-labs-flux-1-schnell.hf.space",
    desc: "Free AI image generation from a text prompt — FLUX.1-schnell by Black Forest Labs, no sign-up needed.",
    icon: "rocket"
  },
  {
    id: "you-com-ai-chat",
    cat: "AI Tools",
    name: "You.com",
    title: "You.com AI Chat",
    url: "https://you.com",
    desc: "AI chat and search with cited sources — free for basic use, no sign-up needed.",
    icon: "star"
  }
];

/* Site settings — also editable from the Admin Panel → Site Settings. */
window.DEFAULT_SETTINGS = {
  siteName: "AnyEngine",
  tagline: "Every engineering tool in one place",
  phone: "123-456-7890",
  email: "info@anyengine.net",
  address: "15, Edison Street, Baltimore",
  heroTitle: "Welcome to the World of Civil Engineering",
  heroText: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Quis ipsum suspendisse ultrices gravida."
};

window.NEWS_ITEMS = [
  { date: "Latest", title: "15 CivilOS tools are now here", text: "All the Tools & applications from CivilOS AI — Photopea, iLovePDF, Desmos, FLUX and more — now live in this hub with their logos and descriptions." },
  { date: "How to", title: "Admin adds new websites", text: "Only the admin can add or remove websites: click the © line in the footer, log in, and use the Admin Panel." },
  { date: "Tip", title: "Some sites open in a new tab", text: "A few websites block being shown inside another page. For those, the hub shows a big Open Website button instead." }
];

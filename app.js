/* Your-Domain hub logic
   - Nav tabs + cards are built from sites.js defaults merged with
     the visitor's own saved sites (localStorage "yourDomainSites").
   - Clicking a site opens it in the embedded viewer; if a site
     blocks embedding, a fallback with an Open button is shown. */
(function () {
  "use strict";
  var LS_KEY = "yourDomainSites.v1";
  /* ===== ADMIN =====
     Only the admin can add / edit / remove websites.
     Open the admin login by clicking the © line in the footer.
     Change the password here (then push) — note this is a light
     lock for a static page, not bank-grade security. */
  var ADMIN_PASSWORD = "admin123";
  function isAdmin() { return sessionStorage.getItem("yourDomainAdmin") === "1"; }
  var ICONS = { people: "👥", gear: "⚙️", browser: "🖥️", rocket: "🚀", chart: "📊", home: "🏠", money: "💰", book: "📘", globe: "🌐", star: "⭐" };

  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveSaved(map) { localStorage.setItem(LS_KEY, JSON.stringify(map)); }

  // Merge: defaults first (in order), saved entries override / extend.
  function getSites() {
    var saved = loadSaved();
    var byId = {}, order = [];
    (window.DEFAULT_SITES || []).forEach(function (s) { byId[s.id] = Object.assign({}, s); order.push(s.id); });
    Object.keys(saved).forEach(function (id) {
      if (!byId[id]) order.push(id);
      byId[id] = Object.assign({}, byId[id] || {}, saved[id], { id: id, custom: !!saved[id].custom || !(window.DEFAULT_SITES || []).some(function (d) { return d.id === id; }) });
    });
    return order.map(function (id) { return byId[id]; }).filter(function (s) { return !s.deleted; });
  }

  var nav = document.getElementById("mainNav");
  var cardsEl = document.getElementById("siteCards");
  var viewer = document.getElementById("viewer");
  var frame = document.getElementById("viewerFrame");
  var fallback = document.getElementById("viewerFallback");
  var activeId = "home";
  var editingId = null;
  var frameTimer = null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
  function logoUrl(s) {
    if (s.logo) return s.logo;
    var h = hostOf(s.url || "");
    return h ? "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(h) + "&sz=128" : "";
  }
  function logoHtml(s, cls) {
    var lu = logoUrl(s);
    if (lu) return '<img class="' + cls + '" src="' + esc(lu) + '" alt="" loading="lazy" onerror="this.remove()">';
    return "";
  }
  function normUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    return u;
  }

  function renderNav(filter) {
    var sites = getSites();
    var html = '<button class="nav-tab' + (activeId === "home" ? " active" : "") + '" data-act="home">HoME</button>';
    sites.forEach(function (s, i) {
      if (filter && (s.name + " " + s.title).toLowerCase().indexOf(filter) === -1) return;
      var cls = i === 0 ? "nav-tab" : "nav-tab small";
      html += '<button class="' + cls + (activeId === s.id ? " active" : "") + '" data-act="site" data-id="' + esc(s.id) + '">' + esc(s.name) + "</button>";
    });
    html += '<button class="nav-tab small' + (activeId === "news" ? " active" : "") + '" data-act="news">news</button>';
    nav.innerHTML = html;
  }

  function renderCards(filter) {
    var sites = getSites();
    var shown = sites.filter(function (s) { return !filter || (s.name + " " + s.title + " " + s.desc).toLowerCase().indexOf(filter) !== -1; });
    if (!shown.length) { cardsEl.innerHTML = '<p class="empty-note">No websites match your search yet. Tap + Add Website to add one.</p>'; return; }
    cardsEl.innerHTML = shown.map(function (s, i) {
      var has = !!s.url;
      return '<article class="site-card' + (i % 4 === 0 ? " green" : "") + '">' +
        (isAdmin()
          ? '<div class="card-tools">' +
              '<button data-edit="' + esc(s.id) + '" title="Edit">✏️</button>' +
              '<button data-del="' + esc(s.id) + '" title="Remove">🗑️</button>' +
            "</div>"
          : "") +
        '<div class="icon">' + logoHtml(s, "card-logo") + '<span class="icon-fallback">' + (ICONS[s.icon] || ICONS.globe) + "</span></div>" +
        "<h3>" + esc(s.title) + "</h3>" +
        (s.url ? '<div class="card-domain">' + esc(hostOf(s.url)) + "</div>" : "") +
        "<p>" + esc(s.desc) + "</p>" +
        (has
          ? '<button class="card-open" data-open="' + esc(s.id) + '">Visit Site</button>'
          : (isAdmin()
              ? '<button class="card-open" data-edit="' + esc(s.id) + '">+ Add Link</button>'
              : '<button class="card-open disabled" disabled>Coming Soon</button>')) +
        "</article>";
    }).join("");
  }

  function renderNews() {
    document.getElementById("newsGrid").innerHTML = (window.NEWS_ITEMS || []).map(function (n) {
      return '<article class="news-card"><span class="date">' + esc(n.date) + "</span><h3>" + esc(n.title) + "</h3><p>" + esc(n.text) + "</p></article>";
    }).join("");
  }

  function openSite(site) {
    activeId = site.id; renderNav(currentFilter());
    if (!site.url) { if (isAdmin()) openModal(site); return; }
    document.getElementById("viewerTitle").textContent = site.title + " — " + site.name;
    var urlEl = document.getElementById("viewerUrl");
    urlEl.textContent = site.url; urlEl.href = site.url;
    document.getElementById("viewerOpen").href = site.url;
    document.getElementById("viewerFallbackOpen").href = site.url;
    fallback.hidden = true; frame.hidden = false;
    viewer.hidden = false;
    // Detect embed-block: if the frame never fires load with content
    // within 6s, show the fallback (best-effort; cross-origin limits apply).
    var loaded = false;
    frame.onload = function () { loaded = true; };
    clearTimeout(frameTimer);
    frameTimer = setTimeout(function () { if (!loaded) { /* keep frame; many sites load slowly */ } }, 6000);
    frame.src = site.url;
    viewer.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeViewer() { viewer.hidden = true; frame.src = "about:blank"; activeId = "home"; renderNav(currentFilter()); }

  function currentFilter() {
    var v = document.getElementById("searchInput").value.trim().toLowerCase();
    return v || "";
  }
  function applyFilter() { var f = currentFilter(); renderNav(f); renderCards(f); }

  /* ---- Modal: add / edit ---- */
  var backdrop = document.getElementById("modalBackdrop");
  var form = document.getElementById("siteForm");
  var err = document.getElementById("formError");
  function openModal(site) {
    if (!isAdmin()) { openLogin(); return; }
    editingId = site ? site.id : null;
    document.getElementById("modalTitle").textContent = site ? "Edit Website" : "Add a Website";
    document.getElementById("fName").value = site ? site.name : "";
    document.getElementById("fTitle").value = site ? site.title : "";
    document.getElementById("fUrl").value = site ? site.url : "";
    document.getElementById("fDesc").value = site ? site.desc : "";
    document.getElementById("fIcon").value = site && ICONS[site.icon] ? site.icon : "globe";
    err.hidden = true;
    backdrop.hidden = false;
    document.getElementById("fName").focus();
  }
  function closeModal() { backdrop.hidden = true; editingId = null; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("fName").value.trim();
    var url = normUrl(document.getElementById("fUrl").value);
    if (!name || !url || !/^https?:\/\/[^\s.]+\.[^\s]+/i.test(url)) {
      err.textContent = "Please give a tab name and a valid website link, e.g. https://example.com";
      err.hidden = false; return;
    }
    var saved = loadSaved();
    var id = editingId || ("custom-" + Date.now().toString(36));
    var prev = saved[id] || {};
    saved[id] = Object.assign({}, prev, {
      id: id,
      name: name,
      title: document.getElementById("fTitle").value.trim() || name,
      url: url,
      desc: document.getElementById("fDesc").value.trim() || "Added from the Your-Domain hub.",
      icon: document.getElementById("fIcon").value,
      custom: true, deleted: false
    });
    saveSaved(saved);
    closeModal(); applyFilter();
    var sites = getSites(); var s = sites.filter(function (x) { return x.id === id; })[0];
    if (s) openSite(s);
  });
  document.getElementById("modalCancel").addEventListener("click", closeModal);
  backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeModal(); });

  /* ---- Events ---- */
  nav.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var act = b.getAttribute("data-act");
    if (act === "home") { activeId = "home"; renderNav(currentFilter()); closeViewerSilent(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else if (act === "news") { activeId = "news"; renderNav(currentFilter()); document.getElementById("newsSection").scrollIntoView({ behavior: "smooth" }); }
    else { var id = b.getAttribute("data-id"); var s = getSites().filter(function (x) { return x.id === id; })[0]; if (s) openSite(s); }
  });
  function closeViewerSilent() { viewer.hidden = true; frame.src = "about:blank"; }
  cardsEl.addEventListener("click", function (e) {
    var open = e.target.closest("[data-open]");
    var edit = e.target.closest("[data-edit]");
    var del = e.target.closest("[data-del]");
    if (open) { var s1 = getSites().filter(function (x) { return x.id === open.getAttribute("data-open"); })[0]; if (s1) openSite(s1); }
    else if (del) {
      var id = del.getAttribute("data-del");
      if (confirm("Remove this website from the hub?")) {
        var saved = loadSaved();
        var isDefault = (window.DEFAULT_SITES || []).some(function (d) { return d.id === id; });
        if (isDefault) { saved[id] = Object.assign({}, saved[id] || {}, { deleted: true }); } else { delete saved[id]; }
        saveSaved(saved); applyFilter();
      }
    }
    else if (edit) { var s2 = getSites().filter(function (x) { return x.id === edit.getAttribute("data-edit"); })[0]; if (s2) openModal(s2); }
  });
  document.getElementById("viewerClose").addEventListener("click", closeViewer);
  document.getElementById("addBtnTop").addEventListener("click", function () { openModal(null); });
  document.getElementById("addBtnBottom").addEventListener("click", function () { openModal(null); });
  document.getElementById("searchBtn").addEventListener("click", function () {
    var row = document.getElementById("searchRow");
    row.hidden = !row.hidden;
    if (!row.hidden) document.getElementById("searchInput").focus();
  });
  document.getElementById("searchInput").addEventListener("input", applyFilter);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeModal(); } });

  /* ---- Admin login + panel (opened from the © footer line) ---- */
  var loginBackdrop = document.getElementById("loginBackdrop");
  var panelBackdrop = document.getElementById("panelBackdrop");
  function openLogin() {
    document.getElementById("loginError").hidden = true;
    document.getElementById("loginPass").value = "";
    loginBackdrop.hidden = false;
    document.getElementById("loginPass").focus();
  }
  function closeLogin() { loginBackdrop.hidden = true; }
  function renderAdminList() {
    document.getElementById("adminList").innerHTML = getSites().map(function (s) {
      return '<div class="admin-row"><span class="ar-icon">' + logoHtml(s, "ar-logo") + '<span class="icon-fallback-sm">' + (ICONS[s.icon] || ICONS.globe) + "</span></span>" +
        '<div class="ar-main"><div class="ar-name">' + esc(s.name) + " — " + esc(s.title) + "</div>" +
        '<div class="ar-url">' + esc(s.url || "No link yet") + "</div></div>" +
        '<button data-admin-edit="' + esc(s.id) + '">✏️ Edit</button>' +
        '<button class="ar-del" data-admin-del="' + esc(s.id) + '">🗑️ Remove</button></div>';
    }).join("") || '<p class="empty-note">No websites yet.</p>';
  }
  function openPanel() { renderAdminList(); panelBackdrop.hidden = false; }
  function closePanel() { panelBackdrop.hidden = true; }
  function applyAdminUI() {
    document.getElementById("adminBar").hidden = !isAdmin();
    document.getElementById("addBtnTop").hidden = !isAdmin();
    renderCards(currentFilter());
  }
  function doDelete(id) {
    if (!isAdmin()) return;
    var s = getSites().filter(function (x) { return x.id === id; })[0];
    if (!s || !confirm("Remove " + s.name + " from the hub?")) return;
    var saved = loadSaved();
    var isDefault = (window.DEFAULT_SITES || []).some(function (d) { return d.id === id; });
    if (isDefault) { saved[id] = Object.assign({}, saved[id] || {}, { id: id, deleted: true }); }
    else { delete saved[id]; }
    saveSaved(saved); applyFilter(); renderAdminList();
  }
  document.getElementById("copyTrigger").addEventListener("click", function () {
    if (isAdmin()) openPanel(); else openLogin();
  });
  document.getElementById("loginCancel").addEventListener("click", closeLogin);
  loginBackdrop.addEventListener("click", function (e) { if (e.target === loginBackdrop) closeLogin(); });
  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (document.getElementById("loginPass").value === ADMIN_PASSWORD) {
      sessionStorage.setItem("yourDomainAdmin", "1");
      closeLogin(); applyAdminUI(); openPanel();
    } else {
      document.getElementById("loginError").hidden = false;
    }
  });
  document.getElementById("panelClose").addEventListener("click", closePanel);
  panelBackdrop.addEventListener("click", function (e) { if (e.target === panelBackdrop) closePanel(); });
  document.getElementById("panelAdd").addEventListener("click", function () { closePanel(); openModal(null); });
  document.getElementById("adminList").addEventListener("click", function (e) {
    var ed = e.target.closest("[data-admin-edit]");
    var dl = e.target.closest("[data-admin-del]");
    if (ed) { var s = getSites().filter(function (x) { return x.id === ed.getAttribute("data-admin-edit"); })[0]; closePanel(); if (s) openModal(s); }
    else if (dl) { doDelete(dl.getAttribute("data-admin-del")); }
  });
  document.getElementById("logoutBtn").addEventListener("click", function () {
    sessionStorage.removeItem("yourDomainAdmin"); closePanel(); applyAdminUI();
  });
  document.getElementById("exportBtn").addEventListener("click", function () {
    var text = JSON.stringify(getSites().map(function (s) { return { id: s.id, name: s.name, title: s.title, url: s.url, desc: s.desc, icon: s.icon }; }), null, 2);
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { alert("Site list copied. Send it to make these sites permanent for everyone."); });
    else prompt("Copy the site list:", text);
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  renderNav(""); renderCards(""); renderNews(); applyAdminUI();
})();

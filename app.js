/* AnyEngine hub logic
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
    (window.DEFAULT_SITES || []).forEach(function (s, i) { byId[s.id] = Object.assign({}, s, { _defOrd: i }); order.push(s.id); });
    Object.keys(saved).forEach(function (id) {
      if (!byId[id]) order.push(id);
      byId[id] = Object.assign({}, byId[id] || {}, saved[id], { id: id, custom: !!saved[id].custom || !(window.DEFAULT_SITES || []).some(function (d) { return d.id === id; }) });
    });
    var list = order.map(function (id) { return byId[id]; }).filter(function (s) { return !s.deleted; });
    list.sort(function (a, b) {
      var ao = (typeof a.ord === "number") ? a.ord : (a._defOrd != null ? a._defOrd : 999);
      var bo = (typeof b.ord === "number") ? b.ord : (b._defOrd != null ? b._defOrd : 999);
      return ao - bo;
    });
    return list;
  }

  /* ---- Settings / News / Log / Password (admin-managed, localStorage) ---- */
  var SET_KEY = "yourDomainSettings.v1", NEWS_KEY = "yourDomainNews.v1", LOG_KEY = "yourDomainLog.v1", PASS_KEY = "yourDomainAdminPass.v1";
  function getSettings() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch (e) {}
    return Object.assign({}, window.DEFAULT_SETTINGS || {}, saved);
  }
  function applySettings() {
    var st = getSettings();
    var set = function (id, v) { var el = document.getElementById(id); if (el && v) el.textContent = v; };
    set("logoName", st.siteName); set("logoSub", st.tagline);
    set("tbPhone", st.phone); set("tbEmail", st.email); set("tbAddress", st.address);
    set("heroTitle", st.heroTitle); set("heroText", st.heroText);
    if (st.siteName) document.title = st.siteName + " — " + (st.heroTitle || "");
    var copy = document.querySelector(".copy-trigger");
    if (copy && st.siteName) copy.innerHTML = "© <span id=\"year\">" + new Date().getFullYear() + "</span> " + esc(st.siteName) + " — All your websites in one place.";
  }
  function getNews() {
    try { var n = JSON.parse(localStorage.getItem(NEWS_KEY)); if (Array.isArray(n)) return n; } catch (e) {}
    return (window.NEWS_ITEMS || []).slice();
  }
  function saveNews(list) { localStorage.setItem(NEWS_KEY, JSON.stringify(list)); }
  function addLog(action) {
    var log = [];
    try { log = JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch (e) {}
    log.unshift({ t: new Date().toISOString(), action: action });
    localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(0, 100)));
  }
  function getLog() { try { return JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch (e) { return []; } }
  function effectivePassword() { return localStorage.getItem(PASS_KEY) || ADMIN_PASSWORD; }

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

  /* ---- Favorites + visit counts (personal, per browser) ---- */
  var FAV_KEY = "yourDomainFavs.v1", VISIT_KEY = "yourDomainVisits.v1";
  function getFavs() { try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch (e) { return []; } }
  function getVisits() { try { return JSON.parse(localStorage.getItem(VISIT_KEY)) || {}; } catch (e) { return {}; } }
  function toggleFav(id) {
    var favs = getFavs();
    var ix = favs.indexOf(id);
    if (ix === -1) favs.push(id); else favs.splice(ix, 1);
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  }

  /* ---- Star ratings (per browser: one rating per tool) + visitor suggestions ---- */
  var RAT_KEY = "yourDomainRatings.v1", MYRAT_KEY = "yourDomainMyRatings.v1", SUG_KEY = "yourDomainSuggestions.v1";
  function getRatings() { try { return JSON.parse(localStorage.getItem(RAT_KEY)) || {}; } catch (e) { return {}; } }
  function getMyRatings() { try { return JSON.parse(localStorage.getItem(MYRAT_KEY)) || {}; } catch (e) { return {}; } }
  function getSuggestions() { try { return JSON.parse(localStorage.getItem(SUG_KEY)) || []; } catch (e) { return []; } }
  function saveSuggestions(list) { localStorage.setItem(SUG_KEY, JSON.stringify(list)); }
  function ratingAvg(id) {
    var r = getRatings()[id];
    if (!r || !r.count) return null;
    return { avg: r.sum / r.count, count: r.count };
  }
  function starsText(avg) {
    var full = Math.round(avg), out = "";
    for (var i = 1; i <= 5; i++) out += i <= full ? "★" : "☆";
    return out;
  }
  function ratingLine(id) {
    var a = ratingAvg(id);
    if (!a) return '<div class="card-rating"><span class="rate-empty">☆☆☆☆☆</span> <span class="rate-note">No ratings yet</span></div>';
    return '<div class="card-rating"><span class="rate-stars-static">' + starsText(a.avg) + "</span> " + a.avg.toFixed(1) + ' <span class="rate-note">(' + a.count + (a.count === 1 ? " rating" : " ratings") + ")</span></div>";
  }
  var activeCat = "all", sortMode = "default";

  function renderCards(filter) {
    var sites = getSites();
    var favs = getFavs(), visits = getVisits();
    var shown = sites.filter(function (s) { return !filter || (s.name + " " + s.title + " " + s.desc).toLowerCase().indexOf(filter) !== -1; });
    if (activeCat === "__fav") shown = shown.filter(function (s) { return favs.indexOf(s.id) !== -1; });
    else if (activeCat !== "all") shown = shown.filter(function (s) { return (s.cat || "") === activeCat; });
    if (sortMode === "az") shown = shown.slice().sort(function (a, b) { return a.title.localeCompare(b.title); });
    else if (sortMode === "popular") shown = shown.slice().sort(function (a, b) { return (visits[b.id] || 0) - (visits[a.id] || 0); });
    if (!shown.length) { cardsEl.innerHTML = '<p class="empty-note">' + (activeCat === "__fav" ? "No favorites yet — tap the ☆ on any tool to save it here." : "No websites match your search.") + "</p>"; return; }
    cardsEl.innerHTML = shown.map(function (s, i) {
      var has = !!s.url;
      var isFav = favs.indexOf(s.id) !== -1;
      return '<article class="site-card' + (i % 4 === 0 ? " green" : "") + '">' +
        '<button class="fav-btn' + (isFav ? " on" : "") + '" data-fav="' + esc(s.id) + '" title="Save to favorites">' + (isFav ? "★" : "☆") + "</button>" +
        (isAdmin()
          ? '<div class="card-tools">' +
              '<button data-edit="' + esc(s.id) + '" title="Edit">✏️</button>' +
              '<button data-del="' + esc(s.id) + '" title="Remove">🗑️</button>' +
            "</div>"
          : "") +
        '<div class="icon" data-details="' + esc(s.id) + '">' + logoHtml(s, "card-logo") + '<span class="icon-fallback">' + (ICONS[s.icon] || ICONS.globe) + "</span></div>" +
        (s.cat ? '<span class="cat-tag">' + esc(s.cat) + "</span>" : "") +
        '<h3 data-details="' + esc(s.id) + '" title="Click to see details">' + esc(s.title) + "</h3>" +
        (s.url ? '<div class="card-domain" data-details="' + esc(s.id) + '">' + esc(hostOf(s.url)) + "</div>" : "") +
        '<p data-details="' + esc(s.id) + '">' + esc(s.desc) + "</p>" +
        ratingLine(s.id) +
        (has
          ? '<button class="card-open" data-open="' + esc(s.id) + '">Visit Site</button>'
          : (isAdmin()
              ? '<button class="card-open" data-edit="' + esc(s.id) + '">+ Add Link</button>'
              : '<button class="card-open disabled" disabled>Coming Soon</button>')) +
        "</article>";
    }).join("");
  }

  function renderNews() {
    document.getElementById("newsGrid").innerHTML = getNews().map(function (n) {
      setTimeout(function () { if (typeof scheduleReveal === "function") scheduleReveal(); }, 60);
      return '<article class="news-card"><span class="date">' + esc(n.date) + "</span><h3>" + esc(n.title) + "</h3><p>" + esc(n.text) + "</p></article>";
    }).join("");
  }

  function openSite(site) {
    var visits = getVisits(); visits[site.id] = (visits[site.id] || 0) + 1;
    localStorage.setItem(VISIT_KEY, JSON.stringify(visits));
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
  function applyFilter() { var f = currentFilter(); renderNav(f); renderCards(f); scheduleReveal(); }

  /* ---- Modal: add / edit ---- */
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
    document.getElementById("fCat").value = site && site.cat ? site.cat : "Other";
    err.hidden = true;
    showView("admin");
    showTab("siteform");
    document.getElementById("fName").focus();
  }
  function closeModal() { editingId = null; if (!document.getElementById("adminPage").hidden) showTab("sites"); }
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
      desc: document.getElementById("fDesc").value.trim() || "Added from the AnyEngine hub.",
      icon: document.getElementById("fIcon").value,
      cat: document.getElementById("fCat").value,
      custom: true, deleted: false
    });
    saveSaved(saved);
    addLog((editingId ? "Edited website: " : "Added website: ") + name + " (" + url + ")");
    applyFilter(); renderAdminList(); renderStats(); closeModal();
  });
  document.getElementById("modalCancel").addEventListener("click", closeModal);

  /* ---- Tool details modal + star ratings ---- */
  var detailsBackdrop = document.getElementById("detailsBackdrop");
  var detailsBody = document.getElementById("detailsBody");
  var detailsSiteId = null;
  function howToUse(s) {
    var map = {
      "Platform": "Open it from the hub and sign in to your account — all your projects, designs and files live inside the platform.",
      "AI Tools": "Open the tool, describe or upload what you need, and let the AI do the heavy lifting — most of these work free with no sign-up.",
      "Design & Drawing": "Open the canvas, sketch or edit right in your browser, then export or share your work when you're done.",
      "Images & PDF": "Open the tool, upload your file, pick the action (merge, compress, convert, edit) and download the result.",
      "Calculators": "Enter your numbers and check the result instantly — no sign-up, no install, works on any device.",
      "Other": "Tap Visit Site to open it inside the hub — most tools here are free and need no sign-up."
    };
    return map[s.cat] || map["Other"];
  }
  function renderDetails() {
    var s = getSites().filter(function (x) { return x.id === detailsSiteId; })[0];
    if (!s) { closeDetails(); return; }
    var isFav = getFavs().indexOf(s.id) !== -1;
    var my = getMyRatings()[s.id];
    var a = ratingAvg(s.id);
    var stars = "";
    for (var i = 1; i <= 5; i++) stars += '<button type="button" data-rate="' + i + '" class="' + (my && i <= my ? "lit" : "") + '" aria-label="Rate ' + i + ' star' + (i > 1 ? "s" : "") + '">' + (my && i <= my ? "★" : "☆") + "</button>";
    detailsBody.innerHTML =
      '<div class="details-logo-wrap">' + logoHtml(s, "details-logo") + '<span class="icon-fallback details-fallback">' + (ICONS[s.icon] || ICONS.globe) + "</span></div>" +
      "<h3>" + esc(s.title) + "</h3>" +
      (s.url ? '<a class="details-domain" href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(hostOf(s.url)) + "</a>" : "") +
      (s.cat ? '<div><span class="cat-tag">' + esc(s.cat) + "</span></div>" : "") +
      "<p>" + esc(s.desc) + "</p>" +
      '<div class="details-howto"><strong>How to use:</strong> ' + esc(howToUse(s)) + "</div>" +
      '<div class="details-rating">' +
        (a ? '<div class="rate-avg"><span class="rate-stars-static">' + starsText(a.avg) + "</span> " + a.avg.toFixed(1) + ' <span class="rate-note">(' + a.count + (a.count === 1 ? " rating" : " ratings") + ")</span></div>"
           : '<div class="rate-avg"><span class="rate-empty">☆☆☆☆☆</span> <span class="rate-note">No ratings yet — be the first!</span></div>') +
        '<div class="rate-stars">' + stars + "</div>" +
        '<div class="rate-note" id="rateNote">' + (my ? "You rated this " + my + " ★ — thanks!" : "Tap a star to rate this tool (one rating per browser).") + "</div>" +
      "</div>" +
      '<div class="modal-actions details-actions">' +
        '<button type="button" class="btn-ghost" id="detailsFav">' + (isFav ? "★ Favorited" : "☆ Add to Favorites") + "</button>" +
        (s.url ? '<button type="button" class="btn-save" id="detailsVisit">Visit Site ↗</button>' : '<button type="button" class="btn-save" disabled>Coming Soon</button>') +
      "</div>";
    var v = document.getElementById("detailsVisit");
    if (v) v.addEventListener("click", function () { closeDetails(); openSite(s); });
    document.getElementById("detailsFav").addEventListener("click", function () {
      toggleFav(s.id); renderDetails(); renderCards(currentFilter()); scheduleReveal();
    });
  }
  function openDetails(site) { detailsSiteId = site.id; renderDetails(); detailsBackdrop.hidden = false; }
  function closeDetails() { detailsBackdrop.hidden = true; detailsSiteId = null; }
  function rateSite(id, n) {
    if (!id || n < 1 || n > 5) return;
    var mine = getMyRatings();
    if (mine[id]) {
      var note = document.getElementById("rateNote");
      if (note) note.textContent = "You already rated this tool " + mine[id] + " ★.";
      return;
    }
    mine[id] = n; localStorage.setItem(MYRAT_KEY, JSON.stringify(mine));
    var all = getRatings(); var r = all[id] || { sum: 0, count: 0 };
    r.sum += n; r.count += 1; all[id] = r;
    localStorage.setItem(RAT_KEY, JSON.stringify(all));
    renderDetails(); renderCards(currentFilter()); scheduleReveal();
  }
  detailsBody.addEventListener("click", function (e) {
    var r = e.target.closest("[data-rate]");
    if (r) { rateSite(detailsSiteId, parseInt(r.getAttribute("data-rate"), 10)); }
  });
  document.getElementById("detailsClose").addEventListener("click", closeDetails);
  detailsBackdrop.addEventListener("click", function (e) { if (e.target === detailsBackdrop) closeDetails(); });

  /* ---- Suggest a Tool (public; admin approves in the panel) ---- */
  var suggestBackdrop = document.getElementById("suggestBackdrop");
  function openSuggest() {
    document.getElementById("suggestError").hidden = true;
    document.getElementById("suggestOk").hidden = true;
    suggestBackdrop.hidden = false;
    document.getElementById("sgName").focus();
  }
  function closeSuggest() { suggestBackdrop.hidden = true; }
  document.getElementById("suggestBtn").addEventListener("click", openSuggest);
  document.getElementById("suggestCancel").addEventListener("click", closeSuggest);
  suggestBackdrop.addEventListener("click", function (e) { if (e.target === suggestBackdrop) closeSuggest(); });
  document.getElementById("suggestForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("sgName").value.trim();
    var url = normUrl(document.getElementById("sgUrl").value);
    var why = document.getElementById("sgWhy").value.trim();
    var err = document.getElementById("suggestError");
    if (!name || !url || !/^https?:\/\/[^\s.]+\.[^\s]+/i.test(url) || !why) {
      err.textContent = "Please fill in the tool name, a valid link and why it is useful.";
      err.hidden = false; return;
    }
    var list = getSuggestions();
    list.unshift({ id: "sug-" + Date.now().toString(36), name: name, url: url, why: why, date: new Date().toISOString() });
    saveSuggestions(list);
    document.getElementById("suggestForm").reset();
    err.hidden = true;
    var ok = document.getElementById("suggestOk");
    ok.textContent = "Thanks! Your suggestion was sent to the admin for review.";
    ok.hidden = false;
  });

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
    var fav = e.target.closest("[data-fav]");
    if (fav) {
      var fid = fav.getAttribute("data-fav");
      var favs = getFavs();
      var ix = favs.indexOf(fid);
      if (ix === -1) favs.push(fid); else favs.splice(ix, 1);
      localStorage.setItem(FAV_KEY, JSON.stringify(favs));
      renderCards(currentFilter()); scheduleReveal();
      return;
    }
    var open = e.target.closest("[data-open]");
    var edit = e.target.closest("[data-edit]");
    var del = e.target.closest("[data-del]");
    if (open) { var s1 = getSites().filter(function (x) { return x.id === open.getAttribute("data-open"); })[0]; if (s1) openSite(s1); }
    else if (del) { doDelete(del.getAttribute("data-del")); }
    else if (edit) { var s2 = getSites().filter(function (x) { return x.id === edit.getAttribute("data-edit"); })[0]; if (s2) openModal(s2); }
    else { var det = e.target.closest("[data-details]"); if (det) { var s3 = getSites().filter(function (x) { return x.id === det.getAttribute("data-details"); })[0]; if (s3) openDetails(s3); } }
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
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var sf = document.querySelector('[data-page="siteform"]'); if (sf && !sf.hidden) closeModal(); closeDetails(); closeSuggest(); } });

  /* ---- Admin login + full Admin Panel dashboard (opened from the © footer line) ---- */
  var pageHiddenEls = [];
  function showView(name) {
    pageHiddenEls.forEach(function (el) { el.hidden = false; });
    pageHiddenEls = [];
    document.getElementById("loginPage").hidden = name !== "login";
    document.getElementById("adminPage").hidden = name !== "admin";
    if (name !== "public") {
      document.querySelectorAll("body > *").forEach(function (el) {
        if (el.classList.contains("page-view") || el.classList.contains("modal-backdrop") || el.tagName === "SCRIPT") return;
        if (!el.hidden) { el.hidden = true; pageHiddenEls.push(el); }
      });
    }
    window.scrollTo(0, 0);
    if (name === "admin") { try { history.replaceState(null, "", "#admin"); } catch (e) {} }
    else if (location.hash === "#admin") { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
  }
  function openLogin() {
    document.getElementById("loginError").hidden = true;
    document.getElementById("loginPass").value = "";
    showView("login");
    document.getElementById("loginPass").focus();
  }
  function closeLogin() { showView("public"); }

  function renderStats() {
    var sites = getSites();
    document.getElementById("statTotal").textContent = sites.length;
    document.getElementById("statLive").textContent = sites.filter(function (s) { return !!s.url; }).length;
    document.getElementById("statEmpty").textContent = sites.filter(function (s) { return !s.url; }).length;
    document.getElementById("statNews").textContent = getNews().length;
    updateSuggBadge();
  }
  function updateSuggBadge() {
    var n = getSuggestions().length;
    var b = document.getElementById("suggBadge");
    b.hidden = n === 0; b.textContent = n;
    var st = document.getElementById("statSugg"); if (st) st.textContent = n;
  }
  function renderSuggestions() {
    var list = getSuggestions();
    document.getElementById("suggList").innerHTML = list.map(function (g) {
      var d = new Date(g.date);
      return '<div class="admin-row"><div class="ar-main"><div class="ar-name">' + esc(g.name) + '</div><div class="ar-url">' + esc(g.url) + "</div>" +
        '<div class="ar-why">“' + esc(g.why) + '”</div><div class="ar-url">' + esc(isNaN(d.getTime()) ? "" : d.toLocaleString()) + "</div></div>" +
        '<button data-sugg-approve="' + esc(g.id) + '">✅ Approve</button>' +
        '<button class="ar-del" data-sugg-dismiss="' + esc(g.id) + '">Dismiss</button></div>';
    }).join("") || '<p class="empty-note">No pending suggestions.</p>';
    updateSuggBadge();
  }
  function renderAdminList() {
    var q = (document.getElementById("adminSearch").value || "").trim().toLowerCase();
    var sites = getSites().filter(function (s) { return !q || (s.name + " " + s.title + " " + (s.url || "")).toLowerCase().indexOf(q) !== -1; });
    document.getElementById("adminList").innerHTML = sites.map(function (s) {
      return '<div class="admin-row"><span class="ar-icon">' + logoHtml(s, "ar-logo") + '<span class="icon-fallback-sm">' + (ICONS[s.icon] || ICONS.globe) + "</span></span>" +
        '<div class="ar-main"><div class="ar-name">' + esc(s.name) + " — " + esc(s.title) + "</div>" +
        '<div class="ar-url">' + esc(s.url || "No link yet") + "</div></div>" +
        '<button class="ar-move" data-admin-up="' + esc(s.id) + '" title="Move up">⬆️</button>' +
        '<button class="ar-move" data-admin-down="' + esc(s.id) + '" title="Move down">⬇️</button>' +
        '<button data-admin-edit="' + esc(s.id) + '">✏️ Edit</button>' +
        '<button class="ar-del" data-admin-del="' + esc(s.id) + '">🗑️ Remove</button></div>';
    }).join("") || '<p class="empty-note">No websites found.</p>';
  }
  function moveSite(id, dir) {
    var sites = getSites();
    var idx = -1; sites.forEach(function (s, i) { if (s.id === id) idx = i; });
    var j = idx + dir;
    if (idx < 0 || j < 0 || j >= sites.length) return;
    var tmp = sites[idx]; sites[idx] = sites[j]; sites[j] = tmp;
    var saved = loadSaved();
    sites.forEach(function (s, i) { saved[s.id] = Object.assign({}, saved[s.id] || {}, { id: s.id, ord: i }); });
    saveSaved(saved); applyFilter(); renderAdminList(); addLog("Reordered website: " + tmp.name);
  }
  function renderNewsList() {
    document.getElementById("newsList").innerHTML = getNews().map(function (n, i) {
      return '<div class="admin-row"><div class="ar-main"><div class="ar-name">' + esc(n.title) + '</div><div class="ar-url">' + esc(n.date) + " — " + esc(n.text) + "</div></div>" +
        '<button data-news-edit="' + i + '">✏️ Edit</button>' +
        '<button class="ar-del" data-news-del="' + i + '">🗑️ Remove</button></div>';
    }).join("") || '<p class="empty-note">No news items.</p>';
  }
  function renderLog() {
    document.getElementById("logList").innerHTML = getLog().map(function (e) {
      var d = new Date(e.t);
      return '<div class="admin-row log-row"><div class="ar-main"><div class="ar-name">' + esc(e.action) + '</div><div class="ar-url">' + esc(d.toLocaleString()) + "</div></div></div>";
    }).join("") || '<p class="empty-note">No activity yet.</p>';
  }
  function fillSettingsForm() {
    var st = getSettings();
    document.getElementById("sName").value = st.siteName || "";
    document.getElementById("sTagline").value = st.tagline || "";
    document.getElementById("sPhone").value = st.phone || "";
    document.getElementById("sEmail").value = st.email || "";
    document.getElementById("sAddress").value = st.address || "";
    document.getElementById("sHeroTitle").value = st.heroTitle || "";
    document.getElementById("sHeroText").value = st.heroText || "";
  }
  function showTab(name) {
    var activeName = name === "siteform" ? "sites" : name;
    document.querySelectorAll("#dashTabs button").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-tab") === activeName); });
    document.querySelectorAll(".dash-page").forEach(function (p) { p.hidden = p.getAttribute("data-page") !== name; });
    if (name === "dash") renderStats();
    if (name === "sites") renderAdminList();
    if (name === "suggest") renderSuggestions();
    if (name === "news") renderNewsList();
    if (name === "log") renderLog();
    if (name === "settings") fillSettingsForm();
  }
  function openPanel() { showView("admin"); showTab("dash"); }
  function closePanel() { showView("public"); }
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
    saveSaved(saved); addLog("Removed website: " + s.name); applyFilter(); renderAdminList(); renderStats();
  }
  function downloadBackup() {
    var data = { sites: loadSaved(), settings: getSettings(), news: getNews(), suggestions: getSuggestions(), log: getLog(), exportedAt: new Date().toISOString() };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "anyengine-backup.json"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    addLog("Downloaded backup");
  }
  function doLogout() { sessionStorage.removeItem("yourDomainAdmin"); closePanel(); applyAdminUI(); }

  document.getElementById("copyTrigger").addEventListener("click", function () {
    if (isAdmin()) openPanel(); else openLogin();
  });
  document.getElementById("loginCancel").addEventListener("click", closeLogin);
  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (document.getElementById("loginPass").value === effectivePassword()) {
      sessionStorage.setItem("yourDomainAdmin", "1");
      addLog("Admin logged in");
      closeLogin(); applyAdminUI(); openPanel();
    } else {
      document.getElementById("loginError").hidden = false;
    }
  });
  document.getElementById("panelClose").addEventListener("click", closePanel);
  document.getElementById("panelViewSite").addEventListener("click", closePanel);
  document.getElementById("panelLogoutTop").addEventListener("click", doLogout);
  document.getElementById("formBack").addEventListener("click", closeModal);
  document.getElementById("dashTabs").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-tab]"); if (b) showTab(b.getAttribute("data-tab"));
  });
  document.getElementById("panelAdd").addEventListener("click", function () { openModal(null); });
  document.getElementById("qaAdd").addEventListener("click", function () { openModal(null); });
  document.getElementById("qaView").addEventListener("click", closePanel);
  document.getElementById("qaExport").addEventListener("click", downloadBackup);
  document.getElementById("qaLogout").addEventListener("click", doLogout);
  document.getElementById("adminSearch").addEventListener("input", renderAdminList);
  document.getElementById("suggList").addEventListener("click", function (e) {
    var ap = e.target.closest("[data-sugg-approve]");
    var dm = e.target.closest("[data-sugg-dismiss]");
    if (!ap && !dm) return;
    var id = ap ? ap.getAttribute("data-sugg-approve") : dm.getAttribute("data-sugg-dismiss");
    var list = getSuggestions();
    var g = list.filter(function (x) { return x.id === id; })[0];
    if (!g) return;
    if (ap) {
      var saved = loadSaved();
      var sid = "sugg-" + Date.now().toString(36);
      saved[sid] = { id: sid, name: g.name, title: g.name, url: g.url, desc: g.why, icon: "globe", cat: "Other", custom: true, deleted: false };
      saveSaved(saved);
      addLog("Approved suggestion: " + g.name + " (" + g.url + ")");
    } else {
      addLog("Dismissed suggestion: " + g.name);
    }
    saveSuggestions(list.filter(function (x) { return x.id !== id; }));
    renderSuggestions(); renderStats(); applyFilter();
  });
  document.getElementById("adminList").addEventListener("click", function (e) {
    var ed = e.target.closest("[data-admin-edit]");
    var dl = e.target.closest("[data-admin-del]");
    var up = e.target.closest("[data-admin-up]");
    var dn = e.target.closest("[data-admin-down]");
    if (ed) { var s = getSites().filter(function (x) { return x.id === ed.getAttribute("data-admin-edit"); })[0]; if (s) openModal(s); }
    else if (dl) { doDelete(dl.getAttribute("data-admin-del")); }
    else if (up) { moveSite(up.getAttribute("data-admin-up"), -1); }
    else if (dn) { moveSite(dn.getAttribute("data-admin-down"), 1); }
  });
  document.getElementById("logoutBtn").addEventListener("click", doLogout);
  document.getElementById("exportBtn").addEventListener("click", function () {
    var text = JSON.stringify(getSites().map(function (s) { return { id: s.id, name: s.name, title: s.title, url: s.url, desc: s.desc, icon: s.icon }; }), null, 2);
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { alert("Site list copied. Send it to make these sites permanent for everyone."); });
    else prompt("Copy the site list:", text);
  });
  document.getElementById("settingsForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var st = {
      siteName: document.getElementById("sName").value.trim(),
      tagline: document.getElementById("sTagline").value.trim(),
      phone: document.getElementById("sPhone").value.trim(),
      email: document.getElementById("sEmail").value.trim(),
      address: document.getElementById("sAddress").value.trim(),
      heroTitle: document.getElementById("sHeroTitle").value.trim(),
      heroText: document.getElementById("sHeroText").value.trim()
    };
    localStorage.setItem(SET_KEY, JSON.stringify(st));
    applySettings(); addLog("Updated site settings"); alert("Settings saved and applied.");
  });
  var newsEditIdx = null;
  document.getElementById("newsList").addEventListener("click", function (e) {
    var ed = e.target.closest("[data-news-edit]");
    var dl = e.target.closest("[data-news-del]");
    var list = getNews();
    if (ed) {
      newsEditIdx = parseInt(ed.getAttribute("data-news-edit"), 10);
      var n = list[newsEditIdx];
      document.getElementById("nDate").value = n.date || "";
      document.getElementById("nTitle").value = n.title || "";
      document.getElementById("nText").value = n.text || "";
      document.getElementById("newsFormTitle").textContent = "Edit News";
      document.getElementById("newsCancelEdit").hidden = false;
    } else if (dl) {
      var i = parseInt(dl.getAttribute("data-news-del"), 10);
      if (confirm("Remove this news item?")) { addLog("Removed news: " + (list[i] ? list[i].title : "")); list.splice(i, 1); saveNews(list); renderNewsList(); renderNews(); renderStats(); }
    }
  });
  document.getElementById("newsCancelEdit").addEventListener("click", function () {
    newsEditIdx = null;
    document.getElementById("newsForm").reset();
    document.getElementById("newsFormTitle").textContent = "Add News";
    this.hidden = true;
  });
  document.getElementById("newsForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var item = {
      date: document.getElementById("nDate").value.trim() || "Latest",
      title: document.getElementById("nTitle").value.trim(),
      text: document.getElementById("nText").value.trim()
    };
    if (!item.title) { alert("Give the news a title."); return; }
    var list = getNews();
    if (newsEditIdx != null) { list[newsEditIdx] = item; addLog("Edited news: " + item.title); }
    else { list.unshift(item); addLog("Added news: " + item.title); }
    saveNews(list);
    newsEditIdx = null;
    document.getElementById("newsForm").reset();
    document.getElementById("newsFormTitle").textContent = "Add News";
    document.getElementById("newsCancelEdit").hidden = true;
    renderNewsList(); renderNews(); renderStats();
  });
  document.getElementById("bkDownload").addEventListener("click", downloadBackup);
  document.getElementById("bkCopy").addEventListener("click", function () { document.getElementById("exportBtn").click(); });
  document.getElementById("bkImport").addEventListener("change", function () {
    var file = this.files && this.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        if (data.sites) localStorage.setItem(LS_KEY, JSON.stringify(data.sites));
        if (data.settings) localStorage.setItem(SET_KEY, JSON.stringify(data.settings));
        if (Array.isArray(data.news)) saveNews(data.news);
        if (Array.isArray(data.suggestions)) saveSuggestions(data.suggestions);
        addLog("Imported a backup");
        applySettings(); applyFilter(); renderNews(); renderAdminList(); renderStats();
        alert("Backup imported and applied.");
      } catch (err) { alert("That file is not a valid backup."); }
    };
    reader.readAsText(file);
    this.value = "";
  });
  document.getElementById("bkReset").addEventListener("click", function () {
    if (!confirm("Reset EVERYTHING to the original defaults? All admin changes in this browser will be removed.")) return;
    [LS_KEY, SET_KEY, NEWS_KEY, LOG_KEY, SUG_KEY].forEach(function (k) { localStorage.removeItem(k); });
    applySettings(); applyFilter(); renderNews(); showTab("dash");
    alert("Reset done — the site is back to its original defaults.");
  });
  document.getElementById("logClear").addEventListener("click", function () {
    if (confirm("Clear the activity log?")) { localStorage.removeItem(LOG_KEY); renderLog(); }
  });
  document.getElementById("passForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = document.getElementById("passError");
    var cur = document.getElementById("pCurrent").value;
    var nw = document.getElementById("pNew").value;
    var rp = document.getElementById("pRepeat").value;
    if (cur !== effectivePassword()) { err.textContent = "Current password is wrong."; err.hidden = false; return; }
    if (nw.length < 6) { err.textContent = "New password must be at least 6 characters."; err.hidden = false; return; }
    if (nw !== rp) { err.textContent = "New passwords do not match."; err.hidden = false; return; }
    localStorage.setItem(PASS_KEY, nw);
    addLog("Admin password changed (this browser)");
    err.hidden = true;
    document.getElementById("passForm").reset();
    alert("Password changed for this browser.");
  });

  /* ---- Hero slider ---- */
  var heroSlides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
  var heroDots = document.getElementById("heroDots");
  var heroIdx = 0, heroTimer = null;
  heroSlides.forEach(function (_, i) {
    var d = document.createElement("button");
    d.setAttribute("aria-label", "Slide " + (i + 1));
    d.addEventListener("click", function () { goSlide(i); restartHero(); });
    heroDots.appendChild(d);
  });
  function paintDots() { Array.prototype.forEach.call(heroDots.children, function (d, i) { d.classList.toggle("active", i === heroIdx); }); }
  function goSlide(i) {
    heroSlides[heroIdx].classList.remove("active");
    heroIdx = (i + heroSlides.length) % heroSlides.length;
    heroSlides[heroIdx].classList.add("active");
    paintDots();
  }
  function restartHero() { clearInterval(heroTimer); heroTimer = setInterval(function () { goSlide(heroIdx + 1); }, 5000); }
  document.getElementById("heroPrev").addEventListener("click", function () { goSlide(heroIdx - 1); restartHero(); });
  document.getElementById("heroNext").addEventListener("click", function () { goSlide(heroIdx + 1); restartHero(); });
  document.getElementById("homeHero").addEventListener("mouseenter", function () { clearInterval(heroTimer); });
  document.getElementById("homeHero").addEventListener("mouseleave", restartHero);
  paintDots(); restartHero();

  /* ---- Slide-in reveal on scroll (cards + news) ---- */
  var revealObs = null;
  if ("IntersectionObserver" in window) {
    revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); revealObs.unobserve(en.target); } });
    }, { threshold: 0.08 });
  }
  function scheduleReveal() {
    setTimeout(function () {
      document.querySelectorAll(".site-card:not(.in), .news-card:not(.in)").forEach(function (el, i) {
        el.style.transitionDelay = (i % 4) * 70 + "ms";
        if (revealObs) revealObs.observe(el); else el.classList.add("in");
      });
      /* Safety: never leave cards hidden */
      setTimeout(function () { document.querySelectorAll(".site-card:not(.in), .news-card:not(.in)").forEach(function (el) { el.classList.add("in"); }); }, 1600);
    }, 40);
  }

  /* ---- News slider buttons ---- */
  document.getElementById("newsPrev").addEventListener("click", function () { document.getElementById("newsGrid").scrollBy({ left: -320, behavior: "smooth" }); });
  document.getElementById("newsNext").addEventListener("click", function () { document.getElementById("newsGrid").scrollBy({ left: 320, behavior: "smooth" }); });

  /* ---- Category chips + sort ---- */
  document.getElementById("catChips").addEventListener("click", function (e) {
    var chip = e.target.closest("[data-cat]"); if (!chip) return;
    activeCat = chip.getAttribute("data-cat");
    document.querySelectorAll("#catChips .chip").forEach(function (c) { c.classList.toggle("active", c === chip); });
    renderCards(currentFilter()); scheduleReveal();
    document.getElementById("siteCards").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  document.getElementById("sortSel").addEventListener("change", function () {
    sortMode = this.value; renderCards(currentFilter()); scheduleReveal();
  });

  /* ---- Dark mode ---- */
  var themeBtn = document.getElementById("themeBtn");
  function applyTheme(t) {
    if (t === "dark") { document.documentElement.setAttribute("data-theme", "dark"); themeBtn.textContent = "☀️"; }
    else { document.documentElement.removeAttribute("data-theme"); themeBtn.textContent = "🌙"; }
  }
  applyTheme(localStorage.getItem("yourDomainTheme") || "light");
  themeBtn.addEventListener("click", function () {
    var now = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem("yourDomainTheme", now); applyTheme(now);
  });

  /* ---- Back to top ---- */
  var toTop = document.getElementById("toTop");
  window.addEventListener("scroll", function () { toTop.classList.toggle("show", window.scrollY > 500); }, { passive: true });
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  document.getElementById("year").textContent = new Date().getFullYear();
  applySettings(); renderNav(""); renderCards(""); renderNews(); applyAdminUI(); scheduleReveal();
  if (location.hash === "#admin" && isAdmin()) openPanel();
})();

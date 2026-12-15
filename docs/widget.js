/* Instagram-Feed-Widget – wird von GitHub Pages geladen.
   Einstellungen NICHT hier ändern, sondern in config.json (gleicher Ordner). */
(function () {
  // Ordner, aus dem widget.js geladen wurde (Fallback, falls data-src fehlt)
  var SCRIPT_BASE = ((document.currentScript && document.currentScript.src) || "").replace(/[^\/]*$/, "");

  var DEFAULTS = {
    "feedUrl": "",
    "accessToken": "",
    "layout": "grid",
    "columns": 3,
    "columnsMobile": 2,
    "initialCount": 9,
    "loadMoreCount": 6,
    "gap": 6,
    "radius": 10,
    "accent": "#e1306c",
    "accentText": "#ffffff",
    "showHeader": true,
    "showCounts": true,
    "includeHashtags": [],
    "includeMode": "any",
    "excludeHashtags": [],
    "followText": "Folgen",
    "loadMoreText": "Mehr laden",
    "feedFile": "feed.json",
    "cacheMinutes": 60
  };

  var CSS = ".igw-root{text-align:left;--igw-accent:#e1306c;--igw-radius:10px;--igw-gap:6px;--igw-text:#1a1a1a;--igw-muted:#6b6b6b;\n  font-family:-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;color:var(--igw-text);width:100%;max-width:min(1100px, calc(100vw - 24px));margin:0 auto;box-sizing:border-box;overflow:hidden}\n.igw-root *{box-sizing:border-box}\n.igw-head{display:flex;align-items:center;gap:14px;padding:4px 2px 16px;flex-wrap:wrap}\n.igw-avatar{width:56px;height:56px;border-radius:50%;object-fit:cover;padding:2px;background:linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)}\n.igw-avatar-in{width:100%;height:100%;border-radius:50%;border:2px solid #fff;object-fit:cover;display:block}\n.igw-id{flex:1;min-width:0}\n.igw-user{font-weight:700;font-size:17px;line-height:1.2;overflow-wrap:anywhere}\n.igw-stats{font-size:13px;color:var(--igw-muted);margin-top:3px}\n.igw-follow{background:var(--igw-accent)!important;color:var(--igw-accent-text,#fff)!important;text-decoration:none!important;font-weight:600;font-size:14px;padding:9px 18px;border-radius:999px;white-space:nowrap;transition:filter .2s}\n.igw-follow:hover{filter:brightness(1.1)}\n.igw-grid,.igw-slider{--igw-c:var(--igw-cols,3)}\n.igw-grid{display:grid;grid-template-columns:repeat(var(--igw-c),minmax(0,1fr));gap:var(--igw-gap)}\n.igw-slider{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - (var(--igw-c) - 1)*var(--igw-gap))/var(--igw-c));gap:var(--igw-gap);overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}\n.igw-slider::-webkit-scrollbar{display:none}\n.igw-slider .igw-item{scroll-snap-align:start}\n.igw-item{min-width:0;position:relative;aspect-ratio:1/1;overflow:hidden;border-radius:var(--igw-radius);background:#eee;cursor:pointer;border:0;padding:0;display:block;width:100%}\n.igw-item img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .4s}\n.igw-item:hover img,.igw-item:focus-visible img{transform:scale(1.05)}\n.igw-ov{position:absolute;inset:0;background:rgba(0,0,0,.45);color:#fff;display:flex;align-items:center;justify-content:center;gap:18px;font-weight:600;font-size:15px;opacity:0;transition:opacity .25s}\n.igw-item:hover .igw-ov,.igw-item:focus-visible .igw-ov{opacity:1}\n.igw-ov span{display:flex;align-items:center;gap:6px}\n.igw-badge{position:absolute;top:8px;right:8px;width:22px;height:22px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}\n.igw-more-wrap{text-align:center;margin-top:16px}\n.igw-btn{background:#fff;border:1px solid #d6d6d6;color:var(--igw-text);font:inherit;font-size:14px;font-weight:600;padding:9px 22px;border-radius:999px;cursor:pointer}\n.igw-btn:hover{border-color:var(--igw-accent);color:var(--igw-accent)}\n.igw-msg{padding:24px;text-align:center;color:var(--igw-muted);font-size:14px;border:1px dashed #ccc;border-radius:var(--igw-radius)}\n.igw-skel{aspect-ratio:1/1;border-radius:var(--igw-radius);background:linear-gradient(90deg,#eee 25%,#f6f6f6 50%,#eee 75%);background-size:200% 100%;animation:igw-sh 1.2s infinite}\n@keyframes igw-sh{to{background-position:-200% 0}}\n/* Lightbox */\n.igw-lb{font-family:-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a;position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:20px}\n.igw-lb-box{background:#fff;border-radius:12px;overflow:hidden;display:flex;max-width:1000px;width:100%;max-height:90vh}\n.igw-lb-media{flex:1 1 60%;background:#000;position:relative;display:flex;align-items:center;justify-content:center;min-height:300px}\n.igw-lb-media img,.igw-lb-media video{max-width:100%;max-height:90vh;display:block}\n.igw-lb-side{flex:1 1 40%;display:flex;flex-direction:column;min-width:0}\n.igw-lb-top{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #eee;font-weight:600;font-size:14px}\n.igw-lb-top img{width:32px;height:32px;border-radius:50%;object-fit:cover}\n.igw-lb-cap{padding:14px 16px;font-size:14px;line-height:1.5;overflow-y:auto;flex:1;white-space:pre-wrap;word-wrap:break-word}\n.igw-lb-foot{padding:12px 16px;border-top:1px solid #eee;font-size:13px;color:var(--igw-muted);display:flex;justify-content:space-between;align-items:center;gap:10px}\n.igw-lb-foot a{color:var(--igw-accent);font-weight:600;text-decoration:none}\n.igw-x,.igw-nav{position:absolute;background:rgba(255,255,255,.9);border:0;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:20px;line-height:36px;text-align:center;color:#111;padding:0}\n.igw-x{top:14px;right:14px;position:fixed}\n.igw-nav{top:50%;transform:translateY(-50%)}\n.igw-prev{left:10px}.igw-next{right:10px}\n.igw-dots{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:5px}\n.igw-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.5)}\n.igw-dots i.on{background:#fff}\n@media (max-width:700px){\n  .igw-root .igw-grid,.igw-root .igw-slider{--igw-c:var(--igw-cols-m,2)}\n  .igw-lb{padding:0}\n  .igw-lb-box{flex-direction:column;max-height:100vh;height:100%;border-radius:0}\n  .igw-lb-media{flex:0 0 auto;max-height:60vh}\n  .igw-lb-media img,.igw-lb-media video{max-height:60vh}\n  .igw-ov{display:none}\n}\n";
  if (!document.getElementById("igw-style")) {
    var st = document.createElement("style");
    st.id = "igw-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  // Zeitstempel in 5-Minuten-Schritten: Änderungen kommen schnell an,
  // ohne dass jeder Seitenaufruf den Cache umgeht.
  var bucket = Math.floor(Date.now() / 3e5);
  function withV(u) { return u + (u.indexOf("?") > -1 ? "&" : "?") + "v=" + bucket; }

  // Jedes Element mit class="igw-root" (oder id="igw-root") wird ein eigenes Widget.
  var roots = document.querySelectorAll(".igw-root, .igw-root");
  for (var i = 0; i < roots.length; i++) setup(roots[i]);

  function setup(root) {
    if (root.getAttribute("data-igw-ready")) return;
    root.setAttribute("data-igw-ready", "1");
    root.classList.add("igw-root");
    var BASE = root.getAttribute("data-src") || SCRIPT_BASE;
    if (BASE && BASE.slice(-1) !== "/") BASE += "/";
    var configFile = root.getAttribute("data-config") || "config.json";

    fetch(withV(BASE + configFile))
      .then(function (r) { if (!r.ok) throw new Error(configFile + ": HTTP " + r.status); return r.json(); })
      .catch(function (e) { console.warn("[Instagram-Widget] " + configFile + " nicht geladen, nutze Standardwerte", e); return {}; })
      .then(function (user) {
        var CONFIG = {};
        for (var k in DEFAULTS) CONFIG[k] = DEFAULTS[k];
        for (var k2 in user) if (k2.charAt(0) !== "_") CONFIG[k2] = user[k2];
        if (CONFIG.demo) { CONFIG.feedUrl = ""; CONFIG.accessToken = ""; }
        else if (!CONFIG.feedUrl && !CONFIG.accessToken) CONFIG.feedUrl = withV(BASE + (CONFIG.feedFile || "feed.json"));
        init(root, CONFIG);
      });
  }

  function init(root, CONFIG) {
  root.style.setProperty("--igw-accent", CONFIG.accent);
    root.style.setProperty("--igw-accent-text", CONFIG.accentText);
    root.style.setProperty("--igw-radius", CONFIG.radius + "px");
    root.style.setProperty("--igw-gap", CONFIG.gap + "px");
  
    var ICON = {
      heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-10-9.3C.3 8.4 2.2 4 6.2 4c2.2 0 3.6 1.3 4.3 2.4h3C14.2 5.3 15.6 4 17.8 4c4 0 5.9 4.4 4.2 7.7C19.5 16.4 12 21 12 21z"/></svg>',
      comment: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/></svg>',
      video: '<svg class="igw-badge" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
      album: '<svg class="igw-badge" viewBox="0 0 24 24" fill="currentColor"><path d="M4 7h12v13H4z" opacity=".9"/><path d="M8 3h12v13h-2V5H8z"/></svg>'
    };
  
    function esc(s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
    function num(n) {
      if (n == null) return "";
      if (n >= 1e6) return (n / 1e6).toFixed(1).replace(".0", "").replace(".", ",") + " Mio.";
      if (n >= 1e4) return (n / 1e3).toFixed(1).replace(".0", "").replace(".", ",") + " Tsd.";
      return n.toLocaleString("de-DE");
    }
    function thumb(m) { return m.media_type === "VIDEO" ? (m.thumbnail_url || m.media_url) : m.media_url; }
    function isAllowedUrl(u) { return typeof u === "string" && /^https:\/\//i.test(u); }
  
    /* ---------- Daten laden ---------- */
    var CACHE_KEY = "igw-cache-v1:" + ((CONFIG.feedUrl || "").split("?")[0] || CONFIG.accessToken.slice(-12) || "demo");
  
    function fromCache() {
      try {
        var c = JSON.parse(localStorage.getItem(CACHE_KEY));
        if (c && Date.now() - c.t < CONFIG.cacheMinutes * 60000) return c.d;
      } catch (e) {}
      return null;
    }
    function toCache(d) { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} }
  
    function getJSON(url) {
      return fetch(url, { cache: "no-store" }).then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok || j.error) throw new Error((j.error && j.error.message) || ("HTTP " + r.status));
          return j;
        });
      });
    }
  
    var MEDIA_FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count,children{media_type,media_url,thumbnail_url}";
  
    function loadDirect() {
      var base = "https://graph.instagram.com/me";
      var t = "access_token=" + encodeURIComponent(CONFIG.accessToken);
      return Promise.all([
        getJSON(base + "?fields=username,name,profile_picture_url,followers_count,media_count&" + t),
        getJSON(base + "/media?fields=" + MEDIA_FIELDS + "&limit=" + ((CONFIG.includeHashtags || []).length || (CONFIG.excludeHashtags || []).length ? 100 : 30) + "&" + t)
      ]).then(function (r) {
        var media = (r[1].data || []).map(function (m) {
          if (m.children && m.children.data) m.children = m.children.data;
          return m;
        });
        return { profile: r[0], media: media };
      });
    }
  
    function loadData() {
      var cached = fromCache();
      if (cached) return Promise.resolve(cached);
      var p;
      if (CONFIG.feedUrl) p = getJSON(CONFIG.feedUrl);
      else if (CONFIG.accessToken) p = loadDirect();
      else return Promise.resolve(demoData());
      return p.then(function (d) { toCache(d); return d; });
    }
  
    /* ---------- Hashtag-Filter ---------- */
    function normTag(t) { return String(t).trim().replace(/^#/, "").toLowerCase(); }
    function tagsOf(m) {
      var out = {}, re = /#([\p{L}\p{N}_]+)/gu, x;
      while ((x = re.exec(m.caption || ""))) out[x[1].toLowerCase()] = true;
      return out;
    }
    function passesFilter(m) {
      var inc = (CONFIG.includeHashtags || []).map(normTag).filter(Boolean);
      var exc = (CONFIG.excludeHashtags || []).map(normTag).filter(Boolean);
      if (!inc.length && !exc.length) return true;
      var tags = tagsOf(m);
      if (exc.some(function (t) { return tags[t]; })) return false;
      if (!inc.length) return true;
      return CONFIG.includeMode === "all"
        ? inc.every(function (t) { return tags[t]; })
        : inc.some(function (t) { return tags[t]; });
    }
  
    /* ---------- Demo-Daten (nur ohne feedUrl/accessToken) ---------- */
    function demoData() {
      var cols = [["#f9ce34", "#ee2a7b"], ["#6228d7", "#ee2a7b"], ["#00c6ff", "#0072ff"], ["#11998e", "#38ef7d"], ["#fc4a1a", "#f7b733"], ["#8e2de2", "#4a00e0"]];
      function img(i) {
        var c = cols[i % cols.length];
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><text x="300" y="330" font-family="Arial" font-size="90" fill="#fff" text-anchor="middle" opacity=".85">#' + (i + 1) + '</text></svg>';
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      }
      var media = [];
      for (var i = 0; i < 18; i++) {
        var type = i % 5 === 1 ? "VIDEO" : i % 4 === 2 ? "CAROUSEL_ALBUM" : "IMAGE";
        var m = { id: "d" + i, media_type: type, media_url: img(i), thumbnail_url: img(i), permalink: "https://www.instagram.com/",
          caption: "Demo-Beitrag " + (i + 1) + " – hier erscheint später deine Bildunterschrift. #demo " + (i % 3 === 0 ? "#angebot" : i % 3 === 1 ? "#team" : "#privat"), timestamp: new Date(Date.now() - i * 864e5 * 2).toISOString(),
          like_count: 40 + i * 13, comments_count: i * 2 };
        if (type === "VIDEO") m.media_url = "";
        if (type === "CAROUSEL_ALBUM") m.children = [{ media_type: "IMAGE", media_url: img(i) }, { media_type: "IMAGE", media_url: img(i + 1) }, { media_type: "IMAGE", media_url: img(i + 2) }];
        media.push(m);
      }
      return { demo: true, profile: { username: "dein.account", name: "Demo-Modus", profile_picture_url: img(3), followers_count: 1234, media_count: 87 }, media: media };
    }
  
    /* ---------- Rendern ---------- */
    var state = { data: null, shown: 0 };
  
    function renderSkeleton() {
      var h = '<div class="igw-grid" style="--igw-cols:' + CONFIG.columns + ';--igw-cols-m:' + CONFIG.columnsMobile + '">';
      for (var i = 0; i < Math.min(CONFIG.initialCount, 9); i++) h += '<div class="igw-skel"></div>';
      root.innerHTML = h + "</div>";
    }
  
    function profileUrl() { return "https://www.instagram.com/" + encodeURIComponent(state.data.profile.username || "") + "/"; }
  
    function render() {
      var d = state.data, p = d.profile || {}, h = "";
      if (CONFIG.showHeader && p.username) {
        h += '<div class="igw-head">';
        if (isAllowedUrl(p.profile_picture_url) || /^data:image\//.test(p.profile_picture_url || ""))
          h += '<div class="igw-avatar"><img class="igw-avatar-in" src="' + esc(p.profile_picture_url) + '" alt=""></div>';
        h += '<div class="igw-id"><div class="igw-user">' + esc(p.username) + '</div><div class="igw-stats">' +
          (p.media_count != null ? num(p.media_count) + " Beiträge" : "") +
          (p.followers_count != null ? " · " + num(p.followers_count) + " Follower" : "") + "</div></div>";
        h += '<a class="igw-follow" href="' + profileUrl() + '" target="_blank" rel="noopener">' + esc(CONFIG.followText) + "</a></div>";
      }
      var cls = CONFIG.layout === "slider" ? "igw-slider" : "igw-grid";
      h += '<div class="' + cls + '" style="--igw-cols:' + CONFIG.columns + ';--igw-cols-m:' + CONFIG.columnsMobile + '">';
      var list = d.media.slice(0, CONFIG.layout === "slider" ? d.media.length : state.shown);
      list.forEach(function (m, i) {
        var cap = (m.caption || "").slice(0, 120);
        h += '<button class="igw-item" type="button" data-i="' + i + '" aria-label="' + esc(cap || "Instagram-Beitrag") + '">' +
          '<img loading="lazy" src="' + esc(thumb(m)) + '" alt="' + esc(cap) + '">' +
          (m.media_type === "VIDEO" ? ICON.video : m.media_type === "CAROUSEL_ALBUM" ? ICON.album : "");
        if (CONFIG.showCounts && (m.like_count != null || m.comments_count != null))
          h += '<div class="igw-ov">' + (m.like_count != null ? "<span>" + ICON.heart + num(m.like_count) + "</span>" : "") +
            (m.comments_count != null ? "<span>" + ICON.comment + num(m.comments_count) + "</span>" : "") + "</div>";
        h += "</button>";
      });
      h += "</div>";
      if (CONFIG.layout !== "slider" && state.shown < d.media.length)
        h += '<div class="igw-more-wrap"><button class="igw-btn igw-more" type="button">' + esc(CONFIG.loadMoreText) + "</button></div>";
      root.innerHTML = h;
    }
  
    root.addEventListener("click", function (e) {
      var more = e.target.closest(".igw-more");
      if (more) { state.shown += CONFIG.loadMoreCount; render(); return; }
      var item = e.target.closest(".igw-item");
      if (item) openLightbox(+item.getAttribute("data-i"));
    });
  
    /* ---------- Lightbox ---------- */
    var lb = null, cur = 0, slide = 0;
  
    function slides(m) {
      if (m.media_type === "CAROUSEL_ALBUM" && m.children && m.children.length) return m.children;
      return [m];
    }
  
    function mediaHtml(s) {
      if (s.media_type === "VIDEO" && s.media_url)
        return '<video src="' + esc(s.media_url) + '" poster="' + esc(s.thumbnail_url || "") + '" controls autoplay playsinline></video>';
      return '<img src="' + esc(thumb(s)) + '" alt="">';
    }
  
    function drawLightbox() {
      var d = state.data, m = d.media[cur], sl = slides(m), p = d.profile || {};
      var date = m.timestamp ? new Date(m.timestamp).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }) : "";
      var media = mediaHtml(sl[slide]);
      if (sl.length > 1) {
        media += '<button class="igw-nav igw-prev" data-s="-1" aria-label="Vorheriges Bild">‹</button><button class="igw-nav igw-next" data-s="1" aria-label="Nächstes Bild">›</button><div class="igw-dots">';
        for (var i = 0; i < sl.length; i++) media += '<i class="' + (i === slide ? "on" : "") + '"></i>';
        media += "</div>";
      }
      lb.innerHTML = '<button class="igw-x" aria-label="Schließen">×</button><div class="igw-lb-box" role="dialog" aria-modal="true">' +
        '<div class="igw-lb-media">' + media + "</div>" +
        '<div class="igw-lb-side"><div class="igw-lb-top">' + (p.profile_picture_url ? '<img src="' + esc(p.profile_picture_url) + '" alt="">' : "") + esc(p.username || "") + "</div>" +
        '<div class="igw-lb-cap">' + esc(m.caption || "") + "</div>" +
        '<div class="igw-lb-foot"><span>' + (m.like_count != null ? "♥ " + num(m.like_count) + " · " : "") + date + "</span>" +
        '<a href="' + esc(isAllowedUrl(m.permalink) ? m.permalink : profileUrl()) + '" target="_blank" rel="noopener">Auf Instagram ansehen →</a></div></div></div>';
    }
  
    function openLightbox(i) {
      cur = i; slide = 0;
      lb = document.createElement("div");
      lb.className = "igw-lb";
      // Lightbox erbt Variablen/Schrift vom Widget
      lb.style.cssText = root.style.cssText;
      document.body.appendChild(lb);
      document.documentElement.style.overflow = "hidden";
      drawLightbox();
      lb.addEventListener("click", function (e) {
        var s = e.target.closest("[data-s]");
        if (s) { var n = slides(state.data.media[cur]).length; slide = (slide + +s.getAttribute("data-s") + n) % n; drawLightbox(); return; }
        if (e.target === lb || e.target.closest(".igw-x")) closeLightbox();
      });
    }
    function closeLightbox() {
      if (!lb) return;
      lb.remove(); lb = null;
      document.documentElement.style.overflow = "";
    }
    document.addEventListener("keydown", function (e) {
      if (!lb) return;
      if (e.key === "Escape") closeLightbox();
      var n = state.data.media.length;
      if (e.key === "ArrowRight") { cur = (cur + 1) % n; slide = 0; drawLightbox(); }
      if (e.key === "ArrowLeft") { cur = (cur - 1 + n) % n; slide = 0; drawLightbox(); }
    });
  
    /* ---------- Start ---------- */
    renderSkeleton();
    loadData().then(function (d) {
      d.media = (d.media || []).filter(function (m) { return thumb(m) && passesFilter(m); });
      state.data = d;
      state.shown = CONFIG.initialCount;
      if (!d.media.length) { root.innerHTML = '<div class="igw-msg">Keine passenden Beiträge gefunden.</div>'; return; }
      render();
    }).catch(function (err) {
      console.error("[Instagram-Widget]", err);
      root.innerHTML = '<div class="igw-msg">Instagram-Feed konnte nicht geladen werden.</div>';
    });
  }
})();

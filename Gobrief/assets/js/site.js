/* GoBrief — site runtime and shared components.
   Ported from the gobrief_web redesign: the same markup (Component_class names
   from site.css), the same GSAP + Lenis motion, rendered from plain strings.

   Pages render their content synchronously (scripts at the end of <body>),
   register motion with GB.onBoot(fn), and GB boots on DOMContentLoaded:
   page scenes first (pins add scroll length), then site-wide reveals. */
(function () {
  "use strict";

  var PLAY = "https://play.google.com/store/apps/details?id=com.bookiepia.app";
  var EMAIL = "thealphadays@gmail.com";
  var MOTION_OK = "(prefers-reduced-motion: no-preference)";

  var GB = (window.GB = { PLAY: PLAY, EMAIL: EMAIL, MOTION_OK: MOTION_OK });
  var bootFns = [];
  GB.onBoot = function (fn) {
    bootFns.push(fn);
  };
  GB.motion = function () {
    return document.documentElement.dataset.motion === "on" && !!window.gsap;
  };
  GB.lenis = null;
  GB.$ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  GB.$$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  GB.param = function (key) {
    return new URLSearchParams(window.location.search).get(key);
  };
  GB.pad = function (n) {
    return String(n).padStart(2, "0");
  };
  GB.duration = function (minutes) {
    return minutes < 120 ? minutes + " minutes" : Math.round(minutes / 60) + " hours";
  };

  /* ---------- HTML helpers ---------- */
  var esc = (GB.esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  });
  GB.attrs = function (o) {
    return Object.keys(o)
      .filter(function (k) {
        return o[k] !== undefined && o[k] !== null && o[k] !== false;
      })
      .map(function (k) {
        return o[k] === true ? " " + k : " " + k + '="' + esc(o[k]) + '"';
      })
      .join("");
  };
  GB.mount = function (sel, html) {
    var el = typeof sel === "string" ? GB.$(sel) : sel;
    if (el) el.innerHTML = html;
    return el;
  };
  GB.setTitle = function (title, description) {
    document.title = title + " · GoBrief";
    if (description) {
      var m = GB.$('meta[name="description"]');
      if (m) m.setAttribute("content", description);
    }
  };

  /** [label](href) links inside plain text. */
  GB.rich = function (text) {
    return String(text)
      .split(/(\[[^\]]+\]\([^)]+\))/)
      .map(function (part) {
        var m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        return m ? '<a href="' + esc(m[2]) + '">' + esc(m[1]) + "</a>" : esc(part);
      })
      .join("");
  };

  /** Headline split into masked words. `|` new line, `*…*` gold italic. */
  GB.words = function (text, o) {
    o = o || {};
    var tag = o.as || "h2";
    var inner = text
      .split("|")
      .map(function (line) {
        return line
          .split(/(\*[^*]+\*)/)
          .filter(Boolean)
          .map(function (part) {
            var em = part.charAt(0) === "*" && part.slice(-1) === "*";
            return (em ? part.slice(1, -1) : part)
              .split(/(\s+)/)
              .map(function (w) {
                if (/^\s+$/.test(w)) return " ";
                if (!w) return "";
                return '<span class="wm"><span class="wi">' + (em ? '<em class="gold">' + esc(w) + "</em>" : esc(w)) + "</span></span>";
              })
              .join("");
          })
          .join("");
      })
      .join("<br />");
    return "<" + tag + GB.attrs({ class: o.cls, id: o.id, "data-words": "" }) + ">" + inner + "</" + tag + ">";
  };

  /* ---------- Icons ---------- */
  var I = (GB.icon = {
    play: function (s) {
      s = s || 22;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path fill="currentColor" d="M3.6 1.8 13.9 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1zm11.7 8.8 2.6-2.6 3.3 1.9c.9.5.9 1.7 0 2.2l-3.3 1.9-2.6-2.6-.4-.4.4-.4zM5.2 1.6l9.6 9.6-2.3 2.3L5.2 1.6zm0 20.8 7.3-11.9 2.3 2.3-9.6 9.6z"/></svg>';
    },
    apple: function () {
      return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M17.05 12.54c-.03-2.9 2.37-4.29 2.48-4.36-1.35-1.97-3.45-2.24-4.2-2.27-1.78-.18-3.48 1.05-4.39 1.05-.9 0-2.3-1.03-3.79-1-1.95.03-3.75 1.13-4.75 2.88-2.03 3.52-.52 8.72 1.46 11.58.97 1.4 2.12 2.97 3.63 2.91 1.46-.06 2.01-.94 3.77-.94s2.26.94 3.8.91c1.57-.03 2.57-1.42 3.53-2.83 1.11-1.62 1.57-3.19 1.6-3.27-.04-.02-3.07-1.18-3.14-4.66zM14.16 4.1c.8-.97 1.34-2.32 1.19-3.66-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.63z"/></svg>';
    },
    arrow: function (s) {
      s = s || 18;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true" class="arrow"><path d="M5 12h14m-5-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    },
    arrowUp: function () {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    },
    clock: function () {
      return '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    },
    search: function (s) {
      s = s || 20;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.6-3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    },
    check: function (s) {
      s = s || 16;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    },
    spark: function (s) {
      s = s || 16;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path fill="currentColor" d="M12 2c.4 4.6 2.4 8.1 8 10-5.6 1.9-7.6 5.4-8 10-.4-4.6-2.4-8.1-8-10 5.6-1.9 7.6-5.4 8-10Z"/></svg>';
    },
    chevrons: function (cls) {
      return '<svg viewBox="0 0 120 100" fill="none" aria-hidden="true" class="' + (cls || "") + '"><path d="M14 8 56 50 14 92" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 8 100 50 58 92" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    },
    flame: function (s) {
      s = s || 14;
      return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5.2-1.5 7.6 0 1.3.9 2.2 2 2.2 1.4 0 2.2-1.2 1.8-3 2.6 1.7 4.2 4.4 4.2 7.2A6.5 6.5 0 0 1 12 22a6.5 6.5 0 0 1-6.5-6c0-4.6 4.2-7 6.5-14Z"/></svg>';
    },
  });

  /* ---------- Covers and cards ---------- */
  var PALETTE = [
    ["#3a2d1c", "#141110"],
    ["#1d283a", "#0e1117"],
    ["#2d1f3a", "#121016"],
    ["#1c3a31", "#0e1513"],
    ["#3a1d24", "#160f11"],
    ["#34301c", "#151410"],
  ];
  var hash = (GB.hash = function (str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h;
  });

  /** A book cover: drawn fallback underneath, the real cover on top. */
  GB.cover = function (b, o) {
    o = o || {};
    var h = hash(b.id);
    var pal = PALETTE[h % PALETTE.length];
    var style = "--cover-a:" + pal[0] + ";--cover-b:" + pal[1] + ";--cover-angle:" + (130 + (h % 5) * 18) + "deg;" + (o.style || "");
    var alt = o.decorative ? "" : b.author ? b.title + " by " + b.author : b.title;
    return (
      '<span class="cover' + (o.cls ? " " + o.cls : "") + '" style="' + esc(style) + '">' +
      '<span class="cover__fallback" aria-hidden="true"><span class="cover__fallback-title">' + esc(b.shortTitle) +
      '</span><span class="cover__fallback-author">' + esc(b.author) + "</span></span>" +
      (b.cover
        ? '<img class="cover__img" src="' + esc(b.cover) + '" alt="' + esc(alt) + '" width="' + (o.width || 200) + '" height="' + Math.round((o.width || 200) * 1.5) + '"' +
          (o.eager ? ' loading="eager"' : ' loading="lazy"') + ' decoding="async" draggable="false" data-cover />'
        : "") +
      "</span>"
    );
  };

  GB.bookCard = function (b) {
    var C = window.GBC;
    return (
      '<a href="' + C.href.book(b.id) + '" class="BookCard_card">' +
      GB.cover(b, { width: 200, decorative: true, cls: "BookCard_cover" }) +
      '<span class="BookCard_title">' + esc(b.shortTitle) + "</span>" +
      '<span class="BookCard_author">' + esc(b.author) + "</span>" +
      '<span class="BookCard_meta">' + I.clock() + " " + b.minutes + " min" + (!b.premium ? '<span class="BookCard_free">Free</span>' : "") + "</span></a>"
    );
  };

  GB.bookRow = function (b, text, shelf) {
    var C = window.GBC;
    return (
      '<a href="' + C.href.book(b.id) + '" class="BookRow_row" data-reveal>' +
      GB.cover(b, { width: 104, decorative: true, cls: "BookRow_cover" }) +
      '<span class="BookRow_body"><span class="BookRow_title">' + esc(b.shortTitle) + "</span>" +
      (b.subtitle ? '<span class="BookRow_subtitle">' + esc(b.subtitle) + "</span>" : "") +
      (text ? '<span class="BookRow_text">' + esc(text) + "</span>" : "") +
      '<span class="BookRow_meta">' + b.minutes + "-min brief" + (shelf ? " · " + esc(shelf) : "") + (!b.premium ? " · Free" : "") + "</span></span>" +
      I.arrow() + "</a>"
    );
  };

  GB.trackCard = function (t, o) {
    o = o || {};
    var C = window.GBC;
    var covers = C.booksByIds(t.bookIds.slice(0, 4));
    return (
      '<a href="' + C.href.track(t.id) + '" class="TrackCard_card"' + (o.reveal ? " data-reveal" : "") +
      ' style="--t1:' + esc(t.gradient[0]) + ";--t2:" + esc(t.gradient[1]) + '">' +
      '<div class="TrackCard_fan" aria-hidden="true">' +
      covers.map(function (b, i) {
        return GB.cover(b, { width: 104, decorative: true, cls: "TrackCard_fanCover", style: "--i:" + i });
      }).join("") +
      '</div><div class="TrackCard_body">' +
      (o.index !== undefined ? '<span class="TrackCard_index">' + GB.pad(o.index + 1) + "</span>" : "") +
      '<h3 class="TrackCard_title">' + esc(t.title) + "</h3>" +
      '<p class="TrackCard_subtitle">' + esc(t.subtitle) + "</p>" +
      '<p class="TrackCard_desc">' + esc(t.description) + "</p>" +
      '<div class="TrackCard_foot"><span>' + t.bookCount + " books · " + t.totalMinutes + " min</span>" + I.arrow() + "</div></div></a>"
    );
  };

  GB.planCard = function (p, o) {
    o = o || {};
    var C = window.GBC;
    return (
      '<a href="' + C.href.plan(p.id) + '" class="PlanCard_card"' + (o.reveal === false ? "" : " data-reveal") + ">" +
      '<div class="PlanCard_top"><span class="PlanCard_days"><b>' + p.totalDays + "</b>-day plan</span>" +
      (p.badge ? '<span class="PlanCard_badge" data-badge="' + esc(p.badge.toLowerCase()) + '">' + esc(p.badge) + "</span>" : "") +
      "</div>" +
      '<h3 class="PlanCard_name">' + esc(p.name) + "</h3>" +
      (p.tagline ? '<p class="PlanCard_tagline">' + esc(p.tagline) + "</p>" : "") +
      '<ul class="PlanCard_points">' + p.masteryPoints.slice(0, 2).map(function (m) {
        return "<li>" + esc(m) + "</li>";
      }).join("") + "</ul>" +
      '<div class="PlanCard_foot"><span>' + p.totalSteps + " steps · " + p.totalSections + ' sections</span><span class="PlanCard_cta">See the plan ' + I.arrow(16) + "</span></div></a>"
    );
  };

  GB.storeButtons = function (o) {
    o = o || {};
    return (
      '<div class="Store_row" data-align="' + (o.align || "start") + '">' +
      '<a class="Store_store Store_play" href="' + PLAY + '" target="_blank" rel="noopener" aria-label="Get GoBrief on Google Play">' + I.play() +
      "<span><small>Get it on</small>Google Play</span></a>" +
      (o.soon === false
        ? ""
        : '<span class="Store_store Store_soon" role="img" aria-label="App Store version coming soon">' + I.apple() + "<span><small>Coming soon</small>App Store</span></span>") +
      "</div>"
    );
  };

  GB.appCta = function (o) {
    o = o || {};
    return (
      '<section class="container" aria-label="Get the app"><div class="AppCta_band" data-reveal><div>' +
      '<h2 class="h2">' + esc(o.title || "Like what you see?") + ' <em class="gold">' + esc(o.accent || "It's better in the app.") + "</em></h2>" +
      '<p class="lede">' + esc(o.lede || "Audio, offline downloads, quizzes, streaks and guided plans — free to start.") + "</p></div>" +
      GB.storeButtons() + "</div></section>"
    );
  };

  GB.crumbs = function (items) {
    return (
      '<nav class="crumbs" aria-label="Breadcrumb" data-reveal="fade">' +
      items.map(function (c, i) {
        return "<span>" + (i > 0 ? '<span aria-hidden="true">/</span>' : "") + '<a href="' + esc(c.href) + '">' + esc(c.label) + "</a></span>";
      }).join("") + "</nav>"
    );
  };

  /** The opening block every inner page shares. lede/children/aside are HTML. */
  GB.pageHero = function (o) {
    return (
      '<header class="PageHero_hero" data-align="' + (o.align || "start") + '"' + (o.aside ? ' data-aside=""' : "") + ">" +
      '<div class="container PageHero_inner"><div class="PageHero_copy">' +
      (o.crumbs && o.crumbs.length ? GB.crumbs(o.crumbs) : "") +
      '<p class="kicker" data-reveal>' + esc(o.kicker) + "</p>" +
      GB.words(o.title, { as: "h1", cls: "h1 PageHero_title" }) +
      (o.lede ? '<p class="lede PageHero_lede" data-reveal>' + o.lede + "</p>" : "") +
      (o.children ? '<div class="PageHero_extra" data-reveal>' + o.children + "</div>" : "") +
      "</div>" + (o.aside ? '<div class="PageHero_aside">' + o.aside + "</div>" : "") + "</div></header>"
    );
  };

  GB.notFound = function (what) {
    return (
      '<section class="container not-found"><p class="kicker">Not found</p>' +
      '<h1 class="h1">This ' + esc(what) + ' isn&rsquo;t <em class="gold">on our shelves.</em></h1>' +
      '<p class="lede">It may have moved, or the link may be mistyped. The library, though, is right where we left it.</p>' +
      '<div class="not-found__actions"><a href="library.html" class="btn btn--gold btn--lg">Explore the library ' + I.arrow() +
      '</a><a href="index.html" class="btn btn--ghost btn--lg">Back home</a></div></section>'
    );
  };

  /* ---------- The phone (components/phone/Phone.tsx) ---------- */
  var P = (GB.phone = {});
  P.frame = function (inner) {
    return '<div class="Phone_phone" aria-hidden="true"><div class="Phone_island"></div><div class="Phone_screen">' + inner + "</div></div>";
  };
  P.screen = function (show, inner) {
    return '<div class="Phone_view" data-show="' + !!show + '">' + inner + "</div>";
  };
  P.status = function (offline) {
    return (
      '<div class="Phone_status"><span>9:41</span><span class="Phone_statusIcons">' +
      '<svg viewBox="0 0 24 24" width="13" height="13" data-icon="offline"' + (offline ? "" : " hidden") + '><path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"/></svg>' +
      '<svg viewBox="0 0 24 24" width="14" height="14" data-icon="wifi"' + (offline ? " hidden" : "") + '><path fill="currentColor" d="M12 18.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-4.2-3.3a6 6 0 0 1 8.4 0l-1.4 1.4a4 4 0 0 0-5.6 0l-1.4-1.4ZM4.9 12.4a10 10 0 0 1 14.2 0l-1.4 1.4a8 8 0 0 0-11.4 0l-1.4-1.4ZM2 9.5a14 14 0 0 1 20 0l-1.4 1.4a12 12 0 0 0-17.2 0L2 9.5Z"/></svg>' +
      '<i class="Phone_battery"></i></span></div>'
    );
  };
  P.tabbar = function (active, hidden) {
    return (
      '<div class="Phone_tabbar" data-hidden="' + !!hidden + '">' +
      ["Home", "Journeys", "Challenges", "Library"].map(function (t, i) {
        return '<span data-on="' + (i === active) + '"><i></i>' + t + "</span>";
      }).join("") + "</div>"
    );
  };
  P.home = function (cont, shelf) {
    return (
      '<div class="Phone_pad"><div class="Phone_homeTop"><div><p class="Phone_hello">Good evening</p><p class="Phone_helloSub">Ready for today&rsquo;s big idea?</p></div>' +
      '<span class="Phone_streak">' + I.flame() + " 12</span></div>" +
      '<div class="Phone_continue">' + GB.cover(cont, { width: 56, decorative: true, cls: "Phone_contCover" }) +
      '<div class="Phone_contInfo"><p class="Phone_micro">Continue listening</p><p class="Phone_contTitle">' + esc(cont.shortTitle) + "</p>" +
      '<span class="Phone_bar"><span style="width:64%"></span></span><p class="Phone_micro">9:12 / 14:20</p></div></div>' +
      '<p class="Phone_rowLabel">For you</p><div class="Phone_shelf">' +
      shelf.map(function (b) {
        return GB.cover(b, { width: 64, decorative: true });
      }).join("") +
      '</div><p class="Phone_rowLabel">Today&rsquo;s plan</p><div class="Phone_planCard"><span class="Phone_planIcon">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg></span>' +
      '<div><p class="Phone_planTitle">Productivity path</p><p class="Phone_micro">Day 3 of 6 · 2 steps left</p></div></div></div>'
    );
  };
  P.read = function (b) {
    return (
      '<div class="Phone_pad"><div class="Phone_readerTop"><span class="Phone_back">‹</span><span class="Phone_readerTitle">' + esc(b.shortTitle) +
      '</span><span class="Phone_aa">Aa</span></div><div class="Phone_segment"><span data-on="true">Read</span><span>Listen</span></div>' +
      '<p class="Phone_micro">Key idea 1 of 7</p><p class="Phone_readerText">Small habits don&rsquo;t add up — <mark class="Phone_hl">they compound.</mark> Improve by one percent a day and the change is invisible this week, but unmistakable a year from now.</p>' +
      '<p class="Phone_readerText Phone_readerFade">Which is why the question isn&rsquo;t how big your goal is, but what your systems are quietly building, day after day.</p>' +
      '<div class="Phone_toast">' + I.check(14) + ' Highlight saved</div><div class="Phone_readerFoot"><span class="Phone_bar"><span style="width:22%"></span></span><span class="Phone_micro">11 min left</span></div></div>'
    );
  };
  P.listen = function (b, playing) {
    var bars = "";
    for (var i = 0; i < 34; i++) bars += '<i data-past="' + (i < 12) + '" style="animation-delay:' + ((i % 7) * -0.13).toFixed(2) + "s;height:" + (30 + ((i * 37) % 60)) + '%"></i>';
    return (
      '<div class="Phone_pad Phone_player"><p class="Phone_micro">Now playing</p>' + GB.cover(b, { width: 150, decorative: true, cls: "Phone_playerCover" }) +
      '<p class="Phone_playerTitle">' + esc(b.shortTitle) + '</p><p class="Phone_playerAuthor">' + esc(b.author) + "</p>" +
      '<div class="Phone_wave" data-playing="' + !!playing + '">' + bars + "</div>" +
      '<div class="Phone_times"><span>4:37</span><span>13:05</span></div><div class="Phone_controls"><span>15↺</span><span class="Phone_play">' +
      '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg></span><span>↻15</span></div>' +
      '<div class="Phone_playerChips"><span>1.2×</span><span>Sleep 30m</span><span>Queue</span></div></div>'
    );
  };
  P.offline = function (list) {
    var rows = [
      { done: true, size: "6.1 MB" },
      { done: true, size: "5.4 MB" },
      { done: true, size: "6.8 MB" },
      { done: false, size: "72%" },
    ];
    return (
      '<div class="Phone_pad"><p class="Phone_screenTitle">Downloads</p><p class="Phone_offlineChip">Available offline · ' + list.length + ' briefs</p><ul class="Phone_dlList">' +
      list.map(function (b, i) {
        return (
          "<li>" + GB.cover(b, { width: 34, decorative: true, cls: "Phone_dlCover" }) +
          '<div class="Phone_dlInfo"><p class="Phone_dlTitle">' + esc(b.shortTitle) + '</p><p class="Phone_micro">' + rows[i].size + "</p></div>" +
          (rows[i].done ? '<span class="Phone_dlDone">' + I.check(13) + "</span>" : '<span class="Phone_ring"></span>') + "</li>"
        );
      }).join("") +
      '</ul><div class="Phone_storage"><span class="Phone_bar"><span style="width:18%"></span></span><span class="Phone_micro">Using 24 MB</span></div></div>'
    );
  };
  P.habit = function () {
    return (
      '<div class="Phone_pad"><p class="Phone_screenTitle">Your streak</p><div class="Phone_bigStreak">' + I.flame(34) + "<span>12</span><small>days</small></div>" +
      '<div class="Phone_week">' + ["M", "T", "W", "T", "F", "S", "S"].map(function (d, i) {
        return '<span data-on="' + (i < 5) + '" data-today="' + (i === 4) + '">' + d + "</span>";
      }).join("") + "</div>" +
      '<p class="Phone_rowLabel">Achievements</p><div class="Phone_badges">' + ["First brief", "7-day streak", "Quiz ace"].map(function (b, i) {
        return '<span class="Phone_badge"><i data-i="' + i + '"></i>' + b + "</span>";
      }).join("") + "</div>" +
      '<div class="Phone_monthStats"><div><b>23</b><span>briefs this month</span></div><div><b>5h 40m</b><span>of big ideas</span></div></div></div>'
    );
  };

  /* ---------- Read & listen (home/ReadListen.tsx) ---------- */
  var RL_STEPS = [
    { tag: "Home", title: "Your library, at your pace.", body: "Pick up exactly where you left off. Your progress, bookmarks and highlights sync across your devices." },
    { tag: "Read", title: "Read it…", body: "Clean, beautifully set briefs. Highlight the lines that hit hard and find them again whenever you need them." },
    { tag: "Listen", title: "…or listen to it.", body: "A real audio player: background play, 0.5× to 2× speed, a sleep timer and playlists. Switch between reading and listening without losing your place." },
    { tag: "Offline", title: "No signal? No problem.", body: "Download briefs for flights, commutes and dead zones. Your library travels with you." },
    { tag: "Habit", title: "Make it a habit.", body: "Daily streaks, goals and achievements turn showing up into something you can see — and want to keep." },
  ];
  GB.readListen = function (o) {
    var id = o.id || "listen";
    var bk = o.books;
    var cont = bk[0], listen = bk[1], deep = bk[2], rest = bk.slice(3);
    return (
      '<section id="' + id + '" class="RL_scene" data-chapter aria-labelledby="' + id + '-title" data-readlisten><div class="container">' +
      '<header class="RL_head"><p class="kicker" data-reveal>' + esc(o.kicker || "Chapter III — Read & listen") + "</p>" +
      GB.words(o.title || "Read it. Hear it.|*Never lose your place.*", { id: id + "-title", cls: "h2" }) + "</header>" +
      '<div class="RL_grid"><div class="RL_phoneCol"><div class="RL_sticky"><div class="RL_device">' +
      P.frame(
        P.status(false) +
          P.screen(true, P.home(cont, rest.slice(0, 4))) +
          P.screen(false, P.read(cont)) +
          P.screen(false, P.listen(listen, false)) +
          P.screen(false, P.offline([cont, listen, deep, rest[4] || rest[0]])) +
          P.screen(false, P.habit()) +
          P.tabbar(0, false)
      ) +
      '</div><ol class="RL_dots" aria-hidden="true">' + RL_STEPS.map(function (s, i) {
        return '<li data-on="' + (i === 0) + '"></li>';
      }).join("") + "</ol></div></div>" +
      '<ol class="RL_steps">' + RL_STEPS.map(function (s, i) {
        return (
          '<li class="RL_step" data-step="' + i + '" data-active="' + (i === 0) + '"><div class="RL_stepCard">' +
          '<p class="RL_stepTag"><span>' + GB.pad(i + 1) + "</span> " + s.tag + "</p>" +
          '<h3 class="h3">' + s.title + '</h3><p class="RL_stepBody">' + s.body + "</p></div></li>"
        );
      }).join("") + "</ol></div></div></section>"
    );
  };
  function initReadListen(root) {
    var steps = GB.$$("[data-step]", root);
    var views = GB.$$(".Phone_view", root);
    var dots = GB.$$(".RL_dots li", root);
    var tabs = GB.$$(".Phone_tabbar span", root);
    var tabbar = GB.$(".Phone_tabbar", root);
    var wave = GB.$(".Phone_wave", root);
    var off = GB.$('[data-icon="offline"]', root);
    var wifi = GB.$('[data-icon="wifi"]', root);
    var TAB = [0, -1, -1, 3, 2];
    var set = function (a) {
      steps.forEach(function (s, i) {
        s.dataset.active = String(i === a);
      });
      views.forEach(function (v, i) {
        v.dataset.show = String(i === a);
      });
      dots.forEach(function (d, i) {
        d.dataset.on = String(i === a);
      });
      tabs.forEach(function (t, i) {
        t.dataset.on = String(i === TAB[a]);
      });
      tabbar.dataset.hidden = String(a === 1 || a === 2);
      wave.dataset.playing = String(a === 2);
      off.toggleAttribute("hidden", a !== 3);
      wifi.toggleAttribute("hidden", a === 3);
    };
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) set(Number(e.target.dataset.step));
        });
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    steps.forEach(function (s) {
      io.observe(s);
    });
  }

  /* ---------- Remember: a real quiz (home/Remember.tsx) ---------- */
  GB.remember = function (o) {
    var id = o.id || "remember";
    return (
      '<section id="' + id + '" class="section Quiz_scene" data-chapter aria-labelledby="' + id + '-title" data-quiz><div class="container Quiz_grid">' +
      '<div class="Quiz_copy"><p class="kicker" data-reveal>' + esc(o.kicker || "Chapter IV — Remember") + "</p>" +
      GB.words("Reading is easy.|*Remembering* is the game.", { id: id + "-title", cls: "h2" }) +
      '<p class="lede" data-reveal>Guided plans end each stretch with a quiz, and every answer comes with the reasoning — not just a tick. Try three real questions from the app.</p>' +
      '<ul class="Quiz_facts" data-reveal><li><b>' + o.totals.questions + "</b> questions</li><li><b>" + o.totals.quizzes + "</b> quizzes</li><li><b>Every</b> answer explained</li></ul></div>" +
      '<div class="Quiz_stage"><span class="Quiz_ghost" aria-hidden="true"></span><span class="Quiz_ghost" aria-hidden="true"></span>' +
      '<div class="Quiz_card" aria-live="polite" data-quiz-card></div></div></div></section>'
    );
  };
  function initQuiz(root, questions) {
    var card = GB.$("[data-quiz-card]", root);
    var LETTERS = ["A", "B", "C", "D", "E"];
    var st = { idx: 0, picked: null, score: 0 };
    var render = function () {
      var q = questions[st.idx];
      var answered = st.picked !== null;
      var last = st.idx === questions.length - 1;
      card.innerHTML =
        '<div class="Quiz_cardHead"><span class="Quiz_badge">Try it · a real GoBrief quiz</span>' +
        '<span class="Quiz_progress" aria-label="Question ' + (st.idx + 1) + " of " + questions.length + '">' +
        questions.map(function (_, i) {
          return '<i data-state="' + (i < st.idx ? "done" : i === st.idx ? "now" : "next") + '"></i>';
        }).join("") + "</span></div>" +
        '<p class="Quiz_q">' + esc(q.q) + "</p>" +
        '<div class="Quiz_opts" role="group" aria-label="Answers">' +
        q.o.map(function (opt, i) {
          var state = !answered ? "idle" : i === q.c ? "right" : i === st.picked ? "wrong" : "muted";
          return (
            '<button type="button" class="Quiz_opt" data-state="' + state + '" data-i="' + i + '"' + (answered ? " disabled" : "") + ">" +
            '<span class="Quiz_letter">' + (state === "right" ? I.check(14) : state === "wrong" ? "✕" : LETTERS[i]) + "</span><span>" + esc(opt) + "</span></button>"
          );
        }).join("") + "</div>" +
        '<div class="Quiz_explain" data-open="' + answered + '"><div>' +
        (answered ? "<p><strong>" + (st.picked === q.c ? "Correct." : "Not quite.") + "</strong> " + esc(q.e) + "</p>" : "") +
        (answered && last ? '<p class="Quiz_score">You scored ' + st.score + " / " + questions.length + (st.score === questions.length ? " — perfect." : ".") + "</p>" : "") +
        "</div></div>" +
        '<div class="Quiz_foot">' +
        (answered && !last ? '<button type="button" class="btn btn--gold btn--sm" data-next>Next question</button>' : "") +
        (answered && last ? '<button type="button" class="btn btn--ghost btn--sm" data-restart>Try again</button>' : "") +
        (!answered ? '<span class="Quiz_hint">Pick an answer</span>' : "") + "</div>";
    };
    card.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.hasAttribute("data-i") && st.picked === null) {
        st.picked = Number(t.dataset.i);
        if (st.picked === questions[st.idx].c) st.score++;
      } else if (t.hasAttribute("data-next")) {
        st.idx++;
        st.picked = null;
      } else if (t.hasAttribute("data-restart")) {
        st = { idx: 0, picked: null, score: 0 };
      } else return;
      render();
      var focus = GB.$("[data-next],[data-restart]", card) || GB.$(".Quiz_opt", card);
      if (focus && !t.hasAttribute("data-i")) focus.focus({ preventScroll: true });
    });
    render();
    GB.onBoot(function () {
      if (!GB.motion()) return;
      var mm = gsap.matchMedia();
      mm.add(MOTION_OK, function () {
        var stage = GB.$(".Quiz_stage", root);
        gsap.fromTo(card, { rotateX: 24, y: 80, scale: 0.94 }, { rotateX: 0, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: stage, start: "top bottom", end: "center 60%", scrub: true } });
        gsap.fromTo(
          GB.$$(".Quiz_ghost", root),
          { rotate: 0, x: 0 },
          {
            rotate: function (i) {
              return (i ? 7 : -5) * (window.innerWidth < 700 ? 0.45 : 1);
            },
            x: function (i) {
              return (i ? 34 : -26) * (window.innerWidth < 700 ? 0.35 : 1);
            },
            ease: "none",
            scrollTrigger: { trigger: stage, start: "top 90%", end: "center 55%", scrub: true },
          }
        );
      });
    });
  }

  /* ---------- Pricing cards (home/Pricing.tsx) ---------- */
  GB.pricing = function (o) {
    var total = o.total;
    var heading = o.heading !== false;
    var cta = o.cta || "#get";
    return (
      '<section id="pricing" class="section Pricing_scene"' + (heading ? ' aria-labelledby="pricing-title"' : ' aria-label="Plans"') + '><div class="container">' +
      (heading
        ? '<header class="Pricing_head"><p class="kicker" data-reveal>Pricing</p>' + GB.words("Start free.|*Stay curious.*", { id: "pricing-title", cls: "h2" }) +
          '<p class="lede" data-reveal>Browse the entire catalog on the free plan, with a rotating selection of free summaries. Go Premium when you&rsquo;re hooked.</p></header>'
        : "") +
      '<div class="Pricing_grid"' + (heading ? "" : ' data-flush="true"') + ">" +
      '<article class="Pricing_card" data-reveal><h3 class="Pricing_plan">Free</h3><p class="Pricing_price">₹0<span>/ forever</span></p><p class="Pricing_tag">Everything to explore</p>' +
      '<ul class="Pricing_list"><li>Browse all ' + total + '+ titles, tracks &amp; plans</li><li>Rotating free-trial summaries — full text &amp; audio</li><li>Previews, descriptions &amp; &ldquo;who should read&rdquo;</li><li>Quizzes on unlocked content</li><li>Streaks, highlights &amp; achievements</li></ul>' +
      '<a href="' + cta + '" class="btn btn--ghost">Download free</a></article>' +
      '<article class="Pricing_card Pricing_pro" data-reveal><span class="Pricing_ribbon">Most popular</span><h3 class="Pricing_plan">Premium</h3><p class="Pricing_price">₹60<span>/ month</span></p><p class="Pricing_tag">or ₹600 / year — save 2 months</p>' +
      '<ul class="Pricing_list"><li><strong>All ' + total + '+ summaries</strong> — text &amp; audio</li><li>Unlimited offline downloads</li><li>All guided plans &amp; every quiz</li><li>Full curated tracks</li><li>Everything in Free, forever synced</li></ul>' +
      '<a href="' + cta + '" class="btn btn--gold">Start with the app</a></article></div></div></section>'
    );
  };

  /* ---------- A plan as a path (PlanJourney.tsx) ---------- */
  GB.journey = function (sections) {
    var n = 0;
    return (
      '<div class="Journey_journey" data-journey><svg class="Journey_line" aria-hidden="true"><defs><linearGradient id="journey-gold" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#f6dd9d"/><stop offset="0.5" stop-color="#dcab52"/><stop offset="1" stop-color="#a8792a"/></linearGradient></defs>' +
      '<path class="Journey_track"/><path class="Journey_draw" data-draw stroke="url(#journey-gold)"/></svg><ol class="Journey_list">' +
      sections.map(function (sec, si) {
        return (
          '<li class="Journey_section"><div class="Journey_sectionHead" data-node><span class="Journey_sectionDot" data-dot></span>' +
          '<p class="Journey_sectionNum">Section ' + (si + 1) + '</p><h3 class="h3">' + esc(sec.title) + "</h3>" +
          (sec.description ? '<p class="Journey_sectionDesc">' + esc(sec.description) + "</p>" : "") +
          '</div><ol class="Journey_steps">' +
          sec.steps.map(function (st) {
            var side = n++ % 2 ? "right" : "left";
            var parts = st.title.split(/\s+—\s+/);
            return (
              '<li class="Journey_node" data-node data-side="' + side + '" data-type="' + esc(st.type) + '"><span class="Journey_dot" data-dot>' +
              (st.type === "quiz" ? I.spark(12) : st.type === "completion" ? I.check(12) : "") +
              '</span><div class="Journey_card"><p class="Journey_meta">' +
              (st.type === "quiz" ? "Quiz checkpoint" : st.type === "completion" ? "Milestone" : "Brief · " + st.duration + " min") +
              '</p><p class="Journey_title">' + esc(parts[0]) + "</p>" + (parts[1] ? '<p class="Journey_sub">' + esc(parts[1]) + "</p>" : "") + "</div></li>"
            );
          }).join("") + "</ol></li>"
        );
      }).join("") + "</ol></div>"
    );
  };
  function initJourney(el) {
    var svg = GB.$("svg", el);
    var paths = GB.$$("path", svg);
    var build = function () {
      var base = el.getBoundingClientRect();
      var pts = GB.$$("[data-dot]", el).map(function (dot) {
        var r = dot.getBoundingClientRect();
        return { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top };
      });
      if (!pts.length) return;
      var d = "M " + pts[0].x + " 0 L " + pts[0].x + " " + pts[0].y;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2;
        d += " C " + a.x + " " + my + ", " + b.x + " " + my + ", " + b.x + " " + b.y;
      }
      d += " L " + pts[pts.length - 1].x + " " + base.height;
      svg.setAttribute("width", base.width);
      svg.setAttribute("height", base.height);
      svg.setAttribute("viewBox", "0 0 " + (base.width || 1) + " " + (base.height || 1));
      paths.forEach(function (p) {
        p.setAttribute("d", d);
      });
    };
    build();
    if (window.ResizeObserver) new ResizeObserver(build).observe(el);
    GB.onBoot(function () {
      if (!GB.motion()) return;
      var mm = gsap.matchMedia();
      mm.add(MOTION_OK, function () {
        build();
        el.dataset.animated = "";
        if (window.DrawSVGPlugin) {
          gsap.fromTo(GB.$("[data-draw]", el), { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: el, start: "top 60%", end: "bottom 60%", scrub: 0.6 } });
        }
        GB.$$("[data-node]", el).forEach(function (node) {
          ScrollTrigger.create({
            trigger: GB.$("[data-dot]", node) || node,
            start: "center 60%",
            end: "max",
            onEnter: function () {
              node.setAttribute("data-lit", "");
            },
            onLeaveBack: function () {
              node.removeAttribute("data-lit");
            },
          });
        });
        return function () {
          delete el.dataset.animated;
        };
      });
    });
  }

  /** Wire up shared components already in the page. Pages call this after rendering. */
  GB.hydrate = function (root, o) {
    o = o || {};
    root = root || document;
    GB.$$("[data-readlisten]", root).forEach(initReadListen);
    GB.$$("[data-quiz]", root).forEach(function (q) {
      initQuiz(q, o.questions || window.GBC.demoQuiz.slice(0, 3));
    });
    GB.$$("[data-journey]", root).forEach(initJourney);
  };

  /* ---------- Header ---------- */
  function initHeader() {
    var header = GB.$("[data-header]");
    if (!header) return;
    var onHome = document.body.hasAttribute("data-home");
    var menu = GB.$("#mobile-menu");
    var toggle = GB.$("[data-menu-toggle]");
    var open = false;
    var scrolled = false;
    var lastY = window.scrollY;
    var hidden = false;
    var paint = function () {
      header.dataset.scrolled = String(scrolled || !onHome || open);
      header.dataset.hidden = String(hidden && !open);
    };
    var onScroll = function () {
      var y = window.scrollY;
      scrolled = y > 24;
      if (y > 420 && y > lastY + 2) hidden = true;
      else if (y < lastY - 2) hidden = false;
      lastY = y;
      paint();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var onKey = function (e) {
      if (e.key === "Escape") setOpen(false);
    };
    var setOpen = function (v) {
      open = v;
      menu.dataset.open = String(v);
      menu.setAttribute("aria-hidden", String(!v));
      if (v) menu.removeAttribute("inert");
      else menu.setAttribute("inert", "");
      toggle.setAttribute("aria-expanded", String(v));
      toggle.setAttribute("aria-label", v ? "Close menu" : "Open menu");
      GB.$$(".Header_menuNav a", menu).forEach(function (a, i) {
        a.style.transitionDelay = v ? 80 + i * 40 + "ms" : "0ms";
      });
      document.body.style.overflow = v ? "hidden" : "";
      if (GB.lenis) v ? GB.lenis.stop() : GB.lenis.start();
      if (v) window.addEventListener("keydown", onKey);
      else window.removeEventListener("keydown", onKey);
      paint();
    };
    toggle.addEventListener("click", function () {
      setOpen(!open);
    });
    GB.$$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () {
        setOpen(false);
      });
    });
  }

  /* ---------- Header dropdowns (Features / Library / More) ---------- */
  function initDrops() {
    var items = GB.$$("[data-drop]");
    if (!items.length) return;
    var hoverable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var set = function (item, open) {
      var btn = GB.$(".Nav_trigger", item);
      var panel = GB.$(".Nav_panel", item);
      btn.setAttribute("aria-expanded", String(open));
      panel.dataset.open = String(open);
    };
    var closeAll = function (except) {
      items.forEach(function (it) {
        if (it !== except) set(it, false);
      });
    };
    GB.closeDrops = closeAll;
    items.forEach(function (item) {
      var btn = GB.$(".Nav_trigger", item);
      var panel = GB.$(".Nav_panel", item);
      var timer = 0;
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") !== "true";
        closeAll(item);
        set(item, open);
      });
      if (hoverable) {
        var enter = function () {
          clearTimeout(timer);
          closeAll(item);
          set(item, true);
        };
        var leave = function () {
          clearTimeout(timer);
          timer = setTimeout(function () {
            set(item, false);
          }, 180);
        };
        btn.addEventListener("mouseenter", enter);
        panel.addEventListener("mouseenter", enter);
        btn.addEventListener("mouseleave", leave);
        panel.addEventListener("mouseleave", leave);
      }
      item.addEventListener("focusout", function (e) {
        if (!item.contains(e.relatedTarget)) set(item, false);
      });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          set(item, false);
          btn.focus();
        }
      });
      // A link to a section of the page you are already on: close and scroll there.
      GB.$$("a", panel).forEach(function (a) {
        a.addEventListener("click", function (e) {
          set(item, false);
          var url = new URL(a.href, location.href);
          if (url.hash && url.pathname === location.pathname) {
            var el = document.getElementById(url.hash.slice(1));
            if (el) {
              e.preventDefault();
              scrollToTarget(el, 0);
              history.replaceState(null, "", url.hash);
            }
          }
        });
      });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-drop]")) closeAll();
    });
    window.addEventListener(
      "scroll",
      function () {
        if (window.scrollY > 420) closeAll();
      },
      { passive: true }
    );
  }

  /* ---------- Motion ---------- */
  function scrollToTarget(target, offset, immediate) {
    var y = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY + (offset || 0);
    if (GB.lenis) {
      GB.lenis.resize();
      GB.lenis.scrollTo(y, { immediate: !!immediate, force: true });
      return;
    }
    window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
  }
  GB.scrollTo = scrollToTarget;

  function initReveals() {
    GB.$$("[data-words]").forEach(function (el) {
      gsap.fromTo(
        el.querySelectorAll(".wi"),
        { yPercent: 105, y: 0 },
        { yPercent: 0, y: 0, duration: 1.15, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: el, start: "top 90%", end: "max", once: true } }
      );
    });
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 92%",
      end: "max",
      once: true,
      onEnter: function (els) {
        gsap.fromTo(
          els,
          {
            opacity: 0,
            y: function (_i, el) {
              return el.dataset.reveal === "fade" ? 0 : 28;
            },
          },
          { opacity: 1, y: 0, duration: 0.95, ease: "power3.out", stagger: 0.08, overwrite: true }
        );
      },
    });
  }

  /** Content added after boot (explore's grid, filters): reveal it straight away. */
  GB.revealNow = function (root) {
    GB.$$("[data-reveal], [data-words] .wi", root).forEach(function (el) {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  };

  function boot() {
    var d = document.documentElement;
    d.classList.add("motion-ready");
    var y = GB.$("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
    initHeader();
    initDrops();

    if (!GB.motion()) {
      d.classList.remove("js-motion");
      bootFns.forEach(function (fn) {
        fn();
      });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    if (window.DrawSVGPlugin) gsap.registerPlugin(DrawSVGPlugin);
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (window.Lenis) {
      var lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: { offset: -80 }, stopInertiaOnNavigate: true, autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
      GB.lenis = lenis;
    }

    bootFns.forEach(function (fn) {
      fn();
    });
    initReveals();

    // Pinned scenes add scroll length after load, so the browser's own hash
    // jump lands short. Re-jump once triggers exist and things settle.
    var hash = window.location.hash;
    if (hash && hash.length > 1) {
      var jump = function () {
        var el = null;
        try {
          el = document.querySelector(hash);
        } catch (e) {
          return;
        }
        if (el) scrollToTarget(el, -80, true);
      };
      requestAnimationFrame(function () {
        ScrollTrigger.refresh();
        jump();
      });
      window.addEventListener("load", jump, { once: true });
      ScrollTrigger.addEventListener("refresh", jump);
      setTimeout(function () {
        ScrollTrigger.removeEventListener("refresh", jump);
      }, 1500);
    }
    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        ScrollTrigger.refresh();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();

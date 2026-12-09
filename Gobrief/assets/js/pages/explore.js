/* Search the library (components/explore/Explore.tsx): books, tracks and plans with
   filters kept in the URL (?tab= ?section= ?q= ?sort=). Old links from the previous
   site (explore.html?book= / ?track= / ?plan=) forward to the new pages. */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon;
  var p = new URLSearchParams(window.location.search);
  if (p.get("book")) return location.replace(C.href.book(p.get("book")));
  if (p.get("track")) return location.replace(C.href.track(p.get("track")));
  if (p.get("plan")) return location.replace(C.href.plan(p.get("plan")));

  var CHUNK = 48;
  var TABS = ["books", "tracks", "plans"];
  var SORTS = [
    { id: "az", label: "A–Z" },
    { id: "short", label: "Shortest" },
    { id: "long", label: "Longest" },
  ];
  var books = C.books;
  var index = books.map(function (b) {
    return C.fold(b.title + " " + b.author);
  });
  var st = { tab: "books", query: "", section: "all", sort: "az", limit: CHUNK };
  if (TABS.indexOf(p.get("tab")) >= 0) st.tab = p.get("tab");
  var secParam = p.get("section");
  if (secParam) {
    var bySlug = C.getSectionBySlug(secParam) || C.getSection(secParam);
    if (bySlug) st.section = bySlug.id;
  }
  if (p.get("q")) st.query = p.get("q");
  if (SORTS.some(function (x) { return x.id === p.get("sort"); })) st.sort = p.get("sort");

  GB.mount(
    "[data-page]",
    '<div class="Explore_page"><section class="container Explore_hero">' + GB.crumbs([{ href: "library.html", label: "Library" }]) +
      '<p class="kicker" data-reveal>Search the library</p>' + GB.words("Every book.|*Every shelf.*", { as: "h1", cls: "h1 Explore_title" }) +
      '<p class="lede" data-reveal>Browse all ' + books.length + " briefs, " + C.tracks.length + " curated tracks and " + C.plans.length + " guided plans — exactly what you&rsquo;ll find inside the app.</p>" +
      '<label class="Explore_search" data-reveal>' + I.search() + '<span class="sr-only">Search the library</span>' +
      '<input type="search" data-q value="' + esc(st.query) + '" placeholder="Search ' + books.length + ' books, authors, tracks…" autocomplete="off" spellcheck="false" /><kbd aria-hidden="true">/</kbd></label></section>' +
      '<div class="Explore_bar"><div class="container Explore_barInner"><div class="Explore_tabs" role="tablist" aria-label="Content type">' +
      TABS.map(function (t) {
        var n = t === "books" ? books.length : t === "tracks" ? C.tracks.length : C.plans.length;
        return '<button type="button" role="tab" class="Explore_tab" data-tab="' + t + '">' + t.charAt(0).toUpperCase() + t.slice(1) + "<span>" + n + "</span></button>";
      }).join("") +
      '</div><div class="Explore_sort" role="group" aria-label="Sort books" data-sorts>' +
      SORTS.map(function (x) {
        return '<button type="button" data-sort="' + x.id + '">' + x.label + "</button>";
      }).join("") + "</div></div></div>" +
      '<div class="container"><div class="Explore_shelves" role="group" aria-label="Filter by shelf" data-shelves>' +
      '<button type="button" class="Explore_shelf" data-section="all">All shelves</button>' +
      C.sections.map(function (x) {
        return (
          '<button type="button" class="Explore_shelf" data-section="' + x.id + '">' +
          (x.image ? '<img src="' + x.image + '" alt="" width="26" height="26" class="Explore_shelfArt" />' : "") + esc(x.title) + "<span>" + x.bookCount + "</span></button>"
        );
      }).join("") + '</div><p class="Explore_meta" aria-live="polite" data-meta></p><div data-results></div><div class="Explore_sentinel" aria-hidden="true" data-sentinel></div></div>' +
      GB.appCta() + "</div>"
  );

  var input = GB.$("[data-q]");
  var results = GB.$("[data-results]");
  var meta = GB.$("[data-meta]");
  var sentinel = GB.$("[data-sentinel]");
  var booted = false;

  var bookResults = function (q) {
    var out = books.filter(function (b, i) {
      return (st.section === "all" || b.sectionId === st.section) && (!q || index[i].indexOf(q) >= 0);
    });
    if (st.sort === "short") out.sort(function (a, b) { return a.minutes - b.minutes || a.title.localeCompare(b.title); });
    if (st.sort === "long") out.sort(function (a, b) { return b.minutes - a.minutes || a.title.localeCompare(b.title); });
    return out;
  };

  var render = function () {
    var q = C.fold(st.query.trim());
    GB.$$("[data-tab]").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.dataset.tab === st.tab));
    });
    GB.$("[data-sorts]").hidden = st.tab !== "books";
    GB.$("[data-shelves]").hidden = st.tab !== "books";
    GB.$$("[data-sort]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.sort === st.sort));
    });
    GB.$$("[data-section]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.section === st.section));
    });

    var html = "", total = 0, more = false;
    if (st.tab === "books") {
      var list = bookResults(q);
      total = list.length;
      more = st.limit < list.length;
      html = '<div class="Explore_books">' + list.slice(0, st.limit).map(GB.bookCard).join("") + "</div>";
    } else if (st.tab === "tracks") {
      var tr = C.tracks.filter(function (t) {
        return !q || C.fold(t.title + " " + t.subtitle + " " + t.description).indexOf(q) >= 0;
      });
      total = tr.length;
      html = '<div class="Explore_cards">' + tr.map(function (t) { return GB.trackCard(t); }).join("") + "</div>";
    } else {
      var pl = C.plans.filter(function (x) {
        return !q || C.fold(x.title + " " + x.masteryPoints.join(" ")).indexOf(q) >= 0;
      });
      total = pl.length;
      html = '<div class="Explore_cards">' + pl.map(function (x) { return GB.planCard(x, { reveal: false }); }).join("") + "</div>";
    }
    if (!total) {
      html =
        '<div class="Explore_empty"><p class="h3">Nothing on these shelves matches.</p><p>Try a different title, author or shelf.</p>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-clear>Clear filters</button></div>';
    }
    results.innerHTML = html;
    sentinel.hidden = !more;

    var sec = st.section !== "all" ? C.getSection(st.section) : null;
    var noun = st.tab === "books" ? (total === 1 ? "title" : "titles") : st.tab === "tracks" ? (total === 1 ? "track" : "tracks") : total === 1 ? "plan" : "plans";
    meta.innerHTML =
      "<strong>" + total + "</strong> " + noun + (st.tab === "books" && sec ? " on " + esc(sec.title) : "") + (st.query.trim() ? " matching “" + esc(st.query.trim()) + "”" : "") +
      (st.tab === "books" && sec ? '<a href="' + C.href.shelf(sec) + '" class="Explore_shelfLink">Open the ' + esc(sec.title) + " shelf →</a>" : "");

    // Keep the URL shareable.
    var u = new URLSearchParams();
    if (st.tab !== "books") u.set("tab", st.tab);
    if (st.tab === "books" && sec) u.set("section", sec.slug);
    if (st.query.trim()) u.set("q", st.query.trim());
    if (st.tab === "books" && st.sort !== "az") u.set("sort", st.sort);
    var qs = u.toString();
    history.replaceState(null, "", qs ? "?" + qs : location.pathname);

    if (booted) {
      GB.revealNow(results);
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }
  };

  var change = function (fn) {
    return function (e) {
      fn(e);
      st.limit = CHUNK;
      render();
    };
  };
  input.addEventListener("input", change(function () { st.query = input.value; }));
  GB.$$("[data-tab]").forEach(function (b) {
    b.addEventListener("click", change(function () { st.tab = b.dataset.tab; }));
  });
  GB.$$("[data-sort]").forEach(function (b) {
    b.addEventListener("click", change(function () { st.sort = b.dataset.sort; }));
  });
  GB.$$("[data-section]").forEach(function (b) {
    b.addEventListener("click", change(function () {
      st.section = st.section === b.dataset.section ? "all" : b.dataset.section;
    }));
  });
  results.addEventListener("click", function (e) {
    if (!e.target.closest("[data-clear]")) return;
    st.query = "";
    input.value = "";
    st.section = "all";
    st.limit = CHUNK;
    render();
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
      e.preventDefault();
      input.focus();
    }
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting && !sentinel.hidden) {
          st.limit += CHUNK;
          render();
        }
      },
      { rootMargin: "900px 0px" }
    ).observe(sentinel);
  }
  render();
  GB.onBoot(function () {
    booted = true;
  });
})();

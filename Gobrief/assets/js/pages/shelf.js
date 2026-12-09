/* One shelf (app/library/[shelf]/page.tsx): shelf.html?s=<slug> */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon;
  var sec = C.getSectionBySlug(GB.param("s") || "");
  if (!sec) {
    GB.mount("[data-page]", GB.notFound("shelf"));
    return;
  }
  var list = C.booksInSection(sec.id);
  var minutes = list.reduce(function (n, b) { return n + b.minutes; }, 0);
  GB.setTitle(sec.title + " — " + sec.bookCount + " book summaries", sec.subtitle + ". " + sec.bookCount + " " + sec.title + " books distilled into 15-minute briefs you can read or listen to on GoBrief.");

  var rank = function (id) {
    var f = C.FEATURED_IDS.indexOf(id);
    return f >= 0 ? f : 100 - C.tracksWithBook(id).length;
  };
  var picks = list.slice().sort(function (a, b) {
    return rank(a.id) - rank(b.id) || a.title.localeCompare(b.title);
  }).slice(0, 3);

  var shelfIds = new Set(list.map(function (b) { return b.id; }));
  var related = C.tracks
    .map(function (t) {
      return { t: t, n: t.bookIds.filter(function (id) { return shelfIds.has(id); }).length };
    })
    .filter(function (x) { return x.n > 0; })
    .sort(function (a, b) { return b.n - a.n; })
    .slice(0, 3);

  var counts = new Map();
  list.forEach(function (b) {
    C.authorsOf(b.id).forEach(function (a) {
      counts.set(a.slug, { a: a, n: ((counts.get(a.slug) || {}).n || 0) + 1 });
    });
  });
  var topAuthors = Array.from(counts.values()).sort(function (x, y) {
    return y.n - x.n || x.a.name.localeCompare(y.a.name);
  }).slice(0, 14);
  var others = C.sections.filter(function (x) { return x.id !== sec.id; });

  var aside = sec.image
    ? '<div class="ShelfPage_art" aria-hidden="true"><img src="' + sec.image + '" alt="" width="240" height="240" class="ShelfPage_artImg" />' +
      picks.map(function (b, i) {
        return GB.cover(b, { width: 110, decorative: true, eager: true, cls: "ShelfPage_artCover", style: "--i:" + i });
      }).join("") + "</div>"
    : undefined;

  GB.mount(
    "[data-page]",
    '<div class="ShelfPage_page" style="--s1:' + esc(sec.gradient[0]) + ";--s2:" + esc(sec.gradient[1]) + '">' +
      GB.pageHero({
        crumbs: [{ href: "library.html", label: "Library" }],
        kicker: "Shelf · " + sec.bookCount + " books",
        title: sec.title + "|*" + sec.subtitle + ".*",
        lede: sec.bookCount + " briefs and " + GB.duration(minutes) + " of ideas — about " + Math.round(minutes / sec.bookCount) + " minutes each. Read them or listen to them in the app.",
        aside: aside,
      }) +
      '<section class="container ShelfPage_block" aria-labelledby="start-title"><h2 id="start-title" class="ShelfPage_label" data-reveal>Start with these</h2><div class="ShelfPage_picks">' +
      picks.map(function (b) {
        return (
          '<a href="' + C.href.book(b.id) + '" class="ShelfPage_pick" data-reveal>' + GB.cover(b, { width: 150, decorative: true, cls: "ShelfPage_pickCover" }) +
          '<span class="ShelfPage_pickTitle">' + esc(b.shortTitle) + "</span>" + (b.author ? '<span class="ShelfPage_pickAuthor">' + esc(b.author) + "</span>" : "") +
          (b.about ? '<span class="ShelfPage_pickText">' + esc(b.about) + "</span>" : "") + '<span class="ShelfPage_pickMeta">' + b.minutes + "-min brief</span></a>"
        );
      }).join("") + "</div></section>" +
      '<section class="container ShelfPage_block" aria-labelledby="all-title"><h2 id="all-title" class="ShelfPage_label">Everything on ' + esc(sec.title) + "</h2>" +
      '<div><div class="ShelfGrid_bar"><label class="ShelfGrid_filter">' + I.search(18) + '<span class="sr-only">Filter ' + esc(sec.title) +
      '</span><input type="search" data-filter placeholder="Filter ' + list.length + ' books…" /></label><div class="ShelfGrid_sort" role="group" aria-label="Sort books">' +
      '<button type="button" aria-pressed="true" data-sort="az">A–Z</button><button type="button" aria-pressed="false" data-sort="short">Shortest</button><button type="button" aria-pressed="false" data-sort="long">Longest</button></div></div>' +
      '<p class="ShelfGrid_meta" aria-live="polite" data-meta></p><div data-grid></div></div></section>' +
      (related.length
        ? '<section class="container ShelfPage_block" aria-labelledby="tracks-title"><h2 id="tracks-title" class="ShelfPage_label" data-reveal>Tracks that draw on this shelf</h2><div class="ShelfPage_tracks">' +
          related.map(function (x) { return GB.trackCard(x.t, { reveal: true }); }).join("") + "</div></section>"
        : "") +
      (topAuthors.length
        ? '<section class="container ShelfPage_block" aria-labelledby="authors-title"><h2 id="authors-title" class="ShelfPage_label" data-reveal>Authors on this shelf</h2><ul class="ShelfPage_chips" data-reveal>' +
          topAuthors.map(function (x) {
            return '<li><a href="' + C.href.author(x.a.slug) + '" class="ShelfPage_chip">' + esc(x.a.name) + (x.n > 1 ? "<span>" + x.n + "</span>" : "") + "</a></li>";
          }).join("") + "</ul></section>"
        : "") +
      '<section class="container ShelfPage_block" aria-labelledby="other-title"><h2 id="other-title" class="ShelfPage_label" data-reveal>Other shelves</h2><ul class="ShelfPage_chips" data-reveal>' +
      others.map(function (o) {
        return (
          '<li><a href="' + C.href.shelf(o) + '" class="ShelfPage_chip">' + (o.image ? '<img src="' + o.image + '" alt="" width="24" height="24" class="ShelfPage_chipArt" loading="lazy" />' : "") +
          esc(o.title) + "<span>" + o.bookCount + "</span></a></li>"
        );
      }).join("") + "</ul></section>" +
      GB.appCta() + "</div>"
  );

  // ShelfGrid: filter + sort
  var state = { q: "", sort: "az" };
  var grid = GB.$("[data-grid]"), meta = GB.$("[data-meta]");
  var render = function () {
    var q = C.fold(state.q.trim());
    var out = list.filter(function (b) {
      return !q || C.fold(b.title + " " + b.author).indexOf(q) >= 0;
    });
    if (state.sort === "short") out.sort(function (a, b) { return a.minutes - b.minutes || a.title.localeCompare(b.title); });
    if (state.sort === "long") out.sort(function (a, b) { return b.minutes - a.minutes || a.title.localeCompare(b.title); });
    meta.textContent = out.length === list.length ? list.length + " books" : out.length + " of " + list.length + " books";
    grid.innerHTML = out.length
      ? '<div class="ShelfGrid_grid">' + out.map(GB.bookCard).join("") + "</div>"
      : '<p class="ShelfGrid_empty">Nothing on this shelf matches “' + esc(state.q) + "”.</p>";
  };
  GB.$("[data-filter]").addEventListener("input", function (e) {
    state.q = e.target.value;
    render();
  });
  GB.$$("[data-sort]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.sort = b.dataset.sort;
      GB.$$("[data-sort]").forEach(function (x) {
        x.setAttribute("aria-pressed", String(x === b));
      });
      render();
    });
  });
  render();
})();

/* The library hub (app/library/page.tsx) — every shelf, the bookcase wall, other ways in. */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon, s = C.stats;
  var featured = new Set(C.FEATURED_IDS);

  var shelves = C.sections.map(function (sec) {
    var list = C.booksInSection(sec.id);
    var covers = list.filter(function (b) {
      return featured.has(b.id);
    }).concat(list.filter(function (b) {
      return !featured.has(b.id);
    })).slice(0, 3);
    return { shelf: sec, list: list, covers: covers, minutes: list.reduce(function (n, b) { return n + b.minutes; }, 0) };
  });
  var byCount = shelves.slice().sort(function (a, b) {
    return b.shelf.bookCount - a.shelf.bookCount;
  });

  var shelfCard = function (x) {
    var sh = x.shelf;
    return (
      '<a href="' + C.href.shelf(sh) + '" class="ShelfCard_card" data-reveal style="--s1:' + esc(sh.gradient[0]) + ";--s2:" + esc(sh.gradient[1]) + '">' +
      '<div class="ShelfCard_top">' + (sh.image ? '<img src="' + sh.image + '" alt="" width="64" height="64" class="ShelfCard_art" loading="lazy" />' : "<span></span>") +
      '<span class="ShelfCard_count">' + sh.bookCount + "<small>books</small></span></div>" +
      '<h3 class="ShelfCard_title">' + esc(sh.title) + '</h3><p class="ShelfCard_sub">' + esc(sh.subtitle) + "</p>" +
      '<div class="ShelfCard_foot"><span class="ShelfCard_minutes">' + GB.duration(x.minutes) + ' of briefs</span><span class="ShelfCard_fan" aria-hidden="true">' +
      x.covers.map(function (b, i) {
        return GB.cover(b, { width: 56, decorative: true, cls: "ShelfCard_fanCover", style: "--i:" + i });
      }).join("") + "</span></div></a>"
    );
  };

  var bookcase =
    '<div class="Bookcase_case" data-bookcase>' +
    byCount.map(function (x) {
      return (
        '<div class="Bookcase_shelf"><a href="' + C.href.shelf(x.shelf) + '" class="Bookcase_label"><span class="Bookcase_labelTitle">' + esc(x.shelf.title) +
        '</span><span class="Bookcase_labelCount">' + x.list.length + ' books →</span></a><div class="Bookcase_board">' +
        x.list.map(function (b) {
          var h = GB.hash(b.id);
          return (
            '<a href="' + C.href.book(b.id) + '" class="Bookcase_spine" aria-label="' + esc(b.title) + '" data-title="' + esc(b.title) + '" style="--w:' +
            Math.round(7 + b.minutes * 0.62) + "px;--h:" + (78 + (h % 23)) + ";--c:" + esc(x.shelf.gradient[h % 2]) + ";--mix:" + (30 + (h % 35)) + '%"><span>' + esc(b.title) + "</span></a>"
          );
        }).join("") + "</div></div>"
      );
    }).join("") + "</div>";

  var ways = [
    { href: "tracks.html", n: C.tracks.length, label: "Curated tracks", text: "Reading lists that put the right books in the right order." },
    { href: "plans.html", n: C.plans.length, label: "Guided plans", text: "Multi-day challenges with quiz checkpoints and a finish line." },
    { href: "authors.html", n: C.authors.length, label: "Authors", text: "From Seneca to Walter Isaacson — every author, A to Z." },
    { href: "explore.html", n: s.books, label: "Search everything", text: "Every title, filterable by shelf, length and name." },
  ];

  GB.mount(
    "[data-page]",
    '<div class="LibraryPage_page">' +
      GB.pageHero({
        kicker: "The library",
        title: "A library you can|*actually finish.*",
        lede: "Every title in GoBrief — " + s.books + " briefs on " + s.sections + " shelves, free to browse. Pick a shelf, follow a track, or go straight to the book you&rsquo;ve been meaning to read.",
        children:
          '<form action="explore.html" method="get" class="LibraryPage_search" role="search">' + I.search() +
          '<label for="library-q" class="sr-only">Search the library</label><input id="library-q" name="q" type="search" placeholder="Search books and authors…" autocomplete="off" />' +
          '<button type="submit" class="btn btn--gold btn--sm">Search</button></form>' +
          '<dl class="LibraryPage_stats"><div><dt>Briefs</dt><dd>' + s.books + "</dd></div><div><dt>Shelves</dt><dd>" + s.sections + "</dd></div><div><dt>Authors</dt><dd>" +
          C.authors.length + "</dd></div><div><dt>Hours of ideas</dt><dd>" + Math.round(s.minutes / 60) + "</dd></div></dl>",
      }) +
      '<section class="container" aria-labelledby="shelves-title"><div class="LibraryPage_head"><h2 id="shelves-title" class="h3" data-reveal>Browse by shelf</h2>' +
      '<a href="explore.html" class="link" data-reveal>All ' + s.books + " books, A–Z</a></div>" +
      '<div class="LibraryPage_shelves">' + shelves.map(shelfCard).join("") + "</div></section>" +
      '<section class="container LibraryPage_wall" aria-labelledby="wall-title"><div class="LibraryPage_wallHead"><p class="kicker" data-reveal>The whole wall</p>' +
      '<h2 id="wall-title" class="h2" data-reveal>Every book, <em class="gold">one bookcase.</em></h2>' +
      '<p class="lede" data-reveal>One spine for each of the ' + s.books + " briefs, shelved by topic. The thicker the spine, the longer the brief — pick any one to open it.</p></div>" +
      bookcase + "</section>" +
      '<section class="container" aria-labelledby="ways-title"><h2 id="ways-title" class="h3 LibraryPage_waysTitle" data-reveal>Other ways in</h2><div class="LibraryPage_ways">' +
      ways.map(function (w) {
        return (
          '<a href="' + w.href + '" class="LibraryPage_way" data-reveal><span class="LibraryPage_wayN">' + w.n + '</span><span class="LibraryPage_wayLabel">' + w.label +
          '</span><span class="LibraryPage_wayText">' + w.text + "</span>" + I.arrow() + "</a>"
        );
      }).join("") + "</div></section>" +
      GB.appCta() + "</div>"
  );

  GB.onBoot(function () {
    if (!GB.motion()) return;
    gsap.matchMedia().add(GB.MOTION_OK, function () {
      GB.$$(".Bookcase_shelf").forEach(function (shelf) {
        gsap.fromTo(
          shelf.querySelectorAll(".Bookcase_spine"),
          { yPercent: 35, opacity: 0, rotate: function (i) { return ((i * 37) % 9) - 4; } },
          { yPercent: 0, opacity: 1, rotate: 0, ease: "power2.out", stagger: { each: 0.01, from: "random" }, scrollTrigger: { trigger: shelf, start: "top 92%", end: "top 45%", scrub: 0.6 } }
        );
      });
    });
  });
})();

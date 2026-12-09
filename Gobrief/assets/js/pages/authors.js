/* Authors: the index (authors.html) and one author (author.html?a=) —
   app/authors/page.tsx, app/authors/[slug]/page.tsx, components/authors/AuthorIndex.tsx */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon;
  var mount = GB.$("[data-page]");
  var authors = C.authors;

  if (mount.dataset.page === "list") {
    var top = authors.filter(function (a) { return a.bookIds.length >= 3; }).sort(function (a, b) {
      return b.bookIds.length - a.bookIds.length || a.name.localeCompare(b.name);
    });
    var entries = authors.map(function (a) {
      return { slug: a.slug, name: a.name, count: a.bookIds.length, letter: C.indexLetter(a) };
    });
    var letters = [];
    entries.forEach(function (e) {
      if (letters.indexOf(e.letter) < 0) letters.push(e.letter);
    });
    GB.mount(
      mount,
      '<div class="AuthorsPage_page">' +
        GB.pageHero({
          crumbs: [{ href: "library.html", label: "Library" }],
          kicker: "Authors",
          title: "The minds behind|*the books.*",
          lede: authors.length + " authors across " + C.stats.books + " briefs. Find everything GoBrief has from writers you already trust — or meet someone new.",
        }) +
        '<section class="container" aria-labelledby="most-title"><h2 id="most-title" class="AuthorsPage_label" data-reveal>Most on our shelves</h2><div class="AuthorsPage_top">' +
        top.map(function (a) {
          return (
            '<a href="' + C.href.author(a.slug) + '" class="AuthorsPage_card" data-reveal><span class="AuthorsPage_stack" aria-hidden="true">' +
            C.booksByIds(a.bookIds.slice(0, 3)).map(function (b, i) {
              return GB.cover(b, { width: 70, decorative: true, cls: "AuthorsPage_stackCover", style: "--i:" + i });
            }).join("") + '</span><span class="AuthorsPage_name">' + esc(a.name) + '</span><span class="AuthorsPage_count">' + a.bookIds.length + " briefs</span></a>"
          );
        }).join("") + "</div></section>" +
        '<section class="container AuthorsPage_index" aria-labelledby="az-title"><h2 id="az-title" class="AuthorsPage_label">Every author, A–Z</h2>' +
        '<div><div class="AuthorIndex_bar"><label class="AuthorIndex_filter">' + I.search(18) + '<span class="sr-only">Find an author</span><input type="search" data-filter placeholder="Find one of ' +
        entries.length + ' authors…" /></label><nav class="AuthorIndex_letters" aria-label="Jump to letter" data-letters></nav></div><div data-groups></div></div></section>' +
        GB.appCta() + "</div>"
    );
    var lettersEl = GB.$("[data-letters]"), groupsEl = GB.$("[data-groups]"), filter = GB.$("[data-filter]");
    var render = function () {
      var q = C.fold(filter.value.trim());
      var map = new Map();
      entries.forEach(function (e) {
        if (q && C.fold(e.name).indexOf(q) < 0) return;
        if (!map.has(e.letter)) map.set(e.letter, []);
        map.get(e.letter).push(e);
      });
      lettersEl.innerHTML = letters.map(function (l) {
        return map.has(l) ? '<a href="#letter-' + l + '">' + l + "</a>" : '<span aria-hidden="true">' + l + "</span>";
      }).join("");
      groupsEl.innerHTML = map.size
        ? '<div class="AuthorIndex_groups">' +
          Array.from(map.entries()).map(function (g) {
            return (
              '<section id="letter-' + g[0] + '" class="AuthorIndex_group" aria-label="' + g[0] + '"><h3 class="AuthorIndex_letter">' + g[0] + '</h3><ul class="AuthorIndex_names">' +
              g[1].map(function (e) {
                return '<li><a href="' + C.href.author(e.slug) + '">' + esc(e.name) + (e.count > 1 ? "<span>" + e.count + "</span>" : "") + "</a></li>";
              }).join("") + "</ul></section>"
            );
          }).join("") + "</div>"
        : '<p class="AuthorIndex_empty">No author matches “' + esc(filter.value) + "”.</p>";
      if (window.ScrollTrigger && GB.lenis) ScrollTrigger.refresh();
    };
    filter.addEventListener("input", render);
    render();
    return;
  }

  var a = C.getAuthor(GB.param("a") || "");
  if (!a) {
    GB.mount(mount, GB.notFound("author"));
    return;
  }
  var list = C.booksByIds(a.bookIds);
  GB.setTitle(
    a.name + " — book summaries",
    (list.length === 1 ? list[0].shortTitle + " by " + a.name : list.length + " books by " + a.name) + ", distilled into 15-minute briefs on GoBrief: " +
      list.slice(0, 4).map(function (b) { return b.shortTitle; }).join(", ") + "."
  );
  var shelves = [];
  list.forEach(function (b) {
    var sec = C.getSection(b.sectionId);
    if (sec && shelves.indexOf(sec) < 0) shelves.push(sec);
  });
  var co = new Map();
  list.forEach(function (b) {
    C.authorsOf(b.id).forEach(function (x) {
      if (x.slug !== a.slug) co.set(x.slug, x);
    });
  });
  var coauthors = Array.from(co.values());
  var shelfIds = new Set(list.map(function (b) { return b.sectionId; }));
  var neighbours = authors
    .filter(function (x) { return x.slug !== a.slug && !co.has(x.slug); })
    .map(function (x) {
      return { x: x, n: C.booksByIds(x.bookIds).filter(function (b) { return shelfIds.has(b.sectionId); }).length };
    })
    .filter(function (e) { return e.n > 0; })
    .sort(function (p, q) { return q.n - p.n || q.x.bookIds.length - p.x.bookIds.length || p.x.name.localeCompare(q.x.name); })
    .slice(0, 12);

  var lede = shelves.length
    ? "On GoBrief&rsquo;s " +
      shelves.map(function (sec, i) {
        return (i > 0 ? (i === shelves.length - 1 ? " and " : ", ") : "") + '<a href="' + C.href.shelf(sec) + '" class="AuthorPage_inline">' + esc(sec.title) + "</a>";
      }).join("") + " " + (shelves.length === 1 ? "shelf" : "shelves") + "."
    : undefined;

  GB.mount(
    mount,
    '<div class="AuthorPage_page">' +
      GB.pageHero({
        crumbs: [{ href: "library.html", label: "Library" }, { href: "authors.html", label: "Authors" }],
        kicker: "Author · " + list.length + " " + (list.length === 1 ? "brief" : "briefs"),
        title: a.name.replace(/[|*]/g, ""),
        lede: lede,
      }) +
      '<section class="container" aria-label="Books by ' + esc(a.name) + '"><div class="AuthorPage_list">' +
      list.map(function (b) {
        var sec = C.getSection(b.sectionId);
        return GB.bookRow(b, b.about, sec && sec.title);
      }).join("") + "</div></section>" +
      (coauthors.length
        ? '<section class="container AuthorPage_block" aria-labelledby="with-title"><h2 id="with-title" class="AuthorPage_label" data-reveal>Written with</h2><ul class="AuthorPage_chips" data-reveal>' +
          coauthors.map(function (x) {
            return '<li><a href="' + C.href.author(x.slug) + '" class="AuthorPage_chip">' + esc(x.name) + "</a></li>";
          }).join("") + "</ul></section>"
        : "") +
      (neighbours.length
        ? '<section class="container AuthorPage_block" aria-labelledby="near-title"><h2 id="near-title" class="AuthorPage_label" data-reveal>On the same shelves</h2><ul class="AuthorPage_chips" data-reveal>' +
          neighbours.map(function (e) {
            return '<li><a href="' + C.href.author(e.x.slug) + '" class="AuthorPage_chip">' + esc(e.x.name) + (e.x.bookIds.length > 1 ? "<span>" + e.x.bookIds.length + "</span>" : "") + "</a></li>";
          }).join("") + '</ul><p class="AuthorPage_all" data-reveal><a href="authors.html" class="link">All ' + authors.length + " authors, A–Z</a></p></section>"
        : "") +
      GB.appCta() + "</div>"
  );
})();

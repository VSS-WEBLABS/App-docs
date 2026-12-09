/* A book (app/books/[id]/page.tsx): book.html?id=<id> */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon;
  var book = C.getBook(GB.param("id") || "");
  if (!book) {
    GB.mount("[data-page]", GB.notFound("book"));
    return;
  }
  var d = C.getDetails(book.id);
  var section = C.getSection(book.sectionId);
  var inTracks = C.tracksWithBook(book.id);
  var credited = C.authorsOf(book.id);
  var seen = new Set();
  credited.forEach(function (a) {
    a.bookIds.forEach(function (id) {
      if (id !== book.id) seen.add(id);
    });
  });
  var byAuthors = C.booksByIds(Array.from(seen)).slice(0, 6);
  var shelfmates = C.booksInSection(book.sectionId).filter(function (b) {
    return b.id !== book.id && byAuthors.indexOf(b) < 0;
  });
  var start = shelfmates.length ? (book.id.length * 7) % shelfmates.length : 0;
  var more = shelfmates.slice(start).concat(shelfmates.slice(0, start)).slice(0, 6);

  var by = book.author ? " by " + book.author : "";
  GB.setTitle(book.shortTitle + by + " — " + book.minutes + "-minute summary", ((d && (d.journey || d.description)) || book.title + by + ", distilled into a " + book.minutes + "-minute brief.").slice(0, 300));

  var amazon = "";
  if (d && d.amazonLink && window.GBAmazon) {
    amazon =
      '<a class="btn btn--ghost btn--lg" href="' + esc(GBAmazon.href(d.amazonLink, book.title, book.author)) + '" target="_blank" rel="sponsored noopener">Get the full book ' + I.arrowUp() + "</a>" +
      (GBAmazon.tagged ? '<p class="Amazon_disclosure">' + esc(GBAmazon.disclosure) + "</p>" : "");
  }

  var authorLine = book.author
    ? '<p class="BookPage_author" data-reveal>by ' +
      (credited.length
        ? credited.map(function (a, i) {
            return (i > 0 ? (i === credited.length - 1 ? " &amp; " : ", ") : "") + '<a href="' + C.href.author(a.slug) + '">' + esc(a.name) + "</a>";
          }).join("")
        : esc(book.author)) + "</p>"
    : "";

  var related = function (title, link, inner, cls) {
    return (
      '<section class="container BookPage_related"><div class="BookPage_relatedHead"><h2 class="h3" data-reveal>' + title + "</h2>" + (link || "") + "</div>" +
      '<div class="' + cls + '">' + inner + "</div></section>"
    );
  };

  GB.mount(
    "[data-page]",
    '<article class="BookPage_page"><div class="container BookPage_hero">' +
      '<div class="Tilt_stage" data-tilt><div class="Tilt_book">' + GB.cover(book, { width: 340, eager: true, cls: "Tilt_cover" }) +
      '<span class="Tilt_pages" aria-hidden="true"></span></div><span class="Tilt_glow" aria-hidden="true"></span></div>' +
      '<div class="BookPage_info"><nav class="BookPage_crumbs" aria-label="Breadcrumb"><a href="library.html">Library</a>' +
      (section ? '<span aria-hidden="true">/</span><a href="' + C.href.shelf(section) + '">' + esc(section.title) + "</a>" : "") + "</nav>" +
      '<h1 class="BookPage_title" data-reveal>' + esc(book.shortTitle) + "</h1>" +
      (book.subtitle ? '<p class="BookPage_subtitle" data-reveal>' + esc(book.subtitle) + "</p>" : "") + authorLine +
      '<div class="BookPage_chips" data-reveal><span class="chip chip--gold">' + I.clock() + " " + book.minutes + '-min brief</span><span class="chip">Read &amp; listen</span><span class="chip">' +
      (book.premium ? "Premium" : "Free") + "</span></div>" +
      (d && d.journey ? '<p class="BookPage_standfirst" data-reveal>' + esc(d.journey) + "</p>" : "") +
      '<div class="BookPage_actions" data-reveal><a class="btn btn--gold btn--lg" href="' + GB.PLAY + '" target="_blank" rel="noopener">' + I.play(20) + " " +
      (book.premium ? "Read with Premium" : "Read the free brief") + "</a>" + amazon + "</div></div></div>" +
      '<div class="container BookPage_body">' +
      (d && d.description ? '<section class="BookPage_block" data-reveal><h2 class="BookPage_blockTitle">The idea</h2><p class="BookPage_idea">' + esc(d.description) + "</p></section>" : "") +
      (d && d.whoShouldRead.length
        ? '<section class="BookPage_block"><h2 class="BookPage_blockTitle" data-reveal>Who should read this</h2><ol class="BookPage_who">' +
          d.whoShouldRead.map(function (w, i) {
            return '<li data-reveal><span class="BookPage_whoNum">' + GB.pad(i + 1) + "</span><p>" + esc(w) + "</p></li>";
          }).join("") + "</ol></section>"
        : "") +
      "</div>" +
      (byAuthors.length
        ? related(
            "More by " + (credited.length === 1 ? esc(credited[0].name) : "the same authors"),
            credited.length === 1 ? '<a href="' + C.href.author(credited[0].slug) + '" class="link" data-reveal>All ' + credited[0].bookIds.length + " on GoBrief</a>" : "",
            byAuthors.map(GB.bookCard).join(""),
            "BookPage_more"
          )
        : "") +
      (inTracks.length
        ? '<section class="container BookPage_related"><h2 class="h3" data-reveal>Part of ' + (inTracks.length === 1 ? "a curated track" : inTracks.length + " curated tracks") +
          '</h2><div class="BookPage_tracks">' + inTracks.map(function (t) { return GB.trackCard(t, { reveal: true }); }).join("") + "</div></section>"
        : "") +
      (more.length && section
        ? related("More from " + esc(section.title), '<a href="' + C.href.shelf(section) + '" class="link" data-reveal>All ' + section.bookCount + " on this shelf</a>", more.map(GB.bookCard).join(""), "BookPage_more")
        : "") +
      "</article>"
  );

  // The hero cover lifts in, then follows the pointer in 3D.
  GB.onBoot(function () {
    if (!GB.motion()) return;
    gsap.matchMedia().add(GB.MOTION_OK, function () {
      var el = GB.$("[data-tilt]");
      var card = GB.$(".Tilt_book", el);
      gsap.fromTo(card, { rotateY: -28, rotateX: 8, y: 40, opacity: 0 }, { rotateY: -12, rotateX: 4, y: 0, opacity: 1, duration: 1.4, ease: "expo.out", delay: 0.15 });
      if (!window.matchMedia("(pointer: fine)").matches) return;
      var rx = gsap.quickTo(card, "rotateX", { duration: 0.6, ease: "power3.out" });
      var ry = gsap.quickTo(card, "rotateY", { duration: 0.6, ease: "power3.out" });
      var move = function (e) {
        var r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 26 - 6);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 18);
      };
      var leave = function () {
        rx(4);
        ry(-12);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return function () {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });
  });
})();

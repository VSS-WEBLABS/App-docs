/* Tracks: the list (tracks.html) and one track (track.html?id=) —
   app/tracks/page.tsx, app/tracks/[id]/page.tsx, components/track/Syllabus.tsx */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon;
  var mount = GB.$("[data-page]");

  if (mount.dataset.page === "list") {
    var ids = new Set();
    C.tracks.forEach(function (t) {
      t.bookIds.forEach(function (id) { ids.add(id); });
    });
    var minutes = C.tracks.reduce(function (n, t) { return n + t.totalMinutes; }, 0);
    GB.mount(
      mount,
      '<div class="TracksPage_page">' +
        GB.pageHero({
          crumbs: [{ href: "library.html", label: "Library" }],
          kicker: "Curated tracks",
          title: "Reading lists with|*a point of view.*",
          lede: C.tracks.length + " tracks that put the right books in the right order — " + ids.size + " briefs and " + Math.round(minutes / 60) + " hours of listening, so you always know what to read next.",
        }) +
        '<section class="container" aria-label="All tracks"><ol class="TracksPage_list">' +
        C.tracks.map(function (t, i) {
          return (
            '<li style="--t1:' + esc(t.gradient[0]) + ";--t2:" + esc(t.gradient[1]) + '"><a href="' + C.href.track(t.id) + '" class="TracksPage_row" data-reveal>' +
            '<span class="TracksPage_num">' + GB.pad(i + 1) + '</span><span class="TracksPage_text"><span class="TracksPage_title">' + esc(t.title) +
            '</span><span class="TracksPage_subtitle">' + esc(t.subtitle) + '</span><span class="TracksPage_desc">' + esc(t.description) +
            '</span><span class="TracksPage_meta">' + t.bookCount + " books · " + t.totalMinutes + ' min</span></span><span class="TracksPage_covers" aria-hidden="true">' +
            C.booksByIds(t.bookIds.slice(0, 4)).map(function (b, j) {
              return GB.cover(b, { width: 78, decorative: true, cls: "TracksPage_cover", style: "--j:" + j });
            }).join("") + "</span>" + I.arrow() + "</a></li>"
          );
        }).join("") + "</ol></section>" +
        GB.appCta({ title: "Follow a track", accent: "in the app.", lede: "Read or listen to every book on a track — and download them for offline listening with Premium." }) +
        "</div>"
    );
    return;
  }

  var track = C.getTrack(GB.param("id") || "");
  if (!track) {
    GB.mount(mount, GB.notFound("track"));
    return;
  }
  GB.setTitle(track.title + " — a curated reading track", track.description + " " + track.bookCount + " books, " + track.totalMinutes + " minutes of briefs.");
  var list = C.booksByIds(track.bookIds);
  var others = C.tracks.filter(function (t) { return t.id !== track.id; }).slice(0, 3);

  GB.mount(
    mount,
    '<article class="TrackPage_page" style="--t1:' + esc(track.gradient[0]) + ";--t2:" + esc(track.gradient[1]) + '"><header class="container TrackPage_head">' +
      GB.crumbs([{ href: "library.html", label: "Library" }, { href: "tracks.html", label: "Tracks" }]) +
      '<p class="kicker" data-reveal>Curated track</p>' + GB.words(track.title, { as: "h1", cls: "h1 TrackPage_title" }) +
      '<p class="TrackPage_subtitle" data-reveal>' + esc(track.subtitle) + '</p><p class="lede" data-reveal>' + esc(track.description) + "</p>" +
      '<dl class="TrackPage_stats" data-reveal><div><dt>Books</dt><dd>' + track.bookCount + "</dd></div><div><dt>Minutes</dt><dd>" + track.totalMinutes +
      "</dd></div><div><dt>One a day</dt><dd>" + track.bookCount + " days</dd></div></dl></header>" +
      '<section class="container TrackPage_body" aria-label="Reading order"><ol class="Syllabus_list" data-syllabus><span class="Syllabus_rule" aria-hidden="true"><span class="Syllabus_fill"></span></span>' +
      list.map(function (b, i) {
        var sec = C.getSection(b.sectionId);
        return (
          '<li class="Syllabus_item"><a href="' + C.href.book(b.id) + '" class="Syllabus_row"><span class="Syllabus_num">' + GB.pad(i + 1) + "</span>" +
          GB.cover(b, { width: 78, decorative: true, cls: "Syllabus_cover" }) + '<span class="Syllabus_text"><span class="Syllabus_title">' + esc(b.shortTitle) +
          '</span><span class="Syllabus_author">' + esc(b.author) + '</span><span class="Syllabus_meta">' + b.minutes + " min · " + esc(sec ? sec.title : "") + "</span></span>" + I.arrow() + "</a></li>"
        );
      }).join("") + "</ol>" +
      '<div class="TrackPage_cta" data-reveal><p class="h3">Follow this track in the app — in order, at your pace.</p><a class="btn btn--gold btn--lg" href="' + GB.PLAY +
      '" target="_blank" rel="noopener">' + I.play(20) + " Get GoBrief</a></div></section>" +
      '<section class="container TrackPage_others"><h2 class="h3" data-reveal>More tracks</h2><div class="TrackPage_grid">' +
      others.map(function (t) { return GB.trackCard(t, { reveal: true }); }).join("") + "</div></section></article>"
  );

  // The gold rule fills as you work down the list.
  GB.onBoot(function () {
    if (!GB.motion()) return;
    gsap.matchMedia().add(GB.MOTION_OK, function () {
      var root = GB.$("[data-syllabus]");
      root.dataset.animated = "";
      gsap.fromTo(".Syllabus_fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: root, start: "top 60%", end: "bottom 60%", scrub: 0.4 } });
      GB.$$(".Syllabus_item", root).forEach(function (li) {
        gsap.fromTo(li, { opacity: 0.25 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: li, start: "top 85%", end: "top 60%", scrub: true } });
      });
    });
  });
})();

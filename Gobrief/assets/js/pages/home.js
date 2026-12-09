/* Homepage: the story in seven chapters (app/page.tsx + components/home/*). */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon;
  var s = C.stats;

  GB.$$("[data-stat]").forEach(function (el) {
    el.textContent = s[el.dataset.stat];
  });

  /* ---------- Hero: the cover wall ---------- */
  var featured = C.featuredBooks();
  var wall = GB.$("[data-hero-wall]");
  wall.innerHTML = [0, 1, 2, 3].map(function (c) {
    var col = featured.filter(function (_, i) {
      return i % 4 === c;
    }).slice(0, 7);
    return (
      '<div class="Hero_col" data-dir="' + (c % 2 ? "down" : "up") + '"><div class="Hero_colTrack" style="animation-duration:' + (70 + c * 14) + 's">' +
      col.concat(col).map(function (b, i) {
        return GB.cover(b, { width: 190, decorative: true, eager: i < 5 });
      }).join("") + "</div></div>"
    );
  }).join("");

  var hero = GB.$("[data-hero]");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      hero.toggleAttribute("data-paused", !e[0].isIntersecting);
    }).observe(hero);
  }

  /* ---------- Chapter I: the pile ---------- */
  var shelves = C.sections.slice().sort(function (a, b) {
    return b.bookCount - a.bookCount;
  });
  var summary = shelves.map(function (x) {
    return x.title + " " + x.bookCount;
  }).join(", ");
  GB.mount(
    '[data-mount="pile"]',
    '<section id="pile" class="Pile_scene" data-chapter aria-labelledby="pile-title"><div class="Pile_pin" data-pile-pin><div class="container Pile_grid">' +
      '<div class="Pile_copy"><p class="kicker">Chapter I — The pile</p><div class="Pile_steps">' +
      '<div class="Pile_step" data-step><h2 id="pile-title" class="h2 Pile_h">There are more great books than <em class="gold">evenings.</em></h2>' +
      '<p class="lede">' + s.books + " of the most recommended nonfiction books ever written — the ones everyone says you should read, piling up.</p></div>" +
      '<div class="Pile_step" data-step><h3 class="h2 Pile_h">Sorted onto ' + shelves.length + ' <em class="gold">shelves.</em></h3>' +
      '<p class="lede">From Self-Growth and Money to Spirituality and Leadership. Browse by the kind of growth you&rsquo;re after, not an endless feed.</p></div>' +
      '<div class="Pile_step" data-step><h3 class="h2 Pile_h">Fifteen <em class="gold">minutes</em> each.</h3>' +
      '<p class="lede">Every brief takes about a quarter of an hour. One a day, and the whole library is yours in ' + s.books + " days.</p>" +
      '<p class="Pile_counter" aria-hidden="true">Day <span data-day>1</span> <i>/ ' + s.books + "</i></p></div></div></div>" +
      '<div class="Pile_stageWrap"><div class="Pile_legends" aria-hidden="true"><span data-legend><i></i> = one book</span><span data-legend><i data-gold></i> = one day, one brief</span></div>' +
      '<div class="Pile_stage" data-pile-stage role="img" aria-label="' + esc("Bar chart: " + s.books + " books across " + shelves.length + " shelves — " + summary + ".") + '">' +
      shelves.map(function (x) {
        return (
          '<div class="Pile_row" aria-hidden="true"><span class="Pile_label" data-label><span>' + esc(x.title) + "</span><b>" + x.bookCount + "</b></span>" +
          '<span class="Pile_cells">' + new Array(x.bookCount + 1).join("<i data-cell></i>") + "</span></div>"
        );
      }).join("") + "</div></div></div></div></section>"
  );

  /* ---------- Chapter II: the page (text) ---------- */
  var PAGE = [
    "A great book is built for depth. Its argument is made, then made again through a new story. A study is cited, then a second, then a third. Each chapter circles back before it moves on, and somewhere between the anecdotes and the footnotes you lose the thread — or the evening. Underneath it all sit ",
    { key: 0, text: "the core argument" },
    ", ",
    { key: 1, text: "the stories that prove it" },
    " and ",
    { key: 2, text: "the takeaways you can use tomorrow" },
    ". That is what a brief keeps, in about ",
    { key: 3, text: "fifteen minutes" },
    ". Everything else stays on the shelf, waiting for the day you want the whole book.",
  ];
  GB.$("[data-distill-text]").innerHTML = PAGE.map(function (seg) {
    if (typeof seg !== "string") return '<mark class="Distill_mark" data-key="' + seg.key + '">' + esc(seg.text) + "</mark>";
    return seg.split(/(\s+)/).map(function (w) {
      return /^\s+$/.test(w) || !w ? w : "<span data-dim>" + esc(w) + "</span>";
    }).join("");
  }).join("");

  /* ---------- Chapters III–VII ---------- */
  GB.mount('[data-mount="listen"]', GB.readListen({ books: featured.slice(0, 10) }));
  GB.mount('[data-mount="remember"]', GB.remember({ totals: { quizzes: s.quizzes, questions: s.questions } }));

  var plan = C.getPlan("prod_4_day") || C.plans[0];
  GB.mount(
    '[data-mount="paths"]',
    '<section id="paths" class="section Paths_scene" data-chapter aria-labelledby="paths-title"><div class="container">' +
      '<header class="Paths_head"><p class="kicker" data-reveal>Chapter V — Paths</p>' + GB.words("Don't just read.|*Change.*", { id: "paths-title", cls: "h2" }) +
      '<p class="lede" data-reveal>Guided plans turn reading into a practice: a few briefs a day, a quiz checkpoint after each stretch, and a clear finish line. Here&rsquo;s the ' +
      plan.totalDays + "-day " + esc(plan.name) + ", step by step.</p></header>" +
      '<div class="Paths_journey"><div class="Paths_planTag" data-reveal>' + (plan.badge ? '<span class="chip chip--gold">' + esc(plan.badge) + "</span>" : "") +
      '<span class="chip">' + plan.totalDays + " days · " + plan.totalSteps + " steps</span></div>" + GB.journey(plan.sections) +
      '<div class="Paths_journeyEnd" data-reveal><a href="' + C.href.plan(plan.id) + '" class="btn btn--ghost">Open the ' + esc(plan.name) + " " + I.arrow() + "</a></div></div>" +
      '<div class="Paths_all"><div class="Paths_allHead"><h3 class="h3" data-reveal>All ' + C.plans.length + ' plans</h3><a href="plans.html" class="link" data-reveal>Browse every plan</a></div>' +
      '<div class="Paths_grid">' + C.plans.map(function (p) {
        return GB.planCard(p);
      }).join("") + "</div></div></div></section>"
  );

  GB.mount(
    '[data-mount="tracks"]',
    '<section id="tracks" class="Tracks_scene" data-chapter aria-labelledby="tracks-title" data-tracks><div class="Tracks_pin" data-tracks-pin>' +
      '<div class="container Tracks_head"><div><p class="kicker" data-reveal>Chapter VI — Tracks</p>' + GB.words("Follow a track.|*Master a topic.*", { id: "tracks-title", cls: "h2" }) + "</div>" +
      '<div class="Tracks_headSide"><p class="lede" data-reveal>' + C.tracks.length + " reading lists that put the right books in the right order — so you always know what to read next.</p>" +
      '<p class="Tracks_counter" aria-hidden="true"><span data-track-count>01</span> / ' + GB.pad(C.tracks.length) + "</p></div></div>" +
      '<div class="Tracks_viewport"><div class="Tracks_rail" data-tracks-rail>' +
      C.tracks.map(function (t, i) {
        return '<div class="Tracks_slot">' + GB.trackCard(t, { index: i }) + "</div>";
      }).join("") +
      '<div class="Tracks_slot Tracks_endSlot"><a href="tracks.html" class="Tracks_endCard"><span class="h3">Every track, one place.</span><span class="Tracks_endCta">Browse all tracks ' + I.arrow() + "</span></a></div>" +
      "</div></div></div></section>"
  );

  GB.mount(
    '[data-mount="library"]',
    '<section id="library" class="section HomeLib_scene" data-chapter aria-labelledby="library-title"><div class="container HomeLib_head">' +
      '<p class="kicker" data-reveal>Chapter VII — The library</p>' + GB.words(C.sections.length + " shelves.|*" + s.books + " books.*", { id: "library-title", cls: "h2" }) +
      '<p class="lede" data-reveal>From Stoic philosophy to startup playbooks. Browse every title, track and plan for free — then read or listen in the app.</p></div>' +
      '<div class="CoverRows_rows" data-cover-rows>' + [1, 2, 3].map(function (seed) {
        return '<div class="CoverRows_row">' + C.sampleBooks(14, seed).map(function (b) {
          return '<a href="' + C.href.book(b.id) + '" class="CoverRows_item" tabindex="-1">' + GB.cover(b, { width: 150 }) + "</a>";
        }).join("") + "</div>";
      }).join("") + "</div>" +
      '<div class="container"><ul class="HomeLib_shelves">' + C.sections.map(function (x) {
        return (
          '<li data-reveal><a href="' + C.href.shelf(x) + '" class="HomeLib_shelf">' +
          (x.image ? '<img src="' + x.image + '" alt="" width="72" height="72" class="HomeLib_art" loading="lazy" />' : "") +
          '<span class="HomeLib_shelfText"><span class="HomeLib_shelfTitle">' + esc(x.title) + '</span><span class="HomeLib_shelfSub">' + esc(x.subtitle) + "</span></span>" +
          '<span class="HomeLib_count">' + x.bookCount + "</span></a></li>"
        );
      }).join("") + '</ul><div class="HomeLib_cta" data-reveal><a href="library.html" class="btn btn--gold btn--lg">Open the library ' + I.arrow() + "</a></div></div></section>"
  );

  GB.mount('[data-mount="pricing"]', GB.pricing({ total: s.books }));

  GB.mount(
    '[data-mount="faq"]',
    '<section id="faq" class="section HomeFaq_scene" aria-labelledby="faq-title"><div class="container HomeFaq_grid"><header class="HomeFaq_head">' +
      '<p class="kicker" data-reveal>FAQ</p>' + GB.words("Questions,|*answered.*", { id: "faq-title", cls: "h2" }) +
      '<p class="HomeFaq_side" data-reveal>More in the <a href="faq.html">full FAQ</a> — or browse all ' + s.books + ' titles in the <a href="library.html">library</a>.</p></header>' +
      '<div class="HomeFaq_list">' + C.homeFaq(C.buildFaq()).map(function (it) {
        return '<details class="HomeFaq_item" data-reveal><summary>' + esc(it.q) + '<span class="HomeFaq_x" aria-hidden="true"></span></summary><div class="HomeFaq_answer"><p>' + GB.rich(it.a) + "</p></div></details>";
      }).join("") + "</div></div></section>"
  );

  GB.mount('[data-mount="store"]', GB.storeButtons({ align: "center" }));

  /* ---------- Chapter rail ---------- */
  var rail = GB.$("[data-rail]");
  var railLinks = GB.$$("a", rail);
  var raf = 0;
  var updateRail = function () {
    raf = 0;
    var mid = window.innerHeight * 0.5;
    var current = -1;
    railLinks.forEach(function (a, i) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (!el) return;
      var box = (el.parentElement && el.parentElement.classList.contains("pin-spacer") ? el.parentElement : el).getBoundingClientRect();
      if (box.top <= mid && box.bottom > mid) current = i;
    });
    railLinks.forEach(function (a, i) {
      if (i === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    rail.dataset.visible = String(current >= 0);
    var paper = GB.$$("[data-paper]").some(function (el) {
      var r = el.getBoundingClientRect();
      return r.top <= mid && r.bottom > mid;
    });
    if (paper) rail.dataset.tone = "paper";
    else delete rail.dataset.tone;
  };
  var onScroll = function () {
    if (!raf) raf = requestAnimationFrame(updateRail);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  railLinks.forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href").slice(1);
      var el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      GB.scrollTo(el, 0);
      history.replaceState(null, "", "#" + id);
    });
  });
  updateRail();

  /* ================= Motion (registered in page order) ================= */
  var mm = function (query, fn) {
    if (!GB.motion()) return;
    gsap.matchMedia().add(query, fn);
  };

  // Hero
  GB.onBoot(function () {
    if (!GB.motion()) return;
    var intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro
      .fromTo("[data-intro]", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1, stagger: 0.09 }, 0.45)
      .fromTo(".Hero_col", { opacity: 0, yPercent: 18 }, { opacity: 1, yPercent: 0, duration: 1.6, stagger: 0.14, ease: "expo.out" }, 0.1);
    var out = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
    gsap.to(".Hero_copy", { yPercent: -18, opacity: 0.15, ease: "none", scrollTrigger: out });
    gsap.to(".Hero_wall", { yPercent: 12, scale: 0.94, opacity: 0.35, ease: "none", scrollTrigger: out });
  });

  // Chapter I — heap → shelves → 500 days
  GB.onBoot(function () {
    mm(GB.MOTION_OK, function () {
      var sceneEl = GB.$("#pile");
      var pin = GB.$("[data-pile-pin]");
      var stageEl = GB.$("[data-pile-stage]");
      var day = GB.$("[data-day]");
      sceneEl.dataset.animated = "";
      var cells = GB.$$("[data-cell]", stageEl);
      var labels = GB.$$("[data-label]", stageEl);
      var steps = GB.$$("[data-step]", sceneEl);
      var legends = GB.$$("[data-legend]", sceneEl);

      var mulberry32 = function (seed) {
        return function () {
          seed |= 0;
          seed = (seed + 0x6d2b79f5) | 0;
          var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      };
      var pile = [], days = [];
      var measure = function () {
        gsap.set(cells, { x: 0, y: 0, rotation: 0, scale: 1 });
        var box = stageEl.getBoundingClientRect();
        var W = box.width, H = box.height;
        var home = cells.map(function (c) {
          var r = c.getBoundingClientRect();
          return { x: r.left - box.left, y: r.top - box.top, w: r.width || 6 };
        });
        var rand = mulberry32(11);
        pile = home.map(function (h) {
          var t = Math.PI + rand() * Math.PI;
          var d = Math.sqrt(rand());
          return { x: W / 2 + Math.cos(t) * d * W * 0.47 - h.x, y: H * 0.98 + Math.sin(t) * d * H * 0.66 - h.y, r: (rand() - 0.5) * 150, s: 1.1 + rand() * 0.7 };
        });
        var rows = W < 520 ? 14 : 7;
        var cols = Math.ceil(home.length / rows);
        var pitch = Math.min((W * 0.98) / cols, 14);
        var x0 = (W - cols * pitch) / 2;
        var y0 = (H - rows * pitch) / 2;
        days = home.map(function (h, i) {
          return { x: x0 + Math.floor(i / rows) * pitch - h.x, y: y0 + (i % rows) * pitch - h.y, r: 0, s: (pitch * 0.8) / h.w };
        });
      };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      gsap.set(steps.slice(1).concat(legends.slice(1)), { autoAlpha: 0, y: 24 });
      var counter = { v: 1 };
      var total = s.books;
      var tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: function () {
            return "+=" + Math.round(window.innerHeight * 4);
          },
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(
        cells,
        {
          x: function (i) { return pile[i].x; },
          y: function (i) { return pile[i].y; },
          rotation: function (i) { return pile[i].r; },
          scale: function (i) { return pile[i].s; },
          opacity: 0.85,
        },
        { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.3, ease: "power2.inOut", stagger: { each: 0.0015, from: "random" } },
        0.35
      )
        .fromTo(labels, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.035 }, 1.45)
        .to(steps[0], { autoAlpha: 0, y: -24, duration: 0.3 }, 0.6)
        .to(steps[1], { autoAlpha: 1, y: 0, duration: 0.35 }, 0.95)
        .to(labels, { autoAlpha: 0, duration: 0.25 }, 3.2)
        .to(steps[1], { autoAlpha: 0, y: -24, duration: 0.3 }, 3.2)
        .to(legends[0], { autoAlpha: 0, y: -12, duration: 0.25 }, 3.2)
        .to(
          cells,
          {
            x: function (i) { return days[i].x; },
            y: function (i) { return days[i].y; },
            scale: function (i) { return days[i].s; },
            opacity: 0.24,
            duration: 1.1,
            ease: "power2.inOut",
            stagger: { each: 0.0012 },
          },
          3.2
        )
        .to(steps[2], { autoAlpha: 1, y: 0, duration: 0.35 }, 3.55)
        .to(legends[1], { autoAlpha: 1, y: 0, duration: 0.3 }, 3.7)
        .to(cells, { backgroundColor: "#dcab52", opacity: 1, duration: 0.04, stagger: { each: 0.0021 } }, 4.35)
        .to(
          counter,
          {
            v: total,
            duration: 0.0021 * total,
            onUpdate: function () {
              day.textContent = String(Math.round(counter.v));
            },
          },
          4.35
        )
        .to({}, { duration: 0.4 });
      return function () {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        delete sceneEl.dataset.animated;
      };
    });
  });

  // Chapter II — highlight, lift off the page, land in the brief
  GB.onBoot(function () {
    mm(GB.MOTION_OK, function () {
      var INK = "#16130f", PAPER = "#f2ecdf", HIGHLIGHT = "rgba(220, 171, 82, 0.62)";
      var sceneEl = GB.$("#distill");
      var pin = GB.$("[data-distill-pin]");
      var page = GB.$("[data-distill-page]");
      sceneEl.dataset.animated = "";
      var dim = GB.$$("[data-dim]", sceneEl);
      var marks = GB.$$("[data-key]", sceneEl);
      var items = GB.$$("[data-fly]", sceneEl);
      var text = GB.$("[data-text]", sceneEl);
      var briefBg = GB.$("[data-brief-bg]", sceneEl);
      var extras = GB.$$("[data-brief-extra]", sceneEl);
      var caption = GB.$("[data-caption]", sceneEl);

      var deltas = [];
      var measure = function () {
        var saved = items.map(function (el) {
          return el.style.transform;
        });
        items.forEach(function (el) {
          el.style.transform = "none";
        });
        deltas = items.map(function (el, i) {
          var from = marks[i].getClientRects()[0] || marks[i].getBoundingClientRect();
          var to = el.getBoundingClientRect();
          return { x: from.left - to.left, y: from.top - to.top };
        });
        items.forEach(function (el, i) {
          el.style.transform = saved[i];
        });
      };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      gsap.fromTo(
        page,
        { clipPath: "inset(9% 7% 0% 7% round 36px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: pin, start: "top bottom", end: "top top", scrub: true } }
      );

      var tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: function () {
            return "+=" + Math.round(window.innerHeight * 3);
          },
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      tl.set(items, { x: function (i) { return deltas[i].x; }, y: function (i) { return deltas[i].y; }, opacity: 0 }, 0)
        .set(briefBg, { autoAlpha: 0, scale: 0.92 }, 0)
        .to(dim, { opacity: 0.13, duration: 0.3, stagger: { each: 0.008 } }, 0.15)
        .to(marks, { backgroundSize: "100% 100%", duration: 0.32, stagger: 0.22 }, 0.8)
        .to(briefBg, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out" }, 1.95)
        .to(text, { opacity: 0.45, duration: 0.45 }, 1.95);
      items.forEach(function (item, i) {
        var at = 2.15 + i * 0.16;
        tl.to(marks[i], { opacity: 0, duration: 0.01 }, at)
          .to(item, { opacity: 1, duration: 0.01 }, at)
          .fromTo(item, { color: INK, backgroundColor: HIGHLIGHT }, { x: 0, y: 0, color: PAPER, backgroundColor: "rgba(220, 171, 82, 0)", duration: 0.85, ease: "power3.inOut" }, at + 0.01);
      });
      tl.fromTo(extras, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.1 }, 3.1)
        .to(text, { opacity: 0.12, duration: 0.4 }, 3.1)
        .fromTo(caption, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 3.35)
        .to({}, { duration: 0.45 });
      return function () {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        delete sceneEl.dataset.animated;
      };
    });
  });

  // Chapters III–V: read & listen, the quiz, the plan path
  GB.hydrate(document);

  // Chapter VI — the track shelf slides sideways on wide screens
  GB.onBoot(function () {
    mm("(min-width: 1000px) and (prefers-reduced-motion: no-preference)", function () {
      var root = GB.$("[data-tracks]");
      var railEl = GB.$("[data-tracks-rail]");
      var count = GB.$("[data-track-count]");
      var total = C.tracks.length;
      root.dataset.animated = "";
      var distance = function () {
        return Math.max(0, railEl.scrollWidth - window.innerWidth);
      };
      gsap.to(railEl, {
        x: function () {
          return -distance();
        },
        ease: "none",
        scrollTrigger: {
          trigger: GB.$("[data-tracks-pin]"),
          start: "top top",
          end: function () {
            return "+=" + distance();
          },
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            count.textContent = GB.pad(Math.min(total, Math.max(1, Math.round(self.progress * (total - 1)) + 1)));
          },
        },
      });
      return function () {
        delete root.dataset.animated;
      };
    });
  });

  // Chapter VII — cover rows slide in opposite directions; epilogue chevrons surge
  GB.onBoot(function () {
    mm(GB.MOTION_OK, function () {
      var rows = GB.$("[data-cover-rows]");
      GB.$$(".CoverRows_row", rows).forEach(function (row, i) {
        var dir = i % 2 ? 1 : -1;
        gsap.fromTo(
          row,
          { xPercent: dir < 0 ? 0 : -18 },
          { xPercent: dir < 0 ? -18 : 0, ease: "none", scrollTrigger: { trigger: rows, start: "top bottom", end: "bottom top", scrub: 0.5 } }
        );
      });
      gsap.fromTo(
        ".Epilogue_chev",
        { xPercent: -40, opacity: 0 },
        { xPercent: 12, opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: "[data-epilogue]", start: "top bottom", end: "bottom bottom", scrub: 0.6 } }
      );
    });
  });
})();

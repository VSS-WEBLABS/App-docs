/* The GoBrief pages: how it works, pricing, FAQ, about, download, contact
   (app/how-it-works, app/pricing, app/faq, app/about, app/download, app/contact). */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon, P = GB.phone;
  var mount = GB.$("[data-page]");
  var s = C.stats;
  var slim = function (n) {
    return C.featuredBooks(n);
  };
  var ways = function (cls, list) {
    return list.map(function (w) {
      return (
        '<a href="' + w.href + '" class="' + cls + '_way" data-reveal><span class="' + cls + '_wayN">' + w.n + '</span><span class="' + cls + '_wayLabel">' + w.label +
        '</span><span class="' + cls + '_wayText">' + w.text + "</span>" + I.arrow() + "</a>"
      );
    }).join("");
  };

  var pages = {};

  /* ---------- How it works ---------- */
  pages.how = function () {
    var FEATURES = [
      { title: "Choose the voice", text: "Pick a narration voice for the whole app, for a section, or for a single book." },
      { title: "Set the pace", text: "Listen at 0.5× to 2×, in the background, with a sleep timer for bedtime listening." },
      { title: "Take it offline", text: "Download briefs for flights, commutes and dead zones — unlimited with Premium." },
      { title: "Highlight what hits", text: "Save the lines that matter and bookmark where you are; come back anytime." },
      { title: "Build playlists", text: "Line briefs up into your own playlists and play them back to back." },
      { title: "Pick up anywhere", text: "Sign in and your progress, saved books and playlists follow you across devices." },
      { title: "Get a nudge", text: "Morning and evening reminders and streak warnings — only if you want them." },
      { title: "Light or dark", text: "Follow your system theme, or choose light or dark for late-night reading." },
    ];
    return (
      '<div class="HowPage_page">' +
      GB.pageHero({
        align: "center",
        kicker: "How it works",
        title: "Big books.|*Small doses.*",
        lede: "GoBrief turns the world&rsquo;s best nonfiction into 15-minute briefs — then helps you read them, hear them and actually remember them.",
      }) +
      '<section class="container HowPage_step" aria-labelledby="find-title"><p class="kicker" data-reveal>Step 1 — Find your next book</p>' +
      GB.words("Four ways in.|*No endless feed.*", { id: "find-title", cls: "h2" }) +
      '<div class="HowPage_ways">' +
      ways("HowPage", [
        { href: "library.html", n: C.sections.length, label: "Shelves", text: "Browse by what you want to grow — Money, Leadership, Spirituality and more." },
        { href: "tracks.html", n: C.tracks.length, label: "Tracks", text: "Reading lists that put the right books in the right order." },
        { href: "plans.html", n: C.plans.length, label: "Plans", text: "Multi-day challenges with quiz checkpoints and a finish line." },
        { href: "authors.html", n: C.authors.length, label: "Authors", text: "Everything GoBrief has from the writers you already trust." },
      ]) + "</div></section>" +
      GB.readListen({ books: slim(10), id: "read-listen", kicker: "Step 2 — Read & listen", title: "Read it. Hear it.|*Switch whenever you like.*" }) +
      '<section class="container HowPage_features" aria-labelledby="yours-title">' + GB.words("Make it|*yours.*", { id: "yours-title", cls: "h2" }) +
      '<ul class="HowPage_grid">' + FEATURES.map(function (f, i) {
        return '<li class="HowPage_feature" data-reveal><span class="HowPage_featureN">' + GB.pad(i + 1) + "</span><h3>" + f.title + "</h3><p>" + f.text + "</p></li>";
      }).join("") + "</ul></section>" +
      GB.remember({ totals: { quizzes: s.quizzes, questions: s.questions }, id: "quiz", kicker: "Step 3 — Remember" }) +
      '<section class="container HowPage_keep" aria-labelledby="keep-title"><div class="HowPage_keepCopy"><p class="kicker" data-reveal>Step 4 — Keep going</p>' +
      GB.words("Make it|*a habit.*", { id: "keep-title", cls: "h2" }) +
      '<p class="lede" data-reveal>Daily streaks, goals and achievements turn showing up into something you can see. Choose the shelves you want to grow in and your home screen follows them — then let a <a href="plans.html" class="HowPage_inline">guided plan</a> carry you from day one to done.</p>' +
      '<div class="HowPage_keepLinks" data-reveal><a href="plans.html" class="btn btn--ghost">See the plans ' + I.arrow() + '</a><a href="pricing.html" class="btn btn--ghost">Free vs Premium ' + I.arrow() + "</a></div></div>" +
      '<div class="HowPage_keepPhone" data-reveal>' + P.frame(P.status(false) + '<div class="HowPage_screen">' + P.habit() + "</div>" + P.tabbar(2, false)) + "</div></section>" +
      GB.appCta({ title: "Ready when", accent: "you are." }) + "</div>"
    );
  };

  /* ---------- Pricing ---------- */
  pages.pricing = function () {
    var rows = [
      { label: "Browse every title, track and plan", free: true, premium: true },
      { label: "Descriptions and “who should read this” guides", free: true, premium: true },
      { label: "Full summaries, text and audio", free: "Rotating selection", premium: "All " + s.books + "+" },
      { label: "Offline downloads", free: false, premium: "Unlimited" },
      { label: "Guided plans", free: "Browse", premium: "Every plan" },
      { label: "Quizzes", free: "On unlocked content", premium: "Every quiz" },
      { label: "Curated tracks", free: "Browse", premium: "Full tracks" },
      { label: "Streaks, highlights and achievements", free: true, premium: true },
      { label: "Sync across your devices", free: true, premium: true },
    ];
    var cell = function (v) {
      if (v === true) return '<span class="PricingPage_yes">' + I.check() + '<span class="sr-only">Included</span></span>';
      if (v === false) return '<span class="PricingPage_no">—<span class="sr-only">Not included</span></span>';
      return '<span class="PricingPage_text">' + esc(v) + "</span>";
    };
    var billing = C.buildFaq().find(function (g) { return g.id === "billing"; });
    return (
      '<div class="PricingPage_page">' +
      GB.pageHero({
        align: "center",
        kicker: "Pricing",
        title: "Start free.|*Stay curious.*",
        lede: "Browse the entire catalog on the free plan, with a rotating selection of free summaries. Go Premium when you&rsquo;re hooked.",
      }) +
      GB.pricing({ total: s.books, heading: false, cta: "download.html" }) +
      '<section class="container PricingPage_compare" aria-labelledby="compare-title"><h2 id="compare-title" class="PricingPage_label" data-reveal>Free and Premium, side by side</h2>' +
      '<div class="PricingPage_tableWrap" data-reveal><table class="PricingPage_table"><thead><tr><th scope="col"><span class="sr-only">Feature</span></th><th scope="col">Free</th><th scope="col" class="PricingPage_pro">Premium</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th scope="row">' + esc(r.label) + "</th><td>" + cell(r.free) + '</td><td class="PricingPage_pro">' + cell(r.premium) + "</td></tr>";
      }).join("") + "</tbody></table></div></section>" +
      '<section class="container PricingPage_notes" aria-label="Billing">' +
      [
        { title: "Billed by Google Play", text: "Subscriptions are processed through Google Play. Prices, billing cycles and renewal terms are shown before you pay." },
        { title: "Cancel anytime", text: "Plans renew automatically until you cancel — from your Google Play account settings or the customer center in the app." },
        { title: "Or pay once", text: "Rather not subscribe? The app also offers a one-time Lifetime purchase." },
      ].map(function (n) {
        return '<div class="PricingPage_note" data-reveal><h3>' + n.title + "</h3><p>" + n.text + "</p></div>";
      }).join("") + "</section>" +
      '<section class="container PricingPage_faq" aria-labelledby="billing-faq"><h2 id="billing-faq" class="PricingPage_label" data-reveal>Billing questions</h2>' +
      billing.items.map(function (qa) {
        return '<details class="PricingPage_qa" data-reveal><summary>' + esc(qa.q) + "</summary><p>" + GB.rich(qa.a) + "</p></details>";
      }).join("") + "</section>" +
      GB.appCta({ title: "Free to start.", accent: "Fifteen minutes to your first idea.", lede: "Download GoBrief on Google Play — no subscription needed to begin." }) + "</div>"
    );
  };

  /* ---------- FAQ ---------- */
  pages.faq = function () {
    var groups = C.buildFaq();
    var count = groups.reduce(function (n, g) { return n + g.items.length; }, 0);
    setTimeout(initFaq);
    return (
      '<div class="FaqPage_page">' +
      GB.pageHero({
        kicker: "FAQ",
        title: "Questions,|*answered.*",
        lede: count + ' things people ask about GoBrief. Can&rsquo;t find yours? <a href="contact.html" class="FaqPage_inline">Ask us</a>.',
      }) +
      '<div class="container"><div class="FaqBrowser_layout"><aside class="FaqBrowser_aside"><label class="FaqBrowser_filter">' + I.search(18) +
      '<span class="sr-only">Search questions</span><input type="search" data-filter placeholder="Search questions…" /></label><nav aria-label="Topics" class="FaqBrowser_nav">' +
      groups.map(function (g) {
        return '<a href="#' + g.id + '" data-topic="' + g.id + '">' + g.title + "<span>" + g.items.length + "</span></a>";
      }).join("") + '</nav></aside><div class="FaqBrowser_groups">' +
      groups.map(function (g) {
        return (
          '<section id="' + g.id + '" class="FaqBrowser_group" aria-labelledby="' + g.id + '-title"><h2 id="' + g.id + '-title" class="FaqBrowser_groupTitle">' + g.title + "</h2>" +
          g.items.map(function (it) {
            return (
              '<details id="' + it.id + '" class="FaqBrowser_item" data-text="' + esc(C.fold(it.q + " " + it.a)) + '"><summary>' + esc(it.q) +
              '<span class="FaqBrowser_x" aria-hidden="true"></span></summary><p>' + GB.rich(it.a) + "</p></details>"
            );
          }).join("") + "</section>"
        );
      }).join("") + '<p class="FaqBrowser_empty" data-empty hidden></p></div></div>' +
      '<aside class="FaqPage_more" data-reveal><p class="h3">Still wondering about something?</p><a class="btn btn--gold" href="mailto:' + GB.EMAIL + '">Email ' + GB.EMAIL + "</a></aside></div></div>"
    );
  };
  function initFaq() {
    var input = GB.$("[data-filter]");
    var empty = GB.$("[data-empty]");
    input.addEventListener("input", function () {
      var q = C.fold(input.value.trim());
      var any = false;
      GB.$$(".FaqBrowser_group").forEach(function (g) {
        var shown = 0;
        GB.$$(".FaqBrowser_item", g).forEach(function (it) {
          var hit = !q || it.dataset.text.indexOf(q) >= 0;
          it.hidden = !hit;
          it.open = !!q && hit;
          if (hit) shown++;
        });
        g.hidden = !shown;
        var topic = GB.$('[data-topic="' + g.id + '"]');
        if (shown) topic.removeAttribute("aria-disabled");
        else topic.setAttribute("aria-disabled", "true");
        any = any || shown > 0;
      });
      empty.hidden = any;
      empty.innerHTML = 'Nothing matches “' + esc(input.value) + '”. Try another word — or <a href="contact.html">ask us directly</a>.';
      if (window.ScrollTrigger && GB.lenis) ScrollTrigger.refresh();
    });
    if (location.hash) {
      var d = document.getElementById(location.hash.slice(1));
      if (d && d.tagName === "DETAILS") d.open = true;
    }
  }

  /* ---------- About ---------- */
  pages.about = function () {
    var STATEMENT =
      "GoBrief helps you explore *big* *ideas* in less time. Each title is distilled into a focused experience you can read or listen to — perfect for commutes, coffee breaks, or a quiet evening when you still want to feel like *you* *moved* *forward.*";
    var FOR = [
      { who: "Students", text: "Get the shape of a book before the seminar, then decide which ones deserve the full read." },
      { who: "Professionals", text: "Turn a commute or a lunch break into the strategy, money and leadership books everyone quotes." },
      { who: "Curious readers", text: "Follow whatever catches your interest — Stoicism tonight, the history of money tomorrow." },
    ];
    var BELIEFS = [
      { title: "Faithful to the author.", text: "A brief carries the book's own argument, stories and takeaways — not our spin on them." },
      { title: "Ruthless with fluff.", text: "Everything that doesn't earn its place is cut, so fifteen minutes is enough." },
      { title: "A map, not the territory.", text: "Briefs help you choose your next ten hours. Every book page links to the full book." },
      { title: "Your data, your call.", text: "Analytics can be switched off in the app, and you can ask us to delete your account at any time." },
    ];
    var STACK = [
      "React Native 0.81 + Expo SDK 54, written end-to-end in TypeScript",
      "Reanimated-powered motion and a custom audio engine on react-native-track-player",
      "Firebase Auth, Firestore, Crashlytics and Cloud Functions keep data in sync and the app stable",
      "Protected media delivery with App Check and a hardened pipeline",
      "100+ automated test suites guarding against regressions",
    ];
    var NUMBERS = [
      { v: s.books, label: "Book summaries" },
      { v: s.sections, label: "Shelves" },
      { v: C.authors.length, label: "Authors" },
      { v: s.tracks, label: "Curated tracks" },
      { v: s.plans, label: "Guided plans" },
      { v: s.questions, label: "Quiz questions" },
      { v: s.minutes, label: "Minutes of insight" },
    ];
    GB.onBoot(function () {
      if (!GB.motion()) return;
      gsap.matchMedia().add(GB.MOTION_OK, function () {
        var p = GB.$(".Scrub_text");
        gsap.fromTo(p.querySelectorAll(".Scrub_w"), { opacity: 0.14 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: p, start: "top 78%", end: "bottom 42%", scrub: 0.5 } });
        GB.$$("[data-count]").forEach(function (node) {
          var value = Number(node.dataset.count);
          var n = { v: 0 };
          node.textContent = "0";
          gsap.to(n, {
            v: value,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: node, start: "top 90%", end: "max", once: true },
            onUpdate: function () {
              node.textContent = Math.round(n.v).toLocaleString("en-US");
            },
          });
        });
      });
    });
    return (
      '<div class="AboutPage_page">' + GB.pageHero({ kicker: "About GoBrief", title: "Depth without|*overwhelm.*" }) +
      '<section class="container AboutPage_statement" aria-label="What GoBrief is"><p class="Scrub_text">' +
      STATEMENT.split(/\s+/).map(function (w) {
        var gold = /^\*.*\*[.,;:!?]?$/.test(w);
        return '<span class="Scrub_w' + (gold ? " Scrub_gold" : "") + '">' + esc(gold ? w.replace(/\*/g, "") : w) + " </span>";
      }).join("") + "</p></section>" +
      '<section class="container AboutPage_block" aria-labelledby="for-title"><p class="kicker" data-reveal>Who it&rsquo;s for</p>' +
      GB.words("Smarter summaries.|*Steadier habits.*", { id: "for-title", cls: "h2" }) + '<div class="AboutPage_for">' +
      FOR.map(function (f) {
        return '<div class="AboutPage_forCard" data-reveal><h3>' + f.who + "</h3><p>" + f.text + "</p></div>";
      }).join("") + "</div></section>" +
      '<section class="container AboutPage_block" aria-labelledby="believe-title"><p class="kicker" data-reveal>What we believe</p><h2 id="believe-title" class="sr-only">What we believe</h2><ol class="AboutPage_beliefs">' +
      BELIEFS.map(function (b, i) {
        return '<li data-reveal><span class="AboutPage_beliefN">' + GB.pad(i + 1) + "</span><div><h3>" + b.title + "</h3><p>" + esc(b.text) + "</p></div></li>";
      }).join("") + "</ol></section>" +
      '<section class="container AboutPage_block" aria-labelledby="numbers-title"><p class="kicker" data-reveal>By the numbers</p><h2 id="numbers-title" class="sr-only">By the numbers</h2><dl class="AboutPage_numbers">' +
      NUMBERS.map(function (n) {
        return "<div data-reveal><dt>" + n.label + '</dt><dd><span data-count="' + n.v + '">' + n.v.toLocaleString("en-US") + "</span></dd></div>";
      }).join("") + "</dl></section>" +
      '<section class="container AboutPage_block AboutPage_built" aria-labelledby="built-title"><div><p class="kicker" data-reveal>Built with care</p>' +
      GB.words("A calm app|*on a solid base.*", { id: "built-title", cls: "h2" }) +
      '<p class="lede" data-reveal>A polished consumer app deserves a solid foundation. GoBrief is engineered for performance, reliability and security from day one.</p></div><ul class="AboutPage_stack">' +
      STACK.map(function (x) {
        return "<li data-reveal>" + x + "</li>";
      }).join("") + "</ul></section>" +
      '<section class="container AboutPage_block AboutPage_next" aria-label="Keep exploring"><a href="how-it-works.html" class="AboutPage_nextLink" data-reveal><span>Next</span>How it works →</a>' +
      '<a href="library.html" class="AboutPage_nextLink" data-reveal><span>Or</span>Browse the library →</a></section>' + GB.appCta() + "</div>"
    );
  };

  /* ---------- Download ---------- */
  pages.download = function () {
    var f = slim(6);
    GB.onBoot(function () {
      if (!GB.motion()) return;
      gsap.matchMedia().add(GB.MOTION_OK, function () {
        var root = GB.$(".PhoneTilt_stage");
        var inner = root.firstElementChild;
        gsap.fromTo(inner, { rotateY: -24, rotateX: 10, y: 40, opacity: 0 }, { rotateY: -16, rotateX: 6, y: 0, opacity: 1, duration: 1.4, ease: "expo.out", delay: 0.2 });
        gsap.to(inner, { rotateY: 8, rotateX: -4, ease: "none", scrollTrigger: { trigger: root, start: "top 30%", end: "bottom top", scrub: 0.6 } });
      });
    });
    return (
      '<div class="DownloadPage_page">' +
      GB.pageHero({
        kicker: "Get the app",
        title: "Your library,|*in your pocket.*",
        lede: "GoBrief is free on Google Play. Start with all " + s.books + " titles to browse and a rotating set of free briefs — unlock everything with Premium when you&rsquo;re ready.",
        aside:
          '<div class="PhoneTilt_stage"><div class="PhoneTilt_inner">' +
          P.frame(P.status(false) + '<div class="DownloadPage_screen">' + P.home(f[0], f.slice(1, 5)) + "</div>" + P.tabbar(0, false)) +
          '</div><span class="PhoneTilt_glow" aria-hidden="true"></span></div>',
        children:
          GB.storeButtons() +
          '<div class="DownloadPage_qr"><div class="DownloadPage_qrCode" role="img" aria-label="QR code linking to GoBrief on Google Play"><img src="assets/brand/play-qr.svg" alt="" width="76" height="76" /></div>' +
          "<p>On a computer? <strong>Scan with your phone</strong> to open GoBrief on Google Play.</p></div>",
      }) +
      '<section class="container" aria-labelledby="inside-title"><h2 id="inside-title" class="DownloadPage_label" data-reveal>What&rsquo;s inside</h2><dl class="DownloadPage_inside">' +
      [
        { n: s.books, label: "book summaries", text: "Read or listen — about 15 minutes each." },
        { n: C.tracks.length, label: "curated tracks", text: "The right books in the right order." },
        { n: C.plans.length, label: "guided plans", text: "Multi-day challenges with quiz checkpoints." },
        { n: s.questions, label: "quiz questions", text: "With the reasoning behind every answer." },
      ].map(function (x) {
        return "<div data-reveal><dt><span>" + x.n + "</span> " + x.label + "</dt><dd>" + x.text + "</dd></div>";
      }).join("") + "</dl></section>" +
      '<section class="container DownloadPage_iphone" aria-labelledby="ios-title"><div data-reveal><h2 id="ios-title" class="h3">On iPhone?</h2>' +
      '<p class="lede">The App Store version is coming soon. Until then, the whole library is open on the web — every book, track and plan.</p></div>' +
      '<div class="DownloadPage_iphoneLinks" data-reveal><a href="library.html" class="btn btn--ghost">Browse the library ' + I.arrow() + '</a><a href="how-it-works.html" class="btn btn--ghost">How it works ' + I.arrow() + "</a></div></section></div>"
    );
  };

  /* ---------- Contact ---------- */
  pages.contact = function () {
    var mail = function (subject) {
      return "mailto:" + GB.EMAIL + "?subject=" + encodeURIComponent(subject);
    };
    var TOPICS = [
      { title: "Feedback & ideas", text: "Something you love, something that's broken, something you wish the app did.", href: mail("GoBrief feedback"), cta: "Send feedback" },
      { title: "Suggest a book", text: "A title you think belongs on the shelves? Tell us which one, and why.", href: mail("GoBrief book suggestion"), cta: "Suggest a book" },
      {
        title: "Delete your account",
        text: "Write from the email on your account; we complete deletion within 30 days of verifying it's you.",
        href: mail("GoBrief Account Deletion Request"),
        cta: "Request deletion",
        more: { href: "delete-account.html", label: "How deletion works" },
      },
      {
        title: "Your data",
        text: "Remove specific data without closing your account, or ask about anything in the privacy policy.",
        href: mail("GoBrief Data Deletion Request"),
        cta: "Ask about your data",
        more: { href: "privacy-policy.html", label: "Privacy policy" },
      },
    ];
    setTimeout(function () {
      var btn = GB.$("[data-copy]");
      var live = GB.$("[data-copy-live]");
      btn.addEventListener("click", function () {
        var done = function () {
          btn.innerHTML = I.check() + " Copied";
          live.textContent = "Email address copied";
          setTimeout(function () {
            btn.textContent = "Copy address";
            live.textContent = "";
          }, 2000);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(GB.EMAIL).then(done, function () {
            location.href = "mailto:" + GB.EMAIL;
          });
        } else location.href = "mailto:" + GB.EMAIL;
      });
    });
    return (
      '<div class="ContactPage_page">' +
      GB.pageHero({
        kicker: "Contact",
        title: "Get in|*touch.*",
        lede: "Questions, feedback, a book you&rsquo;d love to see on the shelves — write to us. One inbox for everything.",
        children:
          '<div class="CopyEmail_wrap"><a href="mailto:' + GB.EMAIL + '" class="CopyEmail_email">' + GB.EMAIL + '</a><button type="button" class="btn btn--ghost btn--sm" data-copy>Copy address</button>' +
          '<span class="sr-only" aria-live="polite" data-copy-live></span></div>',
      }) +
      '<section class="container" aria-labelledby="topics-title"><h2 id="topics-title" class="ContactPage_label" data-reveal>Writing about…</h2><div class="ContactPage_topics">' +
      TOPICS.map(function (t) {
        return (
          '<div class="ContactPage_topic" data-reveal><h3>' + esc(t.title) + "</h3><p>" + esc(t.text) + '</p><div class="ContactPage_actions"><a href="' + t.href +
          '" class="btn btn--ghost btn--sm">' + t.cta + " " + I.arrow() + "</a>" + (t.more ? '<a href="' + t.more.href + '" class="ContactPage_more">' + t.more.label + "</a>" : "") + "</div></div>"
        );
      }).join("") + "</div></section>" +
      '<section class="container ContactPage_also" aria-label="Other help"><a href="faq.html" class="ContactPage_alsoCard" data-reveal><span>Quick answers</span>Read the FAQ ' + I.arrow() + "</a>" +
      '<a href="pricing.html" class="ContactPage_alsoCard" data-reveal><span>Billing &amp; subscriptions</span>Managed in Google Play ' + I.arrow() + "</a>" +
      '<a href="' + GB.PLAY + '" target="_blank" rel="noopener" class="ContactPage_alsoCard" data-reveal><span>Reviews &amp; updates</span>GoBrief on Google Play ' + I.arrowUp() + "</a></section></div>"
    );
  };

  var which = mount.dataset.page;
  GB.mount(mount, pages[which]());
  GB.hydrate(mount);
})();

/* GoBrief catalog — the shape every page reads, built in the browser from the
   snapshot in data.js (window.GOBRIEF_DATA) and, where a page loads it,
   data-details.js (window.GOBRIEF_DETAILS). Same rules as the website's
   lib/catalog.ts and lib/credits.ts. */
(function () {
  "use strict";
  var RAW = window.GOBRIEF_DATA;
  if (!RAW) return;
  var DETAILS = (window.GOBRIEF_DETAILS && window.GOBRIEF_DETAILS.books) || {};

  /* ---------- Credits ---------- */
  var NOT_A_PERSON = /\b(team|foreword|translat|edition|edited|editor|introduction|illustrat|production|staff|others|et al)\b/i;
  var HONORIFIC = /^(dr|prof|professor|sir)\.?\s+/i;
  var POSTNOMINAL = /^(ph\.?\s?d\.?|psyd|md|m\.d\.|mba|lmft|lcsw)$/i;
  var STARTS_LIKE_A_NAME = /^([\p{Lu}\d]|(don|de|del|der|van|von|da|di|le|la|bell) \p{Lu})/u;

  function slugify(s) {
    return s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function parseAuthors(credit) {
    var main = (credit || "")
      .split(";")[0]
      .replace(/\([^)]*\)/g, " ")
      .replace(/,?\s*(with\s+)?(a\s+)?foreword by .*$/i, "")
      .replace(/,\s*(Jr|Sr)\.?/g, " $1.");
    var parts = main.split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s*&\s*|\s+with\s+/i);
    var out = [];
    parts.forEach(function (raw) {
      var name = raw
        .replace(HONORIFIC, "")
        .replace(/,?\s+(Ph\.?\s?D\.?|PsyD|MD)\s*$/i, "")
        .replace(/\s+/g, " ")
        .trim();
      if (!name || POSTNOMINAL.test(name) || NOT_A_PERSON.test(name) || !STARTS_LIKE_A_NAME.test(name)) return;
      var words = name.split(" ").length;
      if (words > 5 || (words === 1 && parts.length > 1)) return;
      if (out.indexOf(name) < 0) out.push(name);
    });
    return out;
  }

  function splitTitle(title) {
    var i = title.indexOf(": ");
    return i > 0 ? [title.slice(0, i), title.slice(i + 2)] : [title, ""];
  }

  var fold = function (s) {
    return String(s).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  };
  var surname = function (name) {
    return name.split(" ").pop().toLowerCase();
  };
  var byTitle = function (a, b) {
    return a.title.localeCompare(b.title);
  };

  /* ---------- Shelves ---------- */
  var SHELF_IMAGES = [
    "self-growth", "business-and-career", "fiction", "productivity", "home-and-environment", "society-and-tech", "health",
    "family", "sports-and-fitness", "personalities", "happiness", "spirituality", "leadership", "money-and-investment", "negotiation",
  ];

  var sections = RAW.sections.map(function (s) {
    var slug = slugify(s.title);
    return {
      id: s.id,
      slug: slug,
      title: s.title,
      subtitle: s.subtitle,
      gradient: s.gradient,
      bookCount: s.bookCount,
      image: SHELF_IMAGES.indexOf(slug) >= 0 ? "assets/shelves/" + slug + ".webp" : null,
    };
  });

  /* ---------- Books and authors ---------- */
  var authorMap = new Map();
  var bookAuthors = {};
  var books = RAW.books
    .map(function (b) {
      var st = splitTitle(b.t);
      var names = parseAuthors(b.a);
      var named = names.length > 0;
      var slugs = names.map(function (n) {
        var slug = slugify(n);
        if (!authorMap.has(slug)) authorMap.set(slug, { slug: slug, name: n, bookIds: [] });
        authorMap.get(slug).bookIds.push(b.id);
        return slug;
      });
      bookAuthors[b.id] = slugs;
      var d = DETAILS[b.id];
      return {
        id: b.id,
        title: b.t,
        shortTitle: st[0],
        subtitle: st[1] || (named ? "" : b.a),
        author: named ? b.a : "",
        minutes: b.m,
        premium: !!b.p,
        sectionId: b.s,
        cover: b.c || "",
        about: d ? d.j || "" : "",
      };
    })
    .sort(byTitle);

  var bookById = new Map(books.map(function (b) {
    return [b.id, b];
  }));
  var titleOf = function (id) {
    return (bookById.get(id) || { title: "" }).title;
  };
  var authors = Array.from(authorMap.values())
    .map(function (a) {
      a.bookIds.sort(function (x, y) {
        return titleOf(x).localeCompare(titleOf(y));
      });
      return a;
    })
    .sort(function (a, b) {
      return surname(a.name).localeCompare(surname(b.name)) || a.name.localeCompare(b.name);
    });
  var authorBySlug = new Map(authors.map(function (a) {
    return [a.slug, a];
  }));

  /* ---------- Tracks and plans ---------- */
  var tracks = RAW.tracks
    .map(function (t) {
      var ids = t.books.map(function (x) {
        return x.id;
      }).filter(function (id) {
        return bookById.has(id);
      });
      return {
        id: t.id,
        title: t.title,
        subtitle: t.subtitle,
        description: t.description,
        gradient: t.gradient,
        bookCount: ids.length,
        totalMinutes: ids.reduce(function (n, id) {
          return n + bookById.get(id).minutes;
        }, 0),
        bookIds: ids,
      };
    })
    .sort(byTitle);

  var plans = RAW.plans
    .map(function (p) {
      var st = splitTitle(p.title);
      return {
        id: p.id,
        name: st[0],
        tagline: st[1],
        title: p.title,
        badge: p.badge || "",
        category: p.category,
        totalDays: p.totalDays,
        totalSteps: p.sections.reduce(function (n, s) {
          return n + s.steps.length;
        }, 0),
        totalSections: p.sections.length,
        masteryPoints: p.masteryPoints || [],
        sections: p.sections,
      };
    })
    .sort(function (a, b) {
      return (a.badge === "Popular" ? 0 : 1) - (b.badge === "Popular" ? 0 : 1) || a.title.localeCompare(b.title);
    });

  var stats = {
    books: books.length,
    sections: sections.length,
    tracks: tracks.length,
    plans: plans.length,
    quizzes: RAW.stats.quizzes,
    questions: RAW.stats.questions,
    minutes: books.reduce(function (n, b) {
      return n + b.minutes;
    }, 0),
    authors: authors.length,
  };

  /* ---------- Lookups ---------- */
  var FEATURED_IDS = [
    "atomic-habits", "the-psychology-of-money", "deep-work", "sapiens-a-brief-history-of-humankind", "thinking-fast-and-slow",
    "the-almanack-of-naval-ravikant", "start-with-why", "zero-to-one", "meditations", "the-power-of-habit", "ikigai",
    "how-to-win-friends-and-influence-people", "steve-jobs", "the-daily-stoic", "rich-dad-poor-dad", "the-art-of-war",
    "48-laws-of-power-greene-robert", "shoe-dog-a-memoir-by-the-creator-of-nike", "essentialism-the-disciplined-pursuit-of-less",
    "ego-is-the-enemy-ryan-holiday", "cant-hurt-me-david-goggins", "homo-deus", "the-subtle-art-of-not-giving-a-f-ck",
    "why-we-sleep-unlocking-the-power-of-sleep-and-dreams", "the-7-habits-of-highly-effective-people", "tiny-habits",
    "the-4-hour-workweek", "think-again-the-power-of-knowing-what-you-dont-know", "elon-musk-walter-isaacson",
    "the-obstacle-is-the-way-the-timeless-art-of-turning-trials-into-triumph",
  ];

  function booksByIds(ids) {
    return ids.map(function (id) {
      return bookById.get(id);
    }).filter(Boolean);
  }

  var C = {
    raw: RAW,
    stats: stats,
    sections: sections,
    books: books,
    authors: authors,
    tracks: tracks,
    plans: plans,
    demoQuiz: (RAW.demoQuiz && RAW.demoQuiz.questions) || [],
    FEATURED_IDS: FEATURED_IDS,
    fold: fold,
    slugify: slugify,
    getBook: function (id) {
      return bookById.get(id);
    },
    getDetails: function (id) {
      var d = DETAILS[id];
      return d ? { description: d.d || "", journey: d.j || "", whoShouldRead: d.w || [], amazonLink: d.z || "" } : null;
    },
    getSection: function (id) {
      return sections.find(function (s) {
        return s.id === id;
      });
    },
    getSectionBySlug: function (slug) {
      return sections.find(function (s) {
        return s.slug === slug;
      });
    },
    getTrack: function (id) {
      return tracks.find(function (t) {
        return t.id === id;
      });
    },
    getPlan: function (id) {
      return plans.find(function (p) {
        return p.id === id;
      });
    },
    getAuthor: function (slug) {
      return authorBySlug.get(slug);
    },
    booksByIds: booksByIds,
    booksInSection: function (sectionId) {
      return books.filter(function (b) {
        return b.sectionId === sectionId;
      });
    },
    tracksWithBook: function (bookId) {
      return tracks.filter(function (t) {
        return t.bookIds.indexOf(bookId) >= 0;
      });
    },
    authorsOf: function (bookId) {
      return (bookAuthors[bookId] || []).map(function (s) {
        return authorBySlug.get(s);
      }).filter(Boolean);
    },
    featuredBooks: function (count) {
      return booksByIds(FEATURED_IDS).slice(0, count || FEATURED_IDS.length);
    },
    /** A deterministic spread of the catalog (different slices per seed). */
    sampleBooks: function (count, seed) {
      var out = [];
      var step = 29 + seed * 2;
      for (var i = 0; out.length < count && i < books.length * 2; i++) {
        var b = books[(seed * 61 + i * step + 7) % books.length];
        if (out.indexOf(b) < 0) out.push(b);
      }
      return out;
    },
    indexLetter: function (a) {
      var ch = a.name.split(" ").pop().normalize("NFD").charAt(0).toUpperCase();
      return /[A-Z]/.test(ch) ? ch : "#";
    },
  };

  /* ---------- Page links (flat .html files with query strings) ---------- */
  C.href = {
    book: function (id) {
      return "book.html?id=" + encodeURIComponent(id);
    },
    shelf: function (s) {
      return "shelf.html?s=" + encodeURIComponent(s.slug);
    },
    track: function (id) {
      return "track.html?id=" + encodeURIComponent(id);
    },
    plan: function (id) {
      return "plan.html?id=" + encodeURIComponent(id);
    },
    author: function (slug) {
      return "author.html?a=" + encodeURIComponent(slug);
    },
  };

  /* ---------- FAQ (content/faq.ts) ---------- */
  var EMAIL = "thealphadays@gmail.com";
  C.buildFaq = function () {
    var minutes = books.map(function (b) {
      return b.minutes;
    });
    var productivity = C.getPlan("prod_4_day");
    var stoic = C.getTrack("stoic-wisdom");
    return [
      {
        id: "basics",
        title: "The basics",
        items: [
          { id: "what-is-a-brief", q: "What exactly is a GoBrief summary?", a: "A careful distillation of a nonfiction book's core arguments, stories and takeaways — about 15 minutes to read or listen to. It's the fastest honest way to know whether a book deserves your next 10 hours." },
          { id: "how-long", q: "How long does a brief take?", a: "Most briefs take between " + Math.min.apply(null, minutes) + " and " + Math.max.apply(null, minutes) + " minutes — about " + Math.round(stats.minutes / stats.books) + " on average. Read, listen, or switch between the two without losing your place." },
          { id: "how-chosen", q: "How are books chosen and summarized?", a: "We stock the shelves with books people actually recommend — enduring bestsellers and modern classics across " + stats.sections + " categories — and hold every summary to the same bar: faithful to the author, ruthless with fluff." },
          { id: "replace-books", q: "Do summaries replace the real books?", a: "No — they're a map, not the territory. Every book page links to the full book, and our favorite outcome is you falling in love with one and buying it." },
          {
            id: "tracks-vs-plans",
            q: "What's the difference between a track and a plan?",
            a: "A [track](tracks.html) is a curated reading list — the right books in the right order on one topic" + (stoic ? ", like [" + stoic.title + "](" + C.href.track(stoic.id) + ")" : "") + ". A [plan](plans.html) is a multi-day challenge that pairs a few briefs a day with quiz checkpoints and a clear finish line" + (productivity ? ", like the [" + productivity.name + "](" + C.href.plan(productivity.id) + ")" : "") + ".",
          },
        ],
      },
      {
        id: "billing",
        title: "Plans & billing",
        items: [
          { id: "free-plan", q: "What do I get on the free plan?", a: "The entire catalog is browsable — every title, description, track, plan and “who should read this” guide. A rotating selection of summaries is fully unlocked (text and audio), and features like streaks, highlights and quizzes work on everything you can access." },
          { id: "premium-cost", q: "How much does Premium cost?", a: "₹60 a month, or ₹600 a year — two months free. The app also offers a one-time Lifetime purchase. Everything is bought through Google Play, which shows prices, billing cycles and renewal terms before you pay. See [pricing](pricing.html)." },
          { id: "cancel", q: "How do I cancel my subscription?", a: "Subscriptions renew automatically until you cancel. Cancel anytime from your Google Play account settings, or from the customer center inside the app." },
          { id: "iphone", q: "Is GoBrief available on iPhone?", a: "GoBrief is on Android today, through [Google Play](download.html). An App Store version is coming soon." },
        ],
      },
      {
        id: "listening",
        title: "Reading & listening",
        items: [
          { id: "offline", q: "Can I listen offline?", a: "Yes. Premium members can download any summary's audio and text for fully offline listening — flights, subways, mountains, wherever." },
          { id: "voice-speed", q: "Can I change the voice or playback speed?", a: "Yes. Playback runs from 0.5× to 2×, there's a sleep timer, and you can choose the narration voice — for the whole app, for a section, or for a single book." },
          { id: "sync", q: "Will my progress sync across devices?", a: "When you're signed in, your reading progress, saved books, playlists, plan progress and preferences sync across your devices." },
          { id: "reminders", q: "Does GoBrief send reminders?", a: "Only if you want them. You can turn on morning and evening reading reminders and streak warnings, and manage or switch off any notification in the app or in your device settings." },
        ],
      },
      {
        id: "account",
        title: "Account & privacy",
        items: [
          { id: "sign-in", q: "How do I sign in?", a: "With your email and a password, or with Google Sign-In." },
          { id: "data", q: "What data does GoBrief collect?", a: "Your account details, your reading progress and preferences (so they can sync), and app analytics and crash reports. We don't sell your personal information, and you can turn analytics off in the app's settings. The [privacy policy](privacy-policy.html) has the full list." },
          { id: "delete", q: "How do I delete my account or data?", a: "Email us from the address on your account and we'll delete it within 30 days of verifying it's you — the [account deletion page](delete-account.html) has the steps. You can also ask us to remove specific data without closing your account." },
          { id: "contact", q: "How do I contact you?", a: "Email [" + EMAIL + "](mailto:" + EMAIL + "), or see the [contact page](contact.html)." },
        ],
      },
    ];
  };
  C.homeFaq = function (groups) {
    var all = [];
    groups.forEach(function (g) {
      all = all.concat(g.items);
    });
    return ["what-is-a-brief", "free-plan", "offline", "how-chosen", "replace-books", "delete"].map(function (id) {
      return all.find(function (qa) {
        return qa.id === id;
      });
    });
  };

  window.GBC = C;
})();

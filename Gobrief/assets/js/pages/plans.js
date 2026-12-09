/* Plans: the list (plans.html) and one plan (plan.html?id=) —
   app/plans/page.tsx, app/plans/[id]/page.tsx, components/plans/PlanHow.tsx */
(function () {
  "use strict";
  var C = window.GBC, GB = window.GB, esc = GB.esc, I = GB.icon;
  var mount = GB.$("[data-page]");
  var plans = C.plans;
  var stepsOf = function (p) {
    return p.sections.reduce(function (a, s) { return a.concat(s.steps); }, []);
  };

  if (mount.dataset.page === "list") {
    var all = plans.reduce(function (a, p) { return a.concat(stepsOf(p)); }, []);
    var days = plans.map(function (p) { return p.totalDays; });
    var perPlan = Math.round(all.filter(function (s) { return s.type === "summary"; }).length / plans.length);
    var minD = Math.min.apply(null, days), maxD = Math.max.apply(null, days);
    var order = ["Popular", "Trending", "New"];
    plans.forEach(function (p) {
      var b = p.badge || "More plans";
      if (order.indexOf(b) < 0) order.push(b);
    });
    var groups = order.map(function (badge) {
      return { badge: badge, list: plans.filter(function (p) { return (p.badge || "More plans") === badge; }) };
    }).filter(function (g) { return g.list.length; });
    var HOW = [
      { n: "1", title: "Read a little, every day", text: "Each plan lines up around " + perPlan + " briefs across a few days — about a quarter of an hour at a time." },
      { n: "2", title: "Check what stuck", text: "Every section ends with a quiz checkpoint, and every answer comes with the reasoning behind it." },
      { n: "3", title: "Cross the finish line", text: "Track your progress day by day until the plan is complete — with streaks and achievements along the way." },
    ];
    GB.mount(
      mount,
      '<div class="PlansPage_page">' +
        GB.pageHero({
          crumbs: [{ href: "library.html", label: "Library" }],
          kicker: "Guided plans",
          title: "Small daily steps.|*Real change.*",
          lede: plans.length + " multi-day challenges, " + (minD === maxD ? minD + " days" : minD + " to " + maxD + " days") + " each. A few briefs a day, a quiz after every stretch, and a finish line you can see from day one.",
        }) +
        '<section class="container" aria-labelledby="how-title"><h2 id="how-title" class="PlansPage_label" data-reveal>How a plan works</h2>' +
        '<div class="PlanHow_how" data-planhow><span class="PlanHow_line" aria-hidden="true"><span class="PlanHow_fill"></span></span><ol class="PlanHow_steps">' +
        HOW.map(function (s) {
          return '<li class="PlanHow_step"><span class="PlanHow_dot">' + s.n + '</span><h3 class="PlanHow_title">' + s.title + '</h3><p class="PlanHow_text">' + s.text + "</p></li>";
        }).join("") + "</ol></div></section>" +
        groups.map(function (g) {
          var id = "g-" + C.slugify(g.badge);
          return (
            '<section class="container PlansPage_group" aria-labelledby="' + id + '"><h2 id="' + id + '" class="PlansPage_label" data-reveal>' + esc(g.badge) + " <span>" + g.list.length +
            '</span></h2><div class="PlansPage_grid">' + g.list.map(function (p) { return GB.planCard(p); }).join("") + "</div></section>"
          );
        }).join("") +
        GB.appCta({ title: "Start a plan", accent: "tonight.", lede: "Plans, quizzes and streaks live in the app — free to download." }) + "</div>"
    );
    GB.onBoot(function () {
      if (!GB.motion()) return;
      gsap.matchMedia().add(GB.MOTION_OK, function () {
        var el = GB.$("[data-planhow]");
        el.dataset.animated = "";
        var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.6 } });
        tl.fromTo(el, { "--p": 0 }, { "--p": 1, ease: "none", duration: 1 }, 0);
        GB.$$(".PlanHow_step", el).forEach(function (s, i) {
          tl.fromTo(s, { opacity: 0.25, y: 16 }, { opacity: 1, y: 0, duration: 0.3 }, i * 0.33);
        });
        return function () {
          delete el.dataset.animated;
        };
      });
    });
    return;
  }

  var plan = C.getPlan(GB.param("id") || "");
  if (!plan) {
    GB.mount(mount, GB.notFound("plan"));
    return;
  }
  GB.setTitle(plan.name + " — a " + plan.totalDays + "-day guided plan", (plan.tagline ? plan.tagline + ". " : "") + plan.totalSteps + " steps across " + plan.totalSections + " sections: " + plan.masteryPoints.slice(0, 2).join("; ") + ".");
  var steps = stepsOf(plan);
  var briefs = steps.filter(function (s) { return s.type === "summary"; });
  var minutes = briefs.reduce(function (n, s) { return n + s.duration; }, 0);
  var quizzes = steps.filter(function (s) { return s.type === "quiz"; }).length;
  var others = plans.filter(function (p) { return p.id !== plan.id; }).slice(0, 3);

  GB.mount(
    mount,
    '<article class="PlanPage_page"><header class="container">' + GB.crumbs([{ href: "library.html", label: "Library" }, { href: "plans.html", label: "Plans" }]) +
      '<div class="PlanPage_tags" data-reveal><span class="kicker kicker--plain">' + plan.totalDays + "-day guided plan</span>" +
      (plan.badge ? '<span class="chip chip--gold">' + esc(plan.badge) + "</span>" : "") + "</div>" +
      GB.words(plan.tagline ? plan.name + "|*" + plan.tagline + "*" : plan.name, { as: "h1", cls: "h1 PlanPage_title" }) +
      '<dl class="PlanPage_stats" data-reveal><div><dt>Days</dt><dd>' + plan.totalDays + "</dd></div><div><dt>Briefs</dt><dd>" + briefs.length +
      "</dd></div><div><dt>Quiz checkpoints</dt><dd>" + quizzes + "</dd></div><div><dt>Reading time</dt><dd>" + minutes + " min</dd></div></dl></header>" +
      (plan.masteryPoints.length
        ? '<section class="container PlanPage_mastery"><h2 class="PlanPage_label" data-reveal>What you&rsquo;ll master</h2><ol class="PlanPage_points">' +
          plan.masteryPoints.map(function (m, i) {
            return "<li data-reveal><span>" + GB.pad(i + 1) + "</span>" + esc(m) + "</li>";
          }).join("") + "</ol></section>"
        : "") +
      '<section class="container PlanPage_journey"><h2 class="PlanPage_label" data-reveal>The journey</h2>' + GB.journey(plan.sections) + "</section>" +
      '<section class="container PlanPage_cta" data-reveal><p class="h2">Start the ' + esc(plan.name) + ' <em class="gold">tonight.</em></p><a class="btn btn--gold btn--lg" href="' +
      GB.PLAY + '" target="_blank" rel="noopener">' + I.play(20) + " Start this plan in the app</a></section>" +
      '<section class="container PlanPage_others"><h2 class="h3" data-reveal>More plans</h2><div class="PlanPage_grid">' +
      others.map(function (p) { return GB.planCard(p); }).join("") + "</div></section></article>"
  );
  GB.hydrate(mount);
})();

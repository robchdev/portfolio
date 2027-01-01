// Home page interactions. Without JavaScript the page still works: app cards are plain links.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var t = function (en, it) { return document.documentElement.lang === "it" ? it : en; };
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  function press(buttons, on) { buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === on)); }); }

  /* Labels that live in attributes follow the language switch too */
  function labels() {
    name();
    $("dialog-close").setAttribute("aria-label", t("Close", "Chiudi"));
    $("dialog-shots").setAttribute("aria-label", t("Screenshots", "Schermate"));
    document.querySelector(".app-filters").setAttribute("aria-label", t("Filter apps", "Filtra le app"));
  }
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* Opening stage: one app at a time takes over the whole screen */
  var APPS = [
    {
      "id": "6769525005",
      "name": "Ninna",
      "world": "#120d1c",
      "line": [
        "Falling asleep, by the fire.",
        "Addormentarsi, davanti al camino."
      ],
      "desc": [
        "Fireplaces, white noise and guided breathing.",
        "Camini, rumore bianco e respirazione guidata."
      ],
      "site": "https://robchdev.github.io/ninna-site/"
    },
    {
      "id": "6764685861",
      "name": "Guanix",
      "world": "#0d2224",
      "line": [
        "Your AI, your way.",
        "La tua AI, a modo tuo."
      ],
      "desc": [
        "An assistant that also runs offline, on your iPhone.",
        "Un assistente che funziona anche offline, sul tuo iPhone."
      ],
      "site": "https://robchdev.github.io/guanix/"
    },
    {
      "id": "6822468442",
      "name": "AirDial",
      "world": "#0f3a78",
      "line": [
        "The right air, in one gesture.",
        "L'aria giusta, con un gesto."
      ],
      "desc": [
        "Air conditioner remote for iPhone, Mac and Watch.",
        "Telecomando per condizionatori su iPhone, Mac e Watch."
      ],
      "site": "https://robchdev.github.io/airdial-site/"
    },
    {
      "id": "6761083329",
      "name": "Halloween 3D Painter",
      "world": "#2a1020",
      "line": [
        "A pumpkin to paint from every side.",
        "Una zucca da dipingere da ogni lato."
      ],
      "desc": [
        "3D pumpkins, brushes and stickers.",
        "Zucche 3D, pennelli e sticker."
      ],
      "site": "https://robchdev.github.io/halloween-painter-site/"
    },
    {
      "id": "1508191437",
      "name": "Dittu",
      "world": "#4a0f0c",
      "line": [
        "Calabria, one saying a day.",
        "La Calabria, un detto al giorno."
      ],
      "desc": [
        "Proverbs, postcards and places to send to the people you love.",
        "Proverbi, cartoline e luoghi da mandare a chi vuoi bene."
      ],
      "site": "https://robchdev.github.io/dittu-site/"
    },
    {
      "id": "6774271420",
      "name": "Girovago",
      "world": "#4c2a08",
      "line": [
        "The world in a suitcase.",
        "Il mondo in valigia."
      ],
      "desc": [
        "Flags, capitals and souvenirs to collect.",
        "Bandiere, capitali e souvenir da collezionare."
      ],
      "site": "https://robchdev.github.io/girovago-pages/"
    },
    {
      "id": "1359998860",
      "name": "Appecedario",
      "world": "#24463a",
      "line": [
        "First letters are a game.",
        "Le prime lettere sono un gioco."
      ],
      "desc": [
        "Alphabet, writing and fairy tales for little ones.",
        "Alfabeto, scrittura e fiabe per i più piccoli."
      ],
      "site": "https://robchdev.github.io/appecedario-contenuti/"
    },
    {
      "id": "6823354511",
      "name": "PilotDesk",
      "world": "#082a4a",
      "line": [
        "Your Mac, in your pocket.",
        "Il tuo Mac, in tasca."
      ],
      "desc": [
        "Terminal, files and remote desktop from iPhone and iPad.",
        "Terminale, file e desktop remoto da iPhone e iPad."
      ],
      "site": "https://robchdev.github.io/pilotdesk-site/"
    },
    {
      "id": "6824465509",
      "name": "RoomQuote",
      "world": "#4f200c",
      "line": [
        "Scan the room, get the quote.",
        "Scansioni la stanza, ecco il preventivo."
      ],
      "desc": [
        "Floor plan, materials and costs with LiDAR.",
        "Pianta, materiali e costi con il LiDAR."
      ],
      "site": "https://robchdev.github.io/roomquote-site/"
    }
  ];
  var stage = $("stage"), posters = all(".poster", stage), dock = all(".dock-app", stage), play = $("stage-play");
  var now = 0, playing = !calm.matches, inView = true, held = false, timer = 0;
  function pair(el, words) { all("span", el).forEach(function (s) { s.textContent = words[s.lang === "it" ? 1 : 0]; }); }
  function source(img, id, n) {
    var base = "shots/apps/" + id + "-" + n;
    img.srcset = base + ".jpg 460w, " + base + "@2x.jpg 860w";
    img.src = base + ".jpg";
  }
  function glow(id) {
    var next = document.createElement("div"), old = all(".stage-glow", stage);
    next.className = "stage-glow"; next.setAttribute("aria-hidden", "true");
    next.style.backgroundImage = 'url("shots/apps/' + id + '-1.jpg")';
    stage.insertBefore(next, stage.querySelector(".stage-in"));
    var done = function () { old.forEach(function (o) { o.remove(); }); };
    if (calm.matches) return done();
    next.animate([{ opacity: 0 }, { opacity: getComputedStyle(next).opacity }], { duration: 900, easing: "ease" }).finished.then(done, done);
  }
  function mark() {
    dock.forEach(function (b, i) { if (i === now) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    // scroll only the dock, never the page
    var d = $("dock"), b = dock[now];
    d.scrollTo({ left: b.offsetLeft - d.clientWidth / 2 + b.offsetWidth / 2, behavior: calm.matches ? "auto" : "smooth" });
  }
  function enter(el, frames, delay) {
    if (!calm.matches) el.animate(frames, { duration: 850, delay: delay, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
  }
  var turn = 0;
  function go(i) {
    now = (i + APPS.length) % APPS.length;
    var app = APPS[now], mine = ++turn, first = new Image();
    mark(); schedule();
    // wait for the main picture, so a new app never arrives empty
    first.onload = first.onerror = function () {
      if (mine !== turn) return;
      stage.style.setProperty("--world", app.world);
      glow(app.id);
      var text = $("stage-text");
      text.querySelector(".stage-name img").src = dock[now].querySelector("img").getAttribute("src");
      text.querySelector(".stage-name span").textContent = app.name;
      pair(text.querySelector(".stage-line"), app.line);
      pair(text.querySelector(".stage-desc"), app.desc);
      text.querySelector(".stage-main").href = "https://apps.apple.com/app/id" + app.id;
      text.querySelector(".stage-more").href = app.site;
      ["center", "right", "left"].forEach(function (p, n) { posters[n].dataset.pos = p; source(posters[n].firstElementChild, app.id, n + 1); });
      name();
      all(".stage-text > *", stage).forEach(function (el, n) { enter(el, [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], n * 70); });
      posters.forEach(function (p, n) { enter(p.firstElementChild, [{ opacity: 0, transform: "translateY(120px) scale(.9)" }, { opacity: 1, transform: "none" }], n * 110); });
      var soon = APPS[(now + 1) % APPS.length].id;
      [1, 2, 3].forEach(function (n) { source(new Image(), soon, n); });
    };
    first.src = "shots/apps/" + app.id + "-1.jpg";
  }
  function name() {
    posters.forEach(function (p, n) { p.setAttribute("aria-label", APPS[now].name + ", " + t("screenshot ", "schermata ") + (n + 1)); });
    play.setAttribute("aria-label", playing ? t("Pause the slideshow", "Ferma la presentazione") : t("Play the slideshow", "Avvia la presentazione"));
    play.dataset.playing = playing;
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && inView && !held && !document.hidden) timer = setTimeout(function () { go(now + 1); }, 5500);
  }
  function toFront(p) {
    var c = posters.filter(function (q) { return q.dataset.pos === "center"; })[0];
    if (c !== p) { c.dataset.pos = p.dataset.pos; p.dataset.pos = "center"; }
  }
  var swipe = null, swiped = false;
  posters.forEach(function (p) { p.addEventListener("click", function () { if (!swiped) toFront(p); }); });
  dock.forEach(function (b, i) { b.addEventListener("click", function () { go(i); }); });
  play.addEventListener("click", function () { playing = !playing; name(); schedule(); });
  function hold(v) { held = v; schedule(); }
  stage.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hold(true); });
  stage.addEventListener("pointerleave", function () { hold(false); });
  stage.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) hold(true); });
  stage.addEventListener("focusout", function () { hold(false); });
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(function (e) { inView = e[0].isIntersecting; schedule(); }, { threshold: .3 }).observe(stage);
  var box = $("posters");
  box.addEventListener("pointerdown", function (e) { swipe = e.clientX; swiped = false; });
  box.addEventListener("pointerup", function (e) {
    if (swipe === null) return;
    var dx = e.clientX - swipe; swipe = null;
    if (Math.abs(dx) > 45) { swiped = true; go(now + (dx < 0 ? 1 : -1)); }
  });
  box.addEventListener("pointercancel", function () { swipe = null; });
  box.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || calm.matches) return;
    var r = box.getBoundingClientRect();
    box.style.setProperty("--lean-x", ((e.clientX - r.left) / r.width - .5) * 16 + "deg");
    box.style.setProperty("--lean-y", (.5 - (e.clientY - r.top) / r.height) * 9 + "deg");
  });
  box.addEventListener("pointerleave", function () { box.style.setProperty("--lean-x", "0deg"); box.style.setProperty("--lean-y", "0deg"); });
  $("dock").hidden = false;
  document.querySelector(".stage-glow").style.backgroundImage = 'url("shots/apps/' + APPS[0].id + '-1.jpg")';
  mark();

  /* App filters */
  var cards = all(".app"), filters = all("[data-filter]");
  document.querySelector(".app-filters").hidden = false;
  filters.forEach(function (b) {
    b.addEventListener("click", function () {
      press(filters, b);
      cards.forEach(function (c) { c.hidden = b.dataset.filter !== "all" && c.dataset.cat !== b.dataset.filter; });
      var n = visible().length;
      $("app-count").textContent = n + " " + t(n === 1 ? "app" : "apps", "app");
    });
  });
  function visible() { return cards.filter(function (c) { return !c.hidden; }); }

  /* App sheet with screenshots */
  var SITES = {
    "6822468442": "airdial-site/",
    "6823354511": "pilotdesk-site/",
    "6824465509": "roomquote-site/",
    "6825464200": "portfolio/apps/tidytv/",
    "6764685861": "guanix/",
    "6774271420": "girovago-pages/",
    "6845298006": "artree-site/",
    "1508191437": "dittu-site/",
    "1359998860": "appecedario-contenuti/",
    "6771560719": "foodexpire-site/",
    "6769525005": "ninna-site/",
    "6761083329": "halloween-painter-site/",
    "1534951302": "halloween-stickers-site/"
  };
  var dialog = $("app-dialog"), current = null;
  function show(card) {
    current = card;
    var id = card.dataset.id, name = card.querySelector("strong").textContent, box = $("dialog-shots");
    $("dialog-icon").src = card.querySelector("img").getAttribute("src");
    $("dialog-title").textContent = name;
    $("dialog-desc").replaceChildren.apply($("dialog-desc"), all("span", card).map(function (s) { return s.cloneNode(true); }));
    $("dialog-store").href = card.href;
    $("dialog-site").href = "https://robchdev.github.io/" + SITES[id];
    box.replaceChildren.apply(box, [1, 2, 3].map(function (n) {
      var img = new Image();
      img.onerror = function () { img.remove(); };
      img.alt = name + ", " + t("screenshot ", "schermata ") + n;
      img.src = "shots/apps/" + id + "-" + n + ".jpg";
      return img;
    }));
    box.scrollLeft = 0;
  }
  function step(by) { var v = visible(); show(v[(v.indexOf(current) + by + v.length) % v.length]); }
  if (dialog.showModal) {
    cards.forEach(function (c) {
      c.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // open in a new tab as usual
        e.preventDefault(); show(c); dialog.showModal();
        $("dialog-prev").parentNode.hidden = visible().length < 2;
      });
    });
  }
  $("dialog-close").addEventListener("click", function () { dialog.close(); });
  $("dialog-prev").addEventListener("click", function () { step(-1); });
  $("dialog-next").addEventListener("click", function () { step(1); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", function () { if (current) current.focus(); });

  /* Quote request: a ready-made email */
  var form = $("quote");
  form.hidden = false;
  function chosen() { return form.querySelector("[name=service]:checked"); }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var service = chosen().parentNode.querySelector('[lang="' + document.documentElement.lang + '"]').textContent;
    var where = all("[name=platform]:checked", form).map(function (i) { return i.value; }).join(", ");
    var lines = [t("Hi, I need: ", "Ciao, mi serve: ") + service];
    if (where) lines.push(t("Platforms: ", "Piattaforme: ") + where);
    if ($("quote-note").value.trim()) lines.push("", $("quote-note").value.trim());
    location.href = "mailto:roberto.chiarelladev@gmail.com?subject=" + encodeURIComponent(service) + "&body=" + encodeURIComponent(lines.join("\r\n"));
  });
  labels();
})();

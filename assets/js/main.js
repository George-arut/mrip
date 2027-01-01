/* ============================================================
   Логика сайта v3: навигация, каталог, просмотрщик, лекции.
   ============================================================ */

(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function plural(n, forms) {
    var a = Math.abs(n) % 100;
    var b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }

  function icon(name, style) {
    return '<svg class="icon i-' + name + '"' + (style ? ' style="' + style + '"' : '') +
      ' aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }

  function injectSprite() {
    if (document.getElementById("i-menu")) return;
    var sprite = document.createElement("div");
    sprite.innerHTML =
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
        '<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>' +
        '<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>' +
        '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
        '<symbol id="i-up" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
        '<symbol id="i-external" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
        '<symbol id="i-print" viewBox="0 0 24 24"><path d="M7 8V4h10v4M7 16H5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-2M7 13h10v7H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
      '</defs></svg>';
    document.body.insertBefore(sprite, document.body.firstChild);
  }

  function currentPage() {
    var p = location.pathname.split("/").pop() || "course.html";
    return p;
  }

  function accentFor(i) {
    return ["blue", "amber", "red", "navy"][i % 4];
  }

  /* ============================================================
     Появление блоков при прокрутке
     ============================================================ */
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initReveal(root) {
    if (RM || !("IntersectionObserver" in window)) return;
    var els = (root || document).querySelectorAll(".rv:not(.in)");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ============================================================
     Навигация
     ============================================================ */
  function renderNav() {
    var host = document.querySelector("[data-nav]");
    if (!host) return;
    var cur = currentPage();
    var links = [
      { href: "course.html", label: "Курс" },
      { href: "examples.html", label: "Примеры" },
      { href: "about.html", label: "О преподавателе" },
      { href: "homework.html", label: "Сдача ДЗ" },
    ];
    function isActive(l) {
      return l.href === cur || (cur === "example.html" && l.href === "examples.html");
    }
    var linksHtml = links.map(function (l) {
      return '<li><a href="' + l.href + '"' + (isActive(l) ? ' class="active"' : "") + ">" + esc(l.label) + "</a></li>";
    }).join("");
    var mobileHtml = links.map(function (l) {
      return '<a href="' + l.href + '"' + (isActive(l) ? ' class="active"' : "") + ">" + esc(l.label) + "</a>";
    }).join("");

    host.innerHTML =
      '<header class="site-nav" id="topnav">' +
        '<div class="nav-in">' +
          '<a class="brand" href="course.html">' +
            '<svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true">' +
              '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
              '<path d="M12 1v6M12 17v6M1 12h6M17 12h6" stroke="currentColor" stroke-width="1.5"/>' +
              '<circle cx="12" cy="12" r="1.8" fill="#B23A32"/>' +
            '</svg>' +
            '<span class="brand-txt"><b>Методы расчёта и проектирования</b><span>СМ-10 · Колёсные машины</span></span>' +
          '</a>' +
          '<ul class="nav-links" aria-label="Разделы сайта">' + linksHtml + '</ul>' +
          '<div class="nav-act">' +
            '<button class="burger" id="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="m-menu">' +
              icon("menu", "width:20px;height:20px") +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="m-menu" id="m-menu">' + mobileHtml + '</div>' +
        '<div class="rule3"></div>' +
      '</header>';

    var nav = document.getElementById("topnav");
    var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var burger = document.getElementById("burger");
    var menu = document.getElementById("m-menu");
    function setMenu(open) {
      menu.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.innerHTML = icon(open ? "x" : "menu", "width:20px;height:20px");
    }
    burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* ============================================================
     Подвал
     ============================================================ */
  function renderFooter() {
    var host = document.querySelector("[data-footer]");
    if (!host) return;
    var y = new Date().getFullYear();
    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="rule3"></div>' +
        '<div class="ft-grid">' +
          '<div>' +
            '<h5>Кафедра СМ-10</h5>' +
            '<p>«Колёсные машины» · МГТУ им. Н.Э. Баумана<br>105005, Москва, 2-я Бауманская ул., 5, стр. 1<br>' +
            '<a href="https://bmstu.ru" target="_blank" rel="noopener">bmstu.ru</a></p>' +
          '</div>' +
          '<div>' +
            '<h5>Преподаватель</h5>' +
            '<p>Арутюнян Г.А. — лектор курса.<br>Кафедра СМ-10 «Колёсные машины».<br>Материалы предназначены для студентов кафедры.</p>' +
          '</div>' +
          '<div>' +
            '<h5>Разделы</h5>' +
            '<div class="ft-links">' +
              '<a href="course.html"><i style="background:var(--blue)"></i>Курс · программа</a>' +
              '<a href="examples.html"><i style="background:var(--amber)"></i>Интерактивные примеры</a>' +
              '<a href="about.html"><i style="background:var(--red)"></i>О преподавателе</a>' +
              '<a href="homework.html"><i style="background:var(--line-2)"></i>Сдача домашних заданий</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ft-bottom"><div class="wrap">' +
          '<span>© ' + y + ' · Кафедра СМ-10 · МГТУ им. Н.Э. Баумана</span>' +
          '<span>Учебный курс · Методы расчёта и проектирования</span>' +
        '</div></div>' +
      '</footer>';
  }

  function applyHwUrl() {
    document.querySelectorAll("[data-hw]").forEach(function (el) {
      el.setAttribute("href", HW_URL);
    });
  }

  /* ============================================================
     Поиск примера
     ============================================================ */
  function findExample(id) {
    for (var i = 0; i < EXAMPLES.length; i++) {
      if (EXAMPLES[i].id === id) return EXAMPLES[i];
    }
    return null;
  }

  /* ============================================================
     Карточка примера со скриншотом
     ============================================================ */
  function exampleCardHTML(ex, num, delay) {
    var thumbSrc = "assets/img/thumbnails/" + ex.id + ".png";
    var badge = ex.offline
      ? '<span class="badge badge-offline">офлайн</span>'
      : '<span class="badge badge-net">нужен интернет</span>';
    return (
      '<a class="ex-card rv" style="--d:' + delay + 'ms" href="example.html?id=' + encodeURIComponent(ex.id) + '">' +
        '<div class="ex-thumb">' +
          '<img src="' + thumbSrc + '" alt="' + esc(ex.title) + '" loading="lazy">' +
        '</div>' +
        '<div class="ex-body">' +
          '<div class="ex-tag">Модель · ' + pad2(num) + '</div>' +
          '<h3>' + esc(ex.title) + '</h3>' +
          '<p>' + esc(ex.short) + '</p>' +
          '<div class="ex-foot">' + badge + '<span class="open">открыть' + icon("arrow") + '</span></div>' +
        '</div>' +
      '</a>'
    );
  }

  /* ============================================================
     Каталог примеров
     ============================================================ */
  function renderExamplesCatalog() {
    var host = document.querySelector("[data-examples-catalog]");
    if (!host) return;

    var html = "";
    var catIndex = 0;
    CATEGORIES.forEach(function (cat) {
      var items = EXAMPLES.filter(function (e) { return e.category === cat; });
      if (!items.length) return;
      var acc = accentFor(catIndex);
      html +=
        '<section class="cat-block" data-accent="' + acc + '">' +
          '<div class="cat-head rv">' +
            '<span class="cat-num">' + pad2(catIndex + 1) + '</span>' +
            '<h2 class="cat-title">' + esc(cat) + '</h2>' +
            '<span class="cat-count">' + items.length + ' ' + plural(items.length, ["модель", "модели", "моделей"]) + '</span>' +
          '</div>' +
          '<div class="grid grid-3">';
      items.forEach(function (ex, i) {
        html += exampleCardHTML(ex, i + 1, i * 70);
      });
      html += '</div></section>';
      catIndex++;
    });
    host.innerHTML = html;
    initReveal(host);
  }

  /* ============================================================
     Просмотрщик примера (страница вокруг iframe)
     ============================================================ */
  function renderViewer() {
    var host = document.querySelector("[data-viewer]");
    if (!host) return;

    var params = new URLSearchParams(location.search);
    var id = params.get("id") || "";
    var ex = findExample(id);

    if (!ex) {
      host.innerHTML =
        '<div class="wrap" style="padding:60px 0"><div class="lectures-empty-v2">' +
        'Пример не найден. <a href="examples.html">← к каталогу</a></div></div>';
      document.title = "Пример не найден · Методы расчёта";
      return;
    }

    document.title = ex.title + " · Методы расчёта";

    var badge = ex.offline
      ? '<span class="badge badge-offline">работает офлайн</span>'
      : '<span class="badge badge-net">для 3D нужен интернет</span>';

    host.innerHTML =
      '<div class="viewer-head">' +
        '<div class="wrap">' +
          '<nav class="crumb" aria-label="Навигация">' +
            '<a href="course.html">Курс</a><span class="sep">/</span>' +
            '<a href="examples.html">Примеры</a><span class="sep">/</span>' +
            '<span>' + esc(ex.category) + '</span>' +
          '</nav>' +
          '<h1>' + esc(ex.title) + '</h1>' +
          '<p class="desc">' + esc(ex.desc) + '</p>' +
          '<div class="viewer-meta">' +
            badge +
            '<a class="btn btn-primary" href="' + esc(ex.file) + '" target="_blank" rel="noopener">Открыть в полном размере' + icon("external") + '</a>' +
            '<a class="btn" href="examples.html">← Все примеры</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="viewer-frame-wrap">' +
        '<div class="viewer-frame">' +
          '<iframe src="' + esc(ex.file) + '" title="' + esc(ex.title) + '" loading="lazy" allowfullscreen></iframe>' +
        '</div>' +
      '</div>';
  }

  /* ============================================================
     Курс — программа, разделы, примеры, материалы
     ============================================================ */
  function extOf(file) {
    var m = /\.([a-z0-9]+)$/i.exec(file || "");
    return m ? m[1].toLowerCase() : "";
  }

  function chipFor(file) {
    var e = extOf(file);
    if (e === "pdf") return { cls: "chip-pdf", label: "PDF", mcd: false };
    if (e === "xmcd" || e === "mcd" || e === "mcdx") return { cls: "chip-mcd", label: "Mathcad", mcd: true };
    return { cls: "chip-file", label: (e || "файл").toUpperCase(), mcd: false };
  }

  function renderCourse(lecturesByModule) {
    var host = document.querySelector("[data-course]");
    if (!host) return;

    var totalExamples = 0;
    var totalMats = 0;
    COURSE_MODULES.forEach(function (m) {
      totalExamples += (m.examples || []).length;
      totalMats += ((lecturesByModule && lecturesByModule[m.n]) || []).length;
    });

    var cardsHtml = COURSE_MODULES.map(function (m, idx) {
      var acc = accentFor(idx);
      var exCount = (m.examples || []).length;
      var matCount = ((lecturesByModule && lecturesByModule[m.n]) || []).length;
      return (
        '<a class="scard rv" data-accent="' + acc + '" href="#m-' + esc(m.n) + '" style="--d:' + (idx * 80) + 'ms">' +
          '<span class="sc-top"><span class="sc-num">' + esc(m.n) + '</span>' + icon("arrow", "width:20px;height:20px") + '</span>' +
          '<h3>' + esc(m.title) + '</h3>' +
          '<span class="sc-meta">' +
            exCount + ' ' + plural(exCount, ["пример", "примера", "примеров"]).toUpperCase() +
            ' · ' + matCount + ' ' + plural(matCount, ["материал", "материала", "материалов"]).toUpperCase() +
          '</span>' +
        '</a>'
      );
    }).join("");

    var html =
      '<div class="wrap"><div class="prog" id="program">' +
        '<div class="prog-head rv"><h2>Программа курса</h2>' +
          '<span class="mono">' +
            COURSE_MODULES.length + ' ' + plural(COURSE_MODULES.length, ["РАЗДЕЛ", "РАЗДЕЛА", "РАЗДЕЛОВ"]) +
            ' · ' + totalExamples + ' ' + plural(totalExamples, ["ПРИМЕР", "ПРИМЕРА", "ПРИМЕРОВ"]) +
            ' · ' + totalMats + ' ' + plural(totalMats, ["МАТЕРИАЛ", "МАТЕРИАЛА", "МАТЕРИАЛОВ"]) +
          '</span></div>' +
        '<p class="prog-intro rv">Три раздела дисциплины. В каждом — интерактивные расчётные модели, открывающиеся на отдельных страницах, и перечень лекций и семинарских материалов (PDF, Mathcad).</p>' +
        '<div class="scards">' + cardsHtml + '</div>' +
      '</div></div>';

    COURSE_MODULES.forEach(function (m, idx) {
      var acc = accentFor(idx);
      var exs = (m.examples || []).map(function (id) { return findExample(id); }).filter(Boolean);
      var lecs = (lecturesByModule && lecturesByModule[m.n]) || [];

      html +=
        '<div class="wrap"><div class="divider" aria-hidden="true"><i></i><i></i><i></i></div></div>' +
        '<section class="wrap" id="m-' + esc(m.n) + '" data-accent="' + acc + '">' +
          '<div class="sec-head rv">' +
            '<div class="sec-num"><span>Раздел</span><b>' + esc(m.n) + '</b></div>' +
            '<div>' +
              '<p class="sec-kicker">Модуль ' + esc(m.n) + '</p>' +
              '<h2 class="sec-title">' + esc(m.title) + '</h2>' +
              '<p class="sec-desc">' + esc(m.summary) + '</p>' +
              '<div class="sec-meta">' +
                '<span class="meta-chip acc">' + exs.length + ' ' + plural(exs.length, ["пример", "примера", "примеров"]) + '</span>' +
                '<span class="meta-chip">' + lecs.length + ' ' + plural(lecs.length, ["материал", "материала", "материалов"]) + '</span>' +
              '</div>' +
            '</div>' +
          '</div>';

      html +=
          '<div class="subhead rv"><h3>Лекции и семинары</h3>' +
            '<span class="count-badge">' + pad2(lecs.length) + '</span>' +
            '<span class="sub-note">PDF — конспекты · Mathcad — расчётные шаблоны</span>' +
          '</div>';

      if (lecs.length) {
        html +=
          '<ol class="lec-list rv">' +
            lecs.map(function (l, i) {
              var href = "lectures/" + l.file.split("/").map(encodeURIComponent).join("/");
              var c = chipFor(l.file);
              return (
                '<li><a class="lec' + (c.mcd ? ' mcd' : '') + '" href="' + href + '" target="_blank" rel="noopener">' +
                  '<span class="lec-num">' + pad2(i + 1) + '</span>' +
                  '<span class="lec-title">' + esc(l.title) + '</span>' +
                  '<span class="chip ' + c.cls + '">' + c.label + '</span>' +
                '</a></li>'
              );
            }).join("") +
          '</ol>';
      } else {
        html += '<div class="lectures-empty-v2">Материалы появятся позже</div>';
      }

      if (exs.length) {
        html +=
          '<div class="subhead rv"><h3>Интерактивные примеры</h3>' +
            '<span class="count-badge">' + pad2(exs.length) + '</span>' +
            '<span class="sub-note">открываются на отдельной странице</span>' +
          '</div>' +
          '<div class="model-list">' +
            exs.map(function (ex, i) {
              return (
                '<a class="model-link rv" style="--d:' + (i * 50) + 'ms" href="example.html?id=' + encodeURIComponent(ex.id) + '">' +
                  '<span class="ml-box">М·' + (i + 1) + '</span>' +
                  '<span class="ml-text"><b>' + esc(ex.title) + '</b>' +
                    '<small>' + esc(ex.category) + ' · ' + (ex.offline ? 'работает офлайн' : 'для 3D нужен интернет') + '</small>' +
                  '</span>' +
                  '<span class="ml-tag">отдельная страница</span>' +
                  '<span class="ml-cta">Открыть модель' + icon("arrow") + '</span>' +
                '</a>'
              );
            }).join("") +
          '</div>';
      }

      html += '</section>';
    });

    host.innerHTML = html;
    initReveal(host);
  }

  function embeddedLectures() {
    return (typeof window.LECTURES_MANIFEST === "object" && window.LECTURES_MANIFEST)
      ? window.LECTURES_MANIFEST
      : null;
  }

  async function loadLectures() {
    try {
      var res = await fetch("lectures/manifest.json", { cache: "no-cache" });
      if (res.ok) {
        var data = await res.json();
        if (data && typeof data === "object") return data;
      }
    } catch (e) {
      /* fetch недоступен (например, сайт открыт с диска, file://) — берём встроенную копию */
    }
    return embeddedLectures();
  }

  /* ============================================================
     Init
     ============================================================ */
  async function init() {
    injectSprite();
    renderNav();
    renderFooter();
    applyHwUrl();
    renderExamplesCatalog();
    renderViewer();
    initReveal(document);

    if (document.querySelector("[data-course]")) {
      var manifest = await loadLectures();
      renderCourse(manifest);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

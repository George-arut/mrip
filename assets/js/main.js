/* ============================================================
   Логика сайта v2: навигация, каталог, просмотрщик, лекции.
   ============================================================ */

(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function currentPage() {
    var p = location.pathname.split("/").pop() || "course.html";
    return p;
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
    var linksHtml = links.map(function (l) {
      var cls = l.href === cur ? ' class="active"' : "";
      return '<li><a href="' + l.href + '"' + cls + ">" + esc(l.label) + "</a></li>";
    }).join("");

    host.innerHTML =
      '<nav class="site-nav">' +
        '<div class="nav-inner">' +
          '<a class="nav-brand" href="course.html">' +
            '<span class="logo">МР</span>' +
            '<span>Методы расчёта</span>' +
          '</a>' +
          '<ul class="nav-links">' + linksHtml + '</ul>' +
        '</div>' +
      '</nav>';
  }

  /* ============================================================
     Footer
     ============================================================ */
  function renderFooter() {
    var host = document.querySelector("[data-footer]");
    if (!host) return;
    var y = new Date().getFullYear();
    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="footer-inner">' +
          '<div class="f-left"><strong>Арутюнян Г.А.</strong> · Кафедра СМ-10 · МГТУ им. Н.Э. Баумана</div>' +
          '<div class="f-right">Учебный курс · ' + y + '</div>' +
        '</div>' +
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
     Карточка примера со скриншотом (v2)
     ============================================================ */
  function exampleCardHTML(ex) {
    var thumbSrc = "assets/img/thumbnails/" + ex.id + ".png";
    var badge = ex.offline
      ? '<span class="badge badge-offline">офлайн</span>'
      : '<span class="badge badge-net">нужен интернет</span>';
    return (
      '<a class="ex-card" href="example.html?id=' + encodeURIComponent(ex.id) + '">' +
        '<div class="ex-thumb">' +
          '<img src="' + thumbSrc + '" alt="' + esc(ex.title) + '" loading="lazy">' +
        '</div>' +
        '<div class="ex-body">' +
          '<div class="ex-tag">' + esc(ex.category) + '</div>' +
          '<h3>' + esc(ex.title) + '</h3>' +
          '<p>' + esc(ex.short) + '</p>' +
          '<div class="ex-foot">' + badge + '<span class="open">открыть →</span></div>' +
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
    CATEGORIES.forEach(function (cat) {
      var items = EXAMPLES.filter(function (e) { return e.category === cat; });
      if (!items.length) return;
      html +=
        '<div class="cat-block">' +
          '<h3 class="cat-title"><span class="cat-dot"></span>' + esc(cat) +
            '<span class="cat-count">' + items.length + '</span></h3>' +
          '<div class="grid grid-3">';
      items.forEach(function (ex) { html += exampleCardHTML(ex); });
      html += '</div></div>';
    });
    host.innerHTML = html;
  }

  /* ============================================================
     Просмотрщик примера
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
          '<div class="crumb"><a href="course.html">Курс</a> / <a href="examples.html">Примеры</a> / <span>' + esc(ex.category) + '</span></div>' +
          '<h1>' + esc(ex.title) + '</h1>' +
          '<p class="desc">' + esc(ex.desc) + '</p>' +
          '<div class="viewer-meta">' +
            badge +
            '<a class="btn btn-ghost btn-sm" href="' + esc(ex.file) + '" target="_blank" rel="noopener">Открыть в полном размере ↗</a>' +
            '<a class="btn btn-ghost btn-sm" href="examples.html">← Все примеры</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="viewer-frame-wrap">' +
        '<iframe src="' + esc(ex.file) + '" title="' + esc(ex.title) + '" loading="lazy" allowfullscreen></iframe>' +
      '</div>';
  }

  /* ============================================================
     Курс — модули (сетка карточек, v2)
     ============================================================ */
  function renderCourse(lecturesByModule) {
    var host = document.querySelector("[data-course]");
    if (!host) return;

    var html = "";
    COURSE_MODULES.forEach(function (m) {
      var exChips = (m.examples || []).map(function (id) {
        var ex = findExample(id);
        if (!ex) return "";
        return '<a class="mc-chip" href="example.html?id=' + encodeURIComponent(id) + '">' +
               '<span class="dot"></span>' + esc(ex.title) + '</a>';
      }).join("");

      var lecKey = m.n;
      var lecs = (lecturesByModule && lecturesByModule[lecKey]) || [];
      var lecHtml = "";
      if (lecs.length) {
        lecHtml = lecs.map(function (l, i) {
          var href = "lectures/" + l.file.split("/").map(encodeURIComponent).join("/");
          return '<a href="' + href + '" target="_blank" rel="noopener" class="mc-chip" style="border-color:var(--divider);color:var(--ink-2)">' +
                 '<span class="dot" style="background:var(--ink-3)"></span>Л ' + String(i + 1).padStart(2, "0") + '. ' + esc(l.title) + '</a>';
        }).join("");
      } else {
        lecHtml = '<div class="lectures-empty-v2">Материалы появятся позже</div>';
      }

      html +=
        '<div class="module-card">' +
          '<div class="mc-num">Модуль ' + esc(m.n) + '</div>' +
          '<h3>' + esc(m.title) + '</h3>' +
          '<p>' + esc(m.summary) + '</p>' +
          (exChips
            ? '<div class="mc-examples"><div class="mc-label">Интерактивные примеры</div>' + exChips + '</div>'
            : '') +
          '<div class="mc-examples"><div class="mc-label">Лекции и семинары</div>' + lecHtml + '</div>' +
        '</div>';
    });

    host.innerHTML = '<div class="modules-grid">' + html + '</div>';
  }

  async function loadLectures() {
    try {
      var res = await fetch("lectures/manifest.json", { cache: "no-cache" });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  /* ============================================================
     Init
     ============================================================ */
  async function init() {
    renderNav();
    renderFooter();
    applyHwUrl();
    renderExamplesCatalog();
    renderViewer();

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

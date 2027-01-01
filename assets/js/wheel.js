/* ============================================================
   Схема подвески: колесо · пружина · амортизатор
   Интерактивный элемент шапки страницы «Курс» (course.html).
   Медленное автономное движение; дорогу можно прокрутить
   перетаскиванием, колесом мыши (с освобождением страницы после
   длинной прокрутки), Shift+колесом и стрелками.
   Один rAF-цикл, останавливается вне экрана и в скрытой вкладке.
   ============================================================ */
(function () {
  "use strict";
  var fig = document.getElementById("wheel-fig"), cv = document.getElementById("wheel-cv");
  if (!fig || !cv || !cv.getContext) return;
  var ctx = cv.getContext("2d"); if (!ctx) return;

  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TAU = Math.PI * 2, BASE = 22;            /* px/с — спокойный ход */
  var L = null;
  var S = { s: 140, ang: 0.6, hLow: 0, vel: 0, auto: RM ? 0 : 1, drag: false, pid: null, px: 0, pt: 0,
            hover: 0, hoverT: 0, visible: true, idle: 0 };
  var raf = 0, last = 0;
  var wDir = 0, wLast = 0, wSum = 0, wFree = false;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function fit() {
    var w = cv.clientWidth || 0, h = cv.clientHeight || 0;
    if (w < 60 || h < 60) return false;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var R = clamp(h * 0.235, 20, 52);
    L = { W: w, H: h, R: R, groundY: h - 12, wheelX: w * 0.46, rideH: R * 1.95 };
    return true;
  }

  /* профиль дороги: длинные волны + пологий выступ */
  function road(s) {
    if (!L) return 0;
    var R = L.R, A = R * 0.18;
    var q = A * (Math.sin(TAU * s / 170 + 0.8) + 0.5 * Math.sin(TAU * s / 97 + 2.1) + 0.22 * Math.sin(TAU * s / 53 + 4.0));
    var ph = ((s % 460) + 460) % 460, d = ph - 230;
    q += R * 0.26 * Math.exp(-(d * d) / 1352);
    return q;
  }

  function step(dt, now) {
    if (!L) return;
    var idle = !S.drag && now > S.idle;
    var at = (RM || !idle) ? 0 : 1;
    S.auto += (at - S.auto) * Math.min(1, dt * 1.8);
    if (!S.drag) {
      S.vel *= Math.exp(-dt * 3.4);
      if (Math.abs(S.vel) < 0.3) S.vel = 0;
    }
    var sp = BASE * S.auto + S.vel;
    S.s += sp * dt;
    S.ang = (S.ang + sp / L.R * dt) % TAU;
    if (S.ang < 0) S.ang += TAU;
    S.hLow += (road(S.s) - S.hLow) * Math.min(1, dt * 1.5);
    S.hover += (S.hoverT - S.hover) * Math.min(1, dt * 7);
  }

  function line(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function ring(x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.stroke(); }
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function draw() {
    if (!L) return;
    var W = L.W, H = L.H, R = L.R;
    var h = road(S.s);
    var comp = S.hLow - h;                    /* >0 — отбой, <0 — сжатие */
    var gap = L.rideH + comp;
    var axleY = L.groundY - h - R;
    var bodyBot = axleY - gap;
    var spX = L.wheelX - R * 0.60, dmX = L.wheelX + R * 0.62;
    var midY = (bodyBot + axleY) / 2;

    ctx.clearRect(0, 0, W, H);

    /* мягкое свечение — вместо рамки */
    var amb = ctx.createRadialGradient(L.wheelX, H * 0.52, 4, L.wheelX, H * 0.52, H * 0.9);
    amb.addColorStop(0, "rgba(32,80,200,.055)");
    amb.addColorStop(1, "rgba(32,80,200,0)");
    ctx.fillStyle = amb; ctx.fillRect(0, 0, W, H);

    /* полотно дороги */
    var pts = [], x, i;
    for (x = -8; x <= W + 8; x += 3) pts.push([x, L.groundY - road(S.s + (x - L.wheelX))]);
    ctx.beginPath(); ctx.moveTo(pts[0][0], H + 8);
    for (i = 0; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineTo(pts[pts.length - 1][0], H + 8); ctx.closePath();
    var gr = ctx.createLinearGradient(0, L.groundY - R * 0.5, 0, H);
    gr.addColorStop(0, "rgba(232,236,244,.95)");
    gr.addColorStop(1, "rgba(232,236,244,0)");
    ctx.fillStyle = gr; ctx.fill();

    ctx.strokeStyle = "rgba(91,104,128,.22)"; ctx.lineWidth = 1;
    for (var hx = 4; hx < W + 8; hx += 14) {
      var hy = L.groundY - road(S.s + (hx - L.wheelX));
      line(hx, hy + 5, hx - 6, hy + 11);
    }
    ctx.strokeStyle = "#5B6880"; ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath();
    for (i = 0; i < pts.length; i++) { if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]); else ctx.lineTo(pts[i][0], pts[i][1]); }
    ctx.stroke();

    /* подсказка прокрутки — только при наведении */
    var ha = S.hover * 0.42 + (S.drag ? 0.22 : 0);
    if (ha > 0.01) {
      ctx.save();
      ctx.globalAlpha = ha; ctx.strokeStyle = "#1E3A66"; ctx.lineWidth = 1.6;
      var cy = L.groundY - R * 0.9;
      ctx.beginPath(); ctx.moveTo(20, cy - 6); ctx.lineTo(14, cy); ctx.lineTo(20, cy + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - 20, cy - 6); ctx.lineTo(W - 14, cy); ctx.lineTo(W - 20, cy + 6); ctx.stroke();
      ctx.restore();
    }

    /* тень под колесом */
    ctx.fillStyle = "rgba(19,31,51,.12)";
    ctx.beginPath(); ctx.ellipse(L.wheelX, L.groundY - h + 2.5, R * 0.7, 3.2, 0, 0, TAU); ctx.fill();

    /* колесо */
    var squash = clamp(-comp * 0.22, 0, R * 0.10);
    ctx.save();
    ctx.translate(L.wheelX, axleY + squash);
    ctx.scale(1, (R - squash) / R);
    ring(0, 0, R, "#16223A", null);
    ctx.rotate(S.ang);
    ctx.fillStyle = "#2F3E59";
    for (var t = 0; t < 12; t++) {
      ctx.save(); ctx.rotate(t * TAU / 12);
      ctx.fillRect(-1.5, -R + 1.4, 3, R * 0.13);
      ctx.restore();
    }
    ring(0, 0, R * 0.61, "#F4F6FA", "#C9CFDC", 1.1);
    ctx.fillStyle = "#E7EBF3"; ctx.strokeStyle = "#9AA5B8"; ctx.lineWidth = 0.9;
    for (var sp = 0; sp < 5; sp++) {
      ctx.save(); ctx.rotate(sp * TAU / 5);
      ctx.beginPath();
      ctx.moveTo(-R * 0.09, -R * 0.15);
      ctx.lineTo(-R * 0.13, -R * 0.55);
      ctx.quadraticCurveTo(0, -R * 0.61, R * 0.13, -R * 0.55);
      ctx.lineTo(R * 0.09, -R * 0.15);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ring(0, 0, R * 0.19, "#FFFFFF", "#1E3A66", 1.2);
    ring(0, 0, R * 0.06, "#B23A32", null);
    ctx.restore();

    /* балка оси */
    ctx.strokeStyle = "#1E3A66"; ctx.lineWidth = 2; ctx.lineCap = "round";
    line(spX, axleY, dmX, axleY);

    /* пружина c₂ */
    var amp = R * 0.18, nn = 10;
    ctx.strokeStyle = "#2050C8"; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(spX, bodyBot);
    for (var c = 1; c < nn; c++) ctx.lineTo(spX + (c % 2 ? amp : -amp), bodyBot + gap * c / nn);
    ctx.lineTo(spX, axleY); ctx.stroke();
    ctx.strokeStyle = "#1E3A66"; ctx.lineWidth = 2.2;
    line(spX - amp - 3, bodyBot, spX + amp + 3, bodyBot);
    line(spX - amp - 3, axleY, spX + amp + 3, axleY);

    /* телескопический амортизатор k */
    var Lc = L.rideH * 0.55, cylW = Math.max(9, R * 0.25);
    var cylBot = axleY - 5, cylTop = cylBot - Lc;
    var stroke = clamp((gap - (L.rideH - R * 0.45)) / (R * 0.9), 0, 1);
    var pistonY = cylBot - 5 - stroke * (Lc - 12);
    ctx.strokeStyle = "#3C4A61"; ctx.lineWidth = 2.2;                 /* шток */
    line(dmX, bodyBot + 2, dmX, pistonY);
    ctx.strokeStyle = "#1E3A66"; ctx.lineWidth = 1.6;
    line(dmX, cylBot, dmX, axleY);                                  /* нижняя проушина */
    ctx.fillStyle = "#F7F9FC"; ctx.strokeStyle = "#1E3A66"; ctx.lineWidth = 1.3;
    rr(dmX - cylW / 2, cylTop, cylW, Lc, 3); ctx.fill(); ctx.stroke();     /* корпус */
    ctx.strokeStyle = "rgba(30,58,102,.28)"; ctx.lineWidth = 1;
    line(dmX - cylW / 2 + 2, cylBot - 6, dmX + cylW / 2 - 2, cylBot - 6);
    line(dmX - cylW / 2 + 2, cylTop + 5, dmX + cylW / 2 - 2, cylTop + 5);
    ctx.strokeStyle = "rgba(60,74,97,.45)"; ctx.lineWidth = 1.6;      /* шток в корпусе */
    line(dmX, cylTop + 2, dmX, pistonY - 2);
    ctx.fillStyle = "#1E3A66";                                     /* поршень */
    ctx.fillRect(dmX - cylW / 2 + 1.6, pistonY - 2, cylW - 3.2, 4);
    ctx.fillStyle = "rgba(32,80,200,.16)";                         /* рабочая полость */
    ctx.fillRect(dmX - cylW / 2 + 1.6, pistonY + 2, cylW - 3.2, Math.max(0, cylBot - 4 - (pistonY + 2)));
    ring(dmX, bodyBot, 3, "#FFFFFF", "#1E3A66", 1.3);                 /* верхняя проушина */
    ring(dmX, axleY, 3, "#FFFFFF", "#1E3A66", 1.3);

    /* подрессоренная масса m₂ */
    var bw = R * 3.0, bh = R * 0.62, bx = L.wheelX - bw / 2, by = bodyBot - bh;
    ctx.fillStyle = "#EEF3FC"; ctx.strokeStyle = "#1E3A66"; ctx.lineWidth = 1.5;
    rr(bx, by, bw, bh, 3); ctx.fill(); ctx.stroke();
    ctx.save();
    ctx.beginPath(); rr(bx, by, bw, bh, 3); ctx.clip();
    ctx.strokeStyle = "rgba(30,58,102,.12)"; ctx.lineWidth = 1;
    for (var hxx = bx - bh; hxx < bx + bw; hxx += 8) line(hxx, by + bh, hxx + bh, by);
    ctx.restore();

    /* подписи элементов схемы */
    ctx.font = '500 9px "IBM Plex Mono",monospace';
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#5B6880";
    ctx.textAlign = "right"; ctx.fillText("c₂", spX - amp - 6, midY);
    ctx.textAlign = "left"; ctx.fillText("k", dmX + cylW / 2 + 6, midY);
    ctx.fillStyle = "#1E3A66"; ctx.textAlign = "center";
    ctx.fillText("m₂", L.wheelX, by + bh / 2 + 0.5);
  }

  /* ---------- цикл ---------- */
  function needs() {
    return S.visible && !document.hidden &&
      (S.drag || S.vel !== 0 || S.auto > 0.002 || Math.abs(S.hover - S.hoverT) > 0.005);
  }
  function loop(now) {
    raf = 0;
    var dt = (now - last) / 1000; last = now;
    if (!(dt > 0) || dt > 0.05) dt = clamp(dt || 0.016, 0.001, 0.05);
    step(dt, now); draw();
    if (needs()) raf = requestAnimationFrame(loop);
  }
  function ensure() {
    if (raf || !L || !needs()) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  function halt() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  /* ---------- прокрутка дороги мышью ---------- */
  function endDrag() {
    if (!S.drag) return;
    S.drag = false; S.pid = null;
    fig.classList.remove("dragging");
    S.idle = performance.now() + 800;
    ensure();
  }
  cv.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    S.drag = true; S.pid = e.pointerId; S.px = e.clientX; S.pt = performance.now(); S.vel = 0;
    fig.classList.add("dragging");
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    ensure();
  });
  cv.addEventListener("pointermove", function (e) {
    if (S.drag && e.pointerId === S.pid) {
      var now = performance.now();
      var dt = Math.max(8, now - S.pt) / 1000;
      var dx = e.clientX - S.px;
      S.s -= dx;
      S.vel = S.vel * 0.5 + clamp(-dx / dt, -1100, 1100) * 0.5;
      S.px = e.clientX; S.pt = now; S.idle = now + 800;
      ensure();
    } else if (e.pointerType === "mouse") {
      S.hoverT = 1; ensure();
    }
  });
  cv.addEventListener("pointerup", endDrag);
  cv.addEventListener("pointercancel", endDrag);
  cv.addEventListener("lostpointercapture", endDrag);
  cv.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { S.hoverT = 1; ensure(); } });
  cv.addEventListener("pointerleave", function () { S.hoverT = 0; ensure(); });
  cv.addEventListener("dragstart", function (e) { e.preventDefault(); });

  /* колесо мыши: прокручивает дорогу, но не запирает страницу */
  cv.addEventListener("wheel", function (e) {
    var dx = e.deltaX, dy = e.deltaY;
    if (e.shiftKey && Math.abs(dy) > Math.abs(dx)) dx = dy;
    var d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (e.deltaMode === 1) d *= 16; else if (e.deltaMode === 2) d *= cv.clientHeight;
    if (!d) return;
    var now = performance.now(), dir = d > 0 ? 1 : -1;
    if (dir !== wDir || now - wLast > 240) { wDir = dir; wSum = 0; wFree = false; }
    wLast = now;
    if (wFree) return;                       /* длинная прокрутка — отдаём странице */
    wSum += Math.abs(d);
    if (wSum > 820) { wFree = true; return; }
    e.preventDefault();
    S.vel = clamp(S.vel + d * 7, -900, 900);
    S.idle = now + 800;
    ensure();
  }, { passive: false });

  cv.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      S.vel = clamp(S.vel + (e.key === "ArrowRight" ? 230 : -230), -900, 900);
      S.idle = performance.now() + 800;
      ensure();
    }
  });
  cv.addEventListener("focus", function () { S.hoverT = 1; ensure(); });
  cv.addEventListener("blur", function () { S.hoverT = 0; ensure(); });

  /* ---------- жизненный цикл ---------- */
  if ("ResizeObserver" in window) {
    new ResizeObserver(function () { if (fit()) draw(); }).observe(cv);
  } else {
    window.addEventListener("resize", function () { if (fit()) draw(); });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) halt(); else ensure();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        S.visible = en.isIntersecting;
        if (S.visible) ensure(); else halt();
      });
    }, { threshold: 0.04 }).observe(fig);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { draw(); });

  function boot() {
    if (!fit()) { requestAnimationFrame(boot); return; }
    var t = performance.now();
    for (var i = 0; i < 240; i++) { t += 16.7; step(1 / 60, t); }   /* спокойное установившееся положение */
    S.vel = 0;
    draw();
    ensure();
  }
  boot();
})();

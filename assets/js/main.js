/* İftar Helsinki: küçük, bağımlılıksız davranışlar. JS kapalıysa site yine tam okunur. */
(function () {
  var doc = document, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = doc.querySelector(".site-header");
  var burger = doc.querySelector(".burger");
  var menu = doc.getElementById("menu");
  var sticky = doc.querySelector(".sticky");
  var hero = doc.querySelector(".hero");

  // Mobil menü
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", open);
      menu.classList.toggle("open", open);
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { burger.setAttribute("aria-expanded", "false"); menu.classList.remove("open"); }
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { burger.setAttribute("aria-expanded", "false"); menu.classList.remove("open"); }
    });
  }

  // Kaydırınca: üst menü rengi, aşağı kayarken gizlenme, yapışkan kayıt çubuğu, halkaların hafif dönüşü
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", y > 24);
      var menuOpen = burger && burger.getAttribute("aria-expanded") === "true";
      header.classList.toggle("hide", y > lastY + 4 && y > 420 && !menuOpen);
      if (y < lastY - 4) header.classList.remove("hide");
    }
    if (sticky) {
      var limit = hero ? hero.offsetHeight - 120 : 200;
      sticky.classList.toggle("show", y > limit);
    }
    if (hero && !reduce && y < hero.offsetHeight) doc.documentElement.style.setProperty("--sy", y);
    lastY = y; ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Öğeler görününce belirsin (kademeli)
  var items = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var seen = 0, io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      if (!/\bd[1-3]\b/.test(el.className)) el.style.setProperty("--rd", Math.min(sibs, 6) * 70);
      io.observe(el);
    });
  } else { items.forEach(function (el) { el.classList.add("in"); }); }

  // Google Formu yalnızca tıklanınca yüklenir (çerez ve IP gizliliği)
  doc.querySelectorAll(".gate").forEach(function (g) {
    var btn = g.querySelector("button");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var f = doc.createElement("iframe");
      f.className = "form"; f.src = g.dataset.src; f.title = g.dataset.title || ""; f.loading = "lazy";
      g.replaceWith(f);
    });
  });
  // Davetiye bölümü: paylaş ve bağlantıyı kopyala
  var abs = function (el) { return new URL(el.getAttribute("data-url"), location.href).href; };
  doc.querySelectorAll("[data-share]").forEach(function (a) {
    var url = abs(a), text = a.getAttribute("data-text");
    a.href = "https://wa.me/?text=" + encodeURIComponent(text + " " + url);
    a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", function (ev) {
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
        ev.preventDefault(); navigator.share({ text: text, url: url }).catch(function () {});
      }
    });
  });
  doc.querySelectorAll("[data-copy]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      var url = abs(a), ok = a.getAttribute("data-ok"), old = a.textContent;
      var done = function () { a.textContent = ok; setTimeout(function () { a.textContent = old; }, 2000); };
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(url).then(done, done); }
      else { var t = doc.createElement("textarea"); t.value = url; t.style.cssText = "position:fixed;opacity:0"; doc.body.appendChild(t); t.select(); try { doc.execCommand("copy"); } catch (e) {} doc.body.removeChild(t); done(); }
    });
  });
  // Yorumlar ve video şeridi: kendiliğinden, kesintisiz yana akar. Üzerine gelince veya dokununca durur.
  // Video tıklamaları aşağıda bağlandığı için kopyalar bu bloktan sonra da çalışır.
  doc.querySelectorAll(".qscroll[data-flow]").forEach(function (w) {
    var row = w.querySelector(".qgrid"), items = [].slice.call(row.children);
    items.forEach(function (c) { c.classList.remove("reveal"); });
    if (reduce || !items.length) return;
    var copy = function () {
      items.forEach(function (c) {
        var k = c.cloneNode(true);
        k.setAttribute("aria-hidden", "true");
        k.querySelectorAll("button").forEach(function (b) { b.tabIndex = -1; });
        row.appendChild(k);
      });
    };
    copy();
    var loop = function () { return row.children[items.length].offsetLeft - row.children[0].offsetLeft; };
    var fill = function () { while (loop() > 0 && row.scrollWidth < loop() + row.clientWidth + 40) copy(); };
    fill(); window.addEventListener("resize", fill);
    w.classList.add("flow");
    var pos = row.scrollLeft, last = 0, hover = false, focus = false, until = 0;
    var hold = function () { until = Date.now() + 2500; };
    w.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    w.addEventListener("pointerleave", function () { hover = false; });
    w.addEventListener("focusin", function (e) { focus = e.target.matches(":focus-visible"); });
    w.addEventListener("focusout", function () { focus = false; });
    ["touchstart", "touchmove", "touchend", "wheel", "click"].forEach(function (n) { w.addEventListener(n, hold, { passive: true }); });
    var tick = function (t) {
      var dt = last ? Math.min(t - last, 100) : 0, len = loop(); last = t; w.dataset.loop = len;
      if (Math.abs(row.scrollLeft - pos) > 2) pos = row.scrollLeft;
      if (!hover && !focus && Date.now() > until && len > 0) {
        pos += dt * 0.035;
        if (pos >= len) pos -= len;
        row.scrollLeft = pos;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  // Konuk yorumları: ok düğmeleriyle yana kaydır
  doc.querySelectorAll(".qscroll").forEach(function (w) {
    var row = w.querySelector(".qgrid"), prev = w.querySelector(".prev"), next = w.querySelector(".next");
    if (!row || !prev || !next) return;
    var step = function () { var c = row.firstElementChild; return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(row).columnGap) || 14) : 300; };
    var upd = function () { if (w.classList.contains("flow")) { prev.disabled = next.disabled = false; return; } prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4; };
    prev.addEventListener("click", function () { if (w.classList.contains("flow") && row.scrollLeft < step()) row.scrollLeft += Number(w.dataset.loop); row.scrollBy({ left: -step(), behavior: "smooth" }); });
    next.addEventListener("click", function () { row.scrollBy({ left: step(), behavior: "smooth" }); });
    row.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
  });
  // Galeri: daha fazla göster ve büyük görüntüleyici
  doc.querySelectorAll("[data-more]").forEach(function (b) {
    b.addEventListener("click", function () {
      var g = b.closest(".sec").querySelector(".gal"), open = g.classList.toggle("open");
      b.textContent = open ? b.dataset.less : b.dataset.all;
    });
  });
  doc.querySelectorAll("[data-lbset]").forEach(function (set) {
    var links = [].slice.call(set.querySelectorAll("[data-lb]")), cur = 0, box = null, img, cap;
    var visible = function () { return links.filter(function (a) { return a.offsetParent !== null; }); };
    var show = function (i) {
      var v = visible(); cur = (i + v.length) % v.length;
      img.src = v[cur].href; img.alt = v[cur].querySelector("img").alt; cap.textContent = img.alt + "  ·  " + (cur + 1) + "/" + v.length + (set.dataset.credit ? "  ·  " + set.dataset.credit : "");
    };
    var close = function () { box.classList.remove("on"); doc.removeEventListener("keydown", key); doc.body.style.overflow = ""; };
    var key = function (e) { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") show(cur + 1); else if (e.key === "ArrowLeft") show(cur - 1); };
    var build = function () {
      box = doc.createElement("div"); box.className = "lb"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
      box.innerHTML = '<button class="x" type="button" aria-label="' + set.dataset.close + '">×</button><button class="p" type="button" aria-label="' + set.dataset.prev + '">←</button><img alt=""><button class="n" type="button" aria-label="' + set.dataset.next + '">→</button><p class="c"></p>';
      doc.body.appendChild(box); img = box.querySelector("img"); cap = box.querySelector(".c");
      box.querySelector(".x").onclick = close; box.querySelector(".p").onclick = function () { show(cur - 1); }; box.querySelector(".n").onclick = function () { show(cur + 1); };
      box.addEventListener("click", function (e) { if (e.target === box) close(); });
      var sx = 0; box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
      box.addEventListener("touchend", function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });
    };
    set.addEventListener("click", function (e) {
      var a = e.target.closest("[data-lb]"); if (!a) return; e.preventDefault();
      if (!box) build();
      show(visible().indexOf(a)); box.classList.add("on"); doc.body.style.overflow = "hidden"; doc.addEventListener("keydown", key); box.querySelector(".x").focus();
    });
  });

  // Videolar: YouTube yalnızca oynat'a basılınca yüklenir. Küçük kapağa basınca video büyük oynatıcıda açılır.
  var vmain = doc.querySelector(".vmain");
  doc.querySelectorAll(".vcard[data-yt],.vcard[data-drive]").forEach(function (c) {
    c.querySelector(".vbtn").addEventListener("click", function () {
      var t = vmain || c, f = doc.createElement("iframe");
      f.src = c.dataset.drive ? "https://drive.google.com/file/d/" + c.dataset.drive + "/preview" : "https://www.youtube-nocookie.com/embed/" + c.dataset.yt + "?autoplay=1&rel=0";
      f.title = c.dataset.title || ""; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      t.innerHTML = ""; t.appendChild(f);
      if (c.dataset.drive) { var sh = doc.createElement("span"); sh.className = "dshield"; sh.setAttribute("aria-hidden", "true"); t.appendChild(sh); }
      if (t !== c) t.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
})();

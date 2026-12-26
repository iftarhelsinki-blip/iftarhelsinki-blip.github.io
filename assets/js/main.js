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
  // Konuk yorumları: ok düğmeleriyle yana kaydır
  doc.querySelectorAll(".qscroll").forEach(function (w) {
    var row = w.querySelector(".qgrid"), prev = w.querySelector(".prev"), next = w.querySelector(".next");
    if (!row || !prev || !next) return;
    var step = function () { var c = row.querySelector(".qcard"); return c ? c.getBoundingClientRect().width + 18 : 300; };
    var upd = function () { prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4; };
    prev.addEventListener("click", function () { row.scrollBy({ left: -step(), behavior: "smooth" }); });
    next.addEventListener("click", function () { row.scrollBy({ left: step(), behavior: "smooth" }); });
    row.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
  });
})();

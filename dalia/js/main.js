/* Shared behaviour: smooth scroll, header, reveals, counters, contact, toast. */
(function () {
  const S = window.SITE;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.$ = (s, r = document) => r.querySelector(s);
  window.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* smooth scroll (Lenis), loaded from CDN; the site works without it */
  if (!reduce) {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/lenis@1.3.25/dist/lenis.min.js";
    s.onload = () => {
      const lenis = new window.Lenis({ duration: 1.15, easing: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 });
      window.__lenis = lenis;
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    };
    document.head.appendChild(s);
  }
  window.scrollToEl = (el) => {
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -80 });
    else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    e.preventDefault();
    if (id === "#top" || id === "#") return window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" });
    scrollToEl($(id));
  });

  /* header: floating pill after scrolling, hides on the way down */
  const header = $(".site-header");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 30);
    header.classList.toggle("hide", y > 400 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove("hide");
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* number counters */
  const fmt = (v, dec) => v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  window.countUp = (el) => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = fmt(end, dec) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(end * e, dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* reveal on scroll (+ counters inside) */
  window.observeReveals = (root = document) => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        if (en.target.dataset.count) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .12 });
    $$(".reveal, [data-count]", root).forEach(el => io.observe(el));
  };

  /* toast */
  window.toast = (msg) => {
    const t = $("#toast"); if (!t) return;
    t.textContent = msg; t.classList.add("on");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2200);
  };

  /* contact details from data */
  const mail = $("#mail");
  if (mail) { mail.href = "mailto:" + S.email; mail.textContent = S.email; }
  const wa = $("#wa"); if (wa) wa.href = S.whatsapp;
  const ph = $("#phone"); if (ph) ph.innerHTML = `<a href="tel:${S.phone.replace(/\s/g, "")}">${S.phone}</a>`;
  const loc = $("#loc"); if (loc) loc.textContent = S.location;
  const copy = $("#copy-mail");
  if (copy) copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(S.email); toast("Email copied ✓"); }
    catch { toast(S.email); }
  });
  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* shared: the fanned "board" used by work cards and case study covers */
  window.boardHTML = (p, eager) => {
    const lazy = eager ? "" : ' loading="lazy"';
    const imgs = p.gallery.filter(g => g.src !== p.cover).map(g => g.src);
    const wide = (p.gallery[0] && p.gallery[0].wide) || p.slug === "results";
    if (wide) return `<div class="board single" style="--accent:${p.accent}"><figure class="f2"><img src="${p.cover}" alt=""${lazy}></figure></div>`;
    return `<div class="board" style="--accent:${p.accent}">
      <figure class="f1"><img src="${imgs[0]}" alt=""${lazy}></figure>
      <figure class="f2"><img src="${p.cover}" alt="${p.client}: ${p.title}"${lazy}></figure>
      <figure class="f3"><img src="${imgs[1] || imgs[0]}" alt=""${lazy}></figure>
    </div>`;
  };
})();

/* Shared behaviour: cursor, reel lightbox, contact sheet, scroll reveals. */

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const EASE_OUT = "cubic-bezier(.16, 1, .3, 1)";
const EASE_IO = "cubic-bezier(.76, 0, .24, 1)";

// id is "123456789", or "123456789:hash" for unlisted videos (the h= value in Vimeo's embed code)
const vimeoSrc = (id, autoplay = false) =>
  `https://player.vimeo.com/video/${id.split(":")[0]}?${id.includes(":") ? `h=${id.split(":")[1]}&` : ""}title=0&byline=0&portrait=0&dnt=1&color=7fe6a8${autoplay ? "&autoplay=1" : ""}`;

/* ---------------------------------------------------------------- cursor */
const Cursor = (() => {
  if (!finePointer) return { set() {} };
  document.documentElement.classList.add("has-cursor");
  const el = document.createElement("div");
  el.className = "cursor is-hidden";
  el.innerHTML = "<span></span>";
  document.body.appendChild(el);
  const label = el.firstChild;
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;

  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; el.classList.remove("is-hidden"); }, { passive: true });
  document.addEventListener("pointerleave", () => el.classList.add("is-hidden"));
  (function loop() {
    cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
    el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  })();

  // any element with data-cursor="Label" grows the cursor and shows the label
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-cursor]");
    if (t) { label.textContent = t.dataset.cursor; el.classList.add("is-big"); }
  });
  document.addEventListener("pointerout", (e) => {
    const t = e.target.closest("[data-cursor]");
    if (t && !t.contains(e.relatedTarget)) el.classList.remove("is-big");
  });
  return { set(text) { if (text) { label.textContent = text; el.classList.add("is-big"); } else el.classList.remove("is-big"); } };
})();

/* ---------------------------------------------------------------- scroll lock */
const lock = (on) => { document.documentElement.style.overflow = on ? "hidden" : ""; };

/* ---------------------------------------------------------------- reel lightbox */
const Reel = (() => {
  const root = document.createElement("div");
  root.className = "lightbox";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Showreel");
  root.innerHTML = `
    <div class="lb-backdrop"></div>
    <div class="lb-box"><img class="lb-poster" alt=""><iframe title="Showreel" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>
    <button class="lb-close" aria-label="Close showreel">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 2l14 14M16 2L2 16"/></svg>
    </button>
    <p class="lb-hint mono">Click anywhere to close</p>`;
  document.body.appendChild(root);
  const box = root.querySelector(".lb-box");
  const poster = root.querySelector(".lb-poster");
  const frame = root.querySelector("iframe");
  let origin = null, isOpen = false, onClose = null;

  frame.addEventListener("load", () => { if (frame.src) box.classList.add("loaded"); });

  const flip = (fromEl, reverse) => {
    const to = box.getBoundingClientRect();
    const from = fromEl?.getBoundingClientRect();
    if (!from || !from.width || reduceMotion) {
      return box.animate(
        [{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }],
        { duration: reduceMotion ? 1 : 450, easing: EASE_OUT, direction: reverse ? "reverse" : "normal", fill: "both" });
    }
    const s = from.width / to.width;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    return box.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, borderRadius: `${6 / s}px` },
       { transform: "none", borderRadius: "12px" }],
      { duration: reverse ? 650 : 900, easing: reverse ? EASE_IO : EASE_OUT, direction: reverse ? "reverse" : "normal", fill: "both" });
  };

  const open = ({ from = null, poster: posterSrc = "", id = SITE.showreelVimeo, closed = null } = {}) => {
    if (isOpen) return;
    isOpen = true; origin = from; onClose = closed;
    poster.src = posterSrc || thumbUrl(PROJECTS[0], "reel");
    box.classList.remove("loaded");
    root.classList.add("open");
    lock(true);
    Cursor.set("Close");
    flip(origin, false);
    setTimeout(() => { if (isOpen) frame.src = vimeoSrc(id, true); }, reduceMotion ? 0 : 380);
    root.querySelector(".lb-close").focus({ preventScroll: true });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    frame.src = "";
    box.classList.remove("loaded");
    root.classList.add("closing");
    root.classList.remove("open");
    Cursor.set(null);
    flip(origin, true).finished.then(() => {
      root.classList.remove("closing");
      box.getAnimations().forEach((a) => a.cancel());
      lock(false);
      onClose && onClose();
    });
  };

  // anything outside the video closes it
  root.addEventListener("click", (e) => { if (!box.contains(e.target)) close(); });
  box.addEventListener("pointerenter", () => Cursor.set(null));
  box.addEventListener("pointerleave", () => isOpen && Cursor.set("Close"));
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  return { open, close, get isOpen() { return isOpen; } };
})();

/* ---------------------------------------------------------------- contact sheet */
const Contact = (() => {
  const arrow = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 13L13 3M5 3h8v8"/></svg>`;
  const root = document.createElement("div");
  root.className = "sheet";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-labelledby", "contact-title");
  root.innerHTML = `
    <div class="sheet-backdrop"></div>
    <div class="sheet-panel">
      <div class="sheet-top">
        <span class="mono" style="color:var(--muted)">Contact</span>
        <button class="sheet-close" aria-label="Close contact">
          <svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 2l14 14M16 2L2 16"/></svg>
        </button>
      </div>
      <h2 class="sheet-title" id="contact-title">Let's make<br>something <em>move.</em></h2>
      <ul class="contact-list">
        ${SITE.contact.map((c) => `
          <li><a href="${c.url}" target="_blank" rel="noopener">
            <span class="c-label">${c.label}</span><span class="c-value">${c.value}</span><span class="c-arrow">${arrow}</span>
          </a></li>`).join("")}
      </ul>
    </div>`;
  document.body.appendChild(root);
  let last = null;
  const open = () => {
    last = document.activeElement;
    root.classList.add("open"); lock(true);
    root.querySelector(".sheet-close").focus({ preventScroll: true });
    if (location.hash !== "#contact") history.replaceState(null, "", "#contact");
  };
  const close = () => {
    if (!root.classList.contains("open")) return;
    root.classList.remove("open"); lock(false);
    if (location.hash === "#contact") history.replaceState(null, "", location.pathname + location.search);
    last && last.focus && last.focus({ preventScroll: true });
  };
  root.querySelector(".sheet-backdrop").addEventListener("click", close);
  root.querySelector(".sheet-close").addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-contact]");
    if (t) { e.preventDefault(); open(); }
  });
  if (location.hash === "#contact") requestAnimationFrame(open);
  return { open, close };
})();

/* ---------------------------------------------------------------- showreel buttons (header etc.) */
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-reel]");
  if (!t) return;
  e.preventDefault();
  Reel.open({ from: t });
});
if (location.hash === "#reel") {
  history.replaceState(null, "", location.pathname + location.search);
  setTimeout(() => Reel.open({}), 300);
}

/* ---------------------------------------------------------------- scroll reveals */
const revealAll = (root = document) => {
  const items = root.querySelectorAll(".reveal:not(.in)");
  if (reduceMotion || !("IntersectionObserver" in window)) { items.forEach((i) => i.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  items.forEach((i) => io.observe(i));
};

/* ---------------------------------------------------------------- project tiles */
// renders tiles into `grid`; clicking one morphs its cover into the project's video frame
const renderTiles = (grid, list, { eager = 6 } = {}) => {
  const total = PROJECTS.length;
  const n2 = (n) => String(n).padStart(2, "0");
  grid.innerHTML = list.map((p, i) => {
    const k = PROJECTS.indexOf(p);
    return `
    <a class="tile reveal" href="project.html?p=${p.slug}" data-slug="${p.slug}" data-cursor="View" style="transition-delay:${(i % 3) * 90}ms">
      <div class="tile-media"><img src="${thumbUrl(p)}" ${fallback(coverUrl(p.cover))} alt="${p.name}"${p.coverPos ? ` style="object-position:${p.coverPos}"` : ""} loading="${i < eager ? "eager" : "lazy"}" decoding="async"></div>
      <div class="tile-label"><span class="tile-name">${p.name}</span><span class="tile-meta mono">${p.type} · ${p.year}</span></div>
      <span class="tile-index mono">${n2(k + 1)} / ${n2(total)}</span>
      <div class="tile-caption"><b>${p.name}</b><span class="mono" style="color:var(--muted)">${p.year}</span></div>
    </a>`;
  }).join("");
  revealAll(grid);

  grid.addEventListener("click", (e) => {
    const t = e.target.closest(".tile");
    if (!t) return;
    t.querySelector(".tile-media").style.viewTransitionName = "media";
    sessionStorage.setItem("hb-last", t.dataset.slug);
  });
  // coming back: morph the video frame back into its tile
  addEventListener("pagereveal", (e) => {
    const slug = sessionStorage.getItem("hb-last");
    if (!e.viewTransition || !slug) return;
    const t = grid.querySelector(`[data-slug="${slug}"]`);
    if (!t) return;
    t.style.transition = "none";
    t.classList.add("in");
    t.querySelector(".tile-media").style.viewTransitionName = "media";
    e.viewTransition.finished.finally(() => (t.querySelector(".tile-media").style.viewTransitionName = ""));
  });
  // bfcache restore: clear any leftover name
  addEventListener("pageshow", () => grid.querySelectorAll(".tile-media").forEach((m) => (m.style.viewTransitionName = "")));
};

/* ---------------------------------------------------------------- shared bits */
const cornersSVG = () => `
  <div class="corners" aria-hidden="true"><i class="c-tl"></i><i class="c-tr"></i><i class="c-br"></i><i class="c-bl"></i></div>`;

document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));

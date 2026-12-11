/* Home page rendering */
(function () {
  const S = window.SITE, P = window.PROJECTS;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* stats */
  $("#stats").innerHTML = S.stats.map((s, i) =>
    `<li class="reveal" style="--d:${i * .08}s"><b data-count="${s.n}" data-decimals="${s.decimals || 0}" data-suffix="${s.suffix}">0</b><span>${s.label}</span></li>`
  ).join("");

  /* brands marquee (list twice for a seamless loop) */
  const chips = S.brands.map(b => `<span class="logo-chip${b.wide ? " wide" : ""}" title="${b.name}"><img src="${b.src}" alt="${b.name}" loading="lazy"></span>`).join("");
  $("#brands").innerHTML = chips + chips.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"');

  /* work */
  $("#work-grid").innerHTML = P.map((p, i) => `
    <a class="case reveal" href="project.html?p=${p.slug}" style="--d:${(i % 2) * .1}s">
      ${boardHTML(p)}
      <div class="case-meta"><span><b>${p.client}</b></span><span>${p.sector}</span></div>
      <h3>${p.title}</h3>
      <p>${p.short}</p>
      <span class="more">Read the case study <span aria-hidden="true">→</span></span>
    </a>`).join("");

  /* copy lines */
  $("#lines").innerHTML = S.words.map((w, i) => `
    <li class="reveal" data-img="${w.img}">
      <span class="n">${String(i + 1).padStart(2, "0")}</span>
      <img class="thumb" src="${w.img}" alt="" loading="lazy">
      <span class="txt"><span class="ar" lang="ar" dir="rtl">${w.ar}</span><span class="en">${w.en}</span></span>
      <span class="brand">${w.brand}</span>
    </li>`).join("");
  const peek = $("#line-peek");
  if (fine && peek) {
    const pimg = $("img", peek);
    let x = 0, y = 0, tx = 0, ty = 0, raf;
    const loop = () => { x += (tx - x) * .16; y += (ty - y) * .16; peek.style.left = x + "px"; peek.style.top = y + "px"; raf = requestAnimationFrame(loop); };
    $$("#lines li").forEach(li => {
      li.addEventListener("mouseenter", e => { pimg.src = li.dataset.img; tx = x = e.clientX + 150; ty = y = e.clientY; peek.classList.add("on"); cancelAnimationFrame(raf); loop(); });
      li.addEventListener("mousemove", e => { tx = e.clientX + 150; ty = e.clientY; });
      li.addEventListener("mouseleave", () => { peek.classList.remove("on"); setTimeout(() => cancelAnimationFrame(raf), 400); });
    });
  }

  /* reels rail */
  const play = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  $("#reel-rail").innerHTML = S.reels.map(r => `
    <a class="reel" href="${r.url}" target="_blank" rel="noopener" draggable="false">
      <div class="reel-frame">
        <img src="${r.src}" alt="${r.title} for ${r.client}" loading="lazy">
        <span class="platform">${r.platform}</span>
        <span class="play">${play}</span>
        ${r.views ? `<span class="views">▷ ${r.views} views</span>` : ""}
      </div>
      <h4>${r.title}</h4><small>${r.client}</small>
    </a>`).join("");
  /* drag to scroll on desktop */
  const rail = $("#reel-rail");
  let down = false, sx = 0, sl = 0, moved = 0;
  rail.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
  window.addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 5) rail.classList.add("dragging"); rail.scrollLeft = sl - dx; });
  window.addEventListener("pointerup", () => { down = false; rail.classList.remove("dragging"); });
  rail.addEventListener("click", e => { if (moved > 6) { e.preventDefault(); moved = 0; } }, true);

  /* skills */
  const ICONS = {
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/><path d="M14 6l3 3"/>',
    map: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>',
    film: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 9l5 3-5 3z"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    chart: '<path d="M4 20h16"/><path d="M6 16l4-5 3 3 5-7"/><path d="M15 7h3v3"/>'
  };
  $("#skill-grid").innerHTML = S.skills.map((s, i) => `
    <li class="skill reveal" style="--d:${(i % 3) * .08}s">
      <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[s.icon]}</svg></span>
      <h3>${s.title}</h3><p>${s.text}</p>
    </li>`).join("");
  $("#process").innerHTML = S.process.map((p, i) =>
    `<li class="reveal" style="--d:${i * .08}s"><span class="k">${p.k}</span><b>${p.t}</b><span>${p.d}</span></li>`).join("");

  /* hero: cards lean toward the mouse */
  const art = $(".hero-art");
  if (fine && art) {
    const stack = $("#stack");
    art.addEventListener("mousemove", e => {
      const r = art.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      stack.style.transform = `perspective(1200px) rotateY(${dx * 8}deg) rotateX(${-dy * 8}deg)`;
    });
    art.addEventListener("mouseleave", () => stack.style.transform = "");
    stack.style.transition = "transform .8s cubic-bezier(.22,.8,.24,1)";
  }

  /* hero entrance */
  $$(".hero .reveal").forEach((el, i) => { el.style.setProperty("--d", (0.1 + i * .09) + "s"); });

  observeReveals();
})();

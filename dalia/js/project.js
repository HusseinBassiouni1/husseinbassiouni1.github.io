/* Case study page: project.html?p=<slug> */
(function () {
  const P = window.PROJECTS;
  const slug = new URLSearchParams(location.search).get("p");
  const i = Math.max(0, P.findIndex(p => p.slug === slug));
  const p = P[i], next = P[(i + 1) % P.length];
  document.title = `${p.client} · ${p.title} · Dalia Mohamed`;

  const wide = p.gallery.every(g => g.wide);
  let gallery = "";
  p.gallery.forEach((g, k) => {
    if (g.label) gallery += `<p class="g-label">${g.label}</p>`;
    gallery += `<figure data-k="${k}"><img src="${g.src}" alt="${p.client} work ${k + 1}" loading="lazy">${g.url ? `<a class="watch" href="${g.url}" target="_blank" rel="noopener">Watch ↗</a>` : ""}</figure>`;
  });

  $("#cs").innerHTML = `
    <section class="cs-hero">
      <a class="back" href="index.html#work">← All work</a>
      <p class="cs-client reveal">${p.client}</p>
      <h1 class="reveal">${p.title}</h1>
      <p class="cs-short reveal">${p.short}</p>
      <dl class="facts reveal">
        <div><dt>Sector</dt><dd>${p.sector}</dd></div>
        <div><dt>Market</dt><dd>${p.market}</dd></div>
        <div><dt>Scope</dt><dd>${p.period}</dd></div>
        <div><dt>My role</dt><dd>${p.role}</dd></div>
      </dl>
    </section>
    <div class="cs-cover reveal">${boardHTML(p, true)}</div>
    <section class="cs-body">
      <div class="blocks">
        ${p.blocks.map(b => `<div class="block reveal"><h2>${b.label}</h2><p>${b.text}</p></div>`).join("")}
      </div>
      ${p.results ? `<ul class="cs-results reveal">${p.results.map(r => `<li><b>${r.n}</b><span>${r.label}</span></li>`).join("")}</ul>` : ""}
      ${p.captions ? `<div class="captions"><h3 class="reveal">Captions I wrote</h3>${p.captions.map(c => `<p class="caption-bubble reveal" lang="ar">${c}</p>`).join("")}</div>` : ""}
      ${p.links.length ? `<div class="cs-links">${p.links.map(l => `<a class="btn" href="${l.url}" target="_blank" rel="noopener">${l.label} <span aria-hidden="true">↗</span></a>`).join("")}</div>` : ""}
    </section>
    <section style="padding-top:0"><div class="gallery${wide ? " wide" : ""}">${gallery}</div></section>
    <a class="next" href="project.html?p=${next.slug}">
      <small>next case study</small>
      <strong>${next.client} <em>→</em></strong>
    </a>`;

  /* lightbox */
  const lb = $("#lightbox"), lbImg = $("img", lb), srcs = p.gallery.map(g => g.src);
  let cur = 0;
  const open = k => { cur = k; lbImg.src = srcs[k]; lb.classList.add("on"); window.__lenis && window.__lenis.stop(); };
  const close = () => { lb.classList.remove("on"); window.__lenis && window.__lenis.start(); };
  const go = d => { cur = (cur + d + srcs.length) % srcs.length; lbImg.src = srcs[cur]; };
  $$(".gallery figure").forEach(f => f.addEventListener("click", e => { if (e.target.closest(".watch")) return; open(+f.dataset.k); }));
  $(".lb-close", lb).addEventListener("click", close);
  $(".lb-prev", lb).addEventListener("click", () => go(-1));
  $(".lb-next", lb).addEventListener("click", () => go(1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  });

  $$(".cs-hero .reveal").forEach((el, k) => el.style.setProperty("--d", k * .08 + "s"));
  observeReveals();
})();

/* Project page, rendered from PROJECTS by ?p=slug */
(() => {
  const slug = new URLSearchParams(location.search).get("p");
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0) { location.replace("work.html"); return; }
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const n2 = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  document.title = `${p.name} · Hussein Bassiouni`;
  const meta = document.createElement("meta");
  meta.name = "description"; meta.content = p.about[0];
  document.head.appendChild(meta);

  const dir = p.cover.replace(/[^/]*$/, "");
  const video = (id, first, film) => `
    <div class="vframe${first ? "" : " reveal"}">
      ${cornersSVG()}
      <div class="vframe-inner">
        ${first || film ? `<img src="${film ? `${dir}${film.poster}.webp` : coverUrl(p.cover)}" alt="" class="v-poster">` : ""}
        ${id ? `<iframe src="${vimeoSrc(id)}" title="${esc(film ? film.name : p.name)} video" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen ${first || film ? "" : 'loading="lazy"'}></iframe>` : ""}
      </div>
      ${film ? `<p class="v-name"><b>${esc(film.name)}</b><span>${esc(film.by)}</span><span class="mono">${esc(film.length)}</span></p>` : ""}
    </div>`;

  // silent loops (they play while they are on screen) and pictures with a caption, files in the project's own folder
  const cap = (t) => (t ? `<figcaption>${esc(t)}</figcaption>` : "");
  const loop = (name, alt, ratio) => `<video class="loop"${ratio ? ` style="aspect-ratio:${ratio}"` : ""} muted loop playsinline preload="none" poster="${dir}${name}.webp" data-src="${dir}${name}.mp4" aria-label="${esc(alt)}"></video>`;
  const fig = (g, cls = " reveal") => g.loop
    ? `<figure class="fig${cls}">${loop(g.loop, g.caption || p.name, g.ratio)}${cap(g.caption)}</figure>`
    : `<figure class="fig${cls}"><img src="${dir}${g.img}.webp" alt="${esc(g.caption || p.name + " frame")}" loading="lazy" decoding="async">${cap(g.caption)}</figure>`;

  const img = (src) => `<img class="reveal" src="${imgUrl(src)}" alt="${esc(p.name)} frame" loading="lazy" decoding="async">`;
  const gallery = p.gallery.map((g) => {
    if (g.loop || g.img) return fig(g);
    if (g.cast) return `<ul class="cast">${g.cast.map(([f, n, t], k) => `<li class="reveal" style="transition-delay:${k * 80}ms">${loop(f, n)}<b>${esc(n)}</b><span>${esc(t)}</span></li>`).join("")}</ul>`;
    if (g.balls) return `<ul class="balls reveal">${g.balls.map(([f, n]) => `<li><img src="${dir}${f}.webp" alt="" loading="lazy" decoding="async"><span class="mono">${esc(n)}</span></li>`).join("")}</ul>`;
    if (g.notes) return `<ul class="notes">${g.notes.map(([q, a], k) => `<li class="reveal"><q class="hand">${esc(q)}</q><i data-doodle="arrow-right" style="--delay:.3s"></i><span>${esc(a)}</span></li>`).join("")}</ul>`;
    // a written block: { label, title, text }
    if (typeof g === "object" && !Array.isArray(g)) return `
      <div class="g-text reveal">
        <div><span class="mono">${esc(g.label || "")}</span>${g.title ? `<h3>${esc(g.title)}</h3>` : ""}</div>
        <p>${esc(g.text)}</p>
      </div>`;
    if (Array.isArray(g) && typeof g[0] === "object") return `<div class="row reveal">${g.map((x) => fig(x, "")).join("")}</div>`;
    if (Array.isArray(g)) return `<div class="row reveal">${g.map((s) => `<img src="${imgUrl(s)}" alt="${esc(p.name)} frame" loading="lazy" decoding="async">`).join("")}</div>`;
    if (g.startsWith("v:")) return !p.videosInGallery && p.vimeo.includes(g.slice(2)) ? "" : video(g.slice(2), false);
    return img(g);
  }).join("");

  document.getElementById("project").innerHTML = `
    <section class="p-head${p.compact ? " p-compact" : ""}">
      <div class="p-crumb mono"><a href="work.html" class="link-u" style="position:relative">← All projects</a><span>${n2(i + 1)} / ${n2(PROJECTS.length)}</span></div>
      <h1 class="p-title">${esc(p.name)}</h1>
      ${p.compact ? `<p class="p-line mono"><span>${p.year}</span><span>${esc(p.type)}</span><span>${esc(p.role)}</span><span class="hide-sm">${p.tools.map(esc).join(", ")}</span></p>` : `<dl class="p-meta mono">
        <div><dt>Year</dt><dd>${p.year}</dd></div>
        <div><dt>Type</dt><dd>${esc(p.type)}</dd></div>
        <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
        <div><dt>Tools</dt><dd>${p.tools.map(esc).join(", ")}</dd></div>
      </dl>`}
    </section>

    ${p.videosInGallery ? "" : `<section class="p-video${p.films ? " p-duo" : ""}" aria-label="Video">${!p.vimeo.length && p.teaser ? `<div class="vframe">${cornersSVG()}<div class="vframe-inner"><video class="loop" muted loop playsinline poster="${coverUrl(p.cover)}" data-src="${p.teaser}" aria-label="${esc(p.name)} teaser"></video></div></div>` : (p.vimeo.length ? p.vimeo : [null]).map((id, k) => video(id, k === 0, p.films?.[k])).join("")}</section>`}

    <section class="p-short${p.compact ? " p-compact" : ""}">
      <div class="p-short-head reveal">
        <span class="kicker hand">in short</span>
        <p class="p-lead">${esc(p.short || p.about[0])}</p>
      </div>
      ${p.points && !p.compact ? `<ul class="icards icards-${Math.min(p.points.length, 3)}">${p.points.map((pt, k) => `
        <li class="reveal" style="transition-delay:${k * 90}ms"><i data-doodle="${pt.icon}" style="--delay:${.15 + k * .2}s"></i><b>${esc(pt.label)}</b><span>${esc(pt.text)}</span></li>`).join("")}
      </ul>` : ""}
      <div class="p-foot reveal">
        ${p.credits ? `<p class="p-credits"><i data-doodle="users"></i><span>${esc(p.credits)}</span></p>` : ""}
        <details class="p-more">
          <summary><span class="hand">read the full story</span><i data-doodle="arrow-down"></i></summary>
          <div class="p-about">${p.about.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
        </details>
      </div>
    </section>

    ${gallery ? `<p class="gallery-label mono" id="process">${p.galleryLabel ? esc(p.galleryLabel) : p.videosInGallery ? "The films" : "Frames &amp; process"}</p><section class="gallery">${gallery}</section>` : ""}

    <a class="next" href="project.html?p=${next.slug}" data-cursor="Next">
      <div><span class="mono">Next project</span><span class="next-name">${esc(next.name)}</span></div>
      <img src="${thumbUrl(next)}" ${fallback(coverUrl(next.cover))} alt=""${next.coverPos ? ` style="object-position:${next.coverPos}"` : ""} loading="lazy">
    </a>`;

  // poster until the player is ready
  document.querySelectorAll(".p-video .vframe-inner").forEach((box) => {
    const player = box.querySelector("iframe"), poster = box.querySelector(".v-poster");
    if (!player || !poster) return;
    player.style.opacity = "0";
    player.style.transition = "opacity .6s";
    player.addEventListener("load", () => { player.style.opacity = "1"; setTimeout(() => poster.remove(), 700); });
  });

  // loops load and play only while they are on screen
  const loops = [...document.querySelectorAll("video.loop")];
  if (loops.length && !reduceMotion) {
    const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
      if (!isIntersecting) return v.pause();
      if (!v.src) { v.muted = true; v.src = v.dataset.src; }
      v.play().catch(() => {});
    }), { rootMargin: "120px 0px" });
    loops.forEach((v) => io.observe(v));
  }
  if (location.hash === "#process") {
    const jump = () => { if (!moved) document.getElementById("process")?.scrollIntoView(); };
    let moved = false;
    ["wheel", "touchstart", "keydown"].forEach((t) => addEventListener(t, () => (moved = true), { once: true, passive: true }));
    jump(); document.fonts?.ready.then(jump); addEventListener("load", jump); // again once fonts have settled the layout
  }

  // remember where we are so the grid can morph back
  sessionStorage.setItem("hb-last", p.slug);
  revealAll();
  hydrateDoodles();
})();

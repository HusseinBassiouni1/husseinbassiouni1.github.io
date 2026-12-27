/* Home: name build, viewfinder intro, cut-to-the-beat montage, tilt, reel. */
(() => {
  const frame = document.getElementById("frame");
  const screen = document.getElementById("screen");
  const hudTitle = document.getElementById("hud-title");
  const tcEl = document.getElementById("tc");
  const hud = frame.querySelector(".hud");
  const btn = frame.querySelector(".frame-btn");
  document.getElementById("count").textContent = `${PROJECTS.length} projects`;

  /* ---- selected work under the hero ---- */
  const featured = SITE.featured.map((s) => PROJECTS.find((p) => p.slug === s)).filter(Boolean);
  renderTiles(document.getElementById("featured"), featured, { eager: 0 });

  /* ---- brands slider: black logos, real colours on hover; two copies of the list loop seamlessly ---- */
  const marquee = document.getElementById("brands");
  if (marquee && SITE.brands) {
    const H = 58; // base logo height (px); wide logos get shorter, tall ones taller, so they all feel the same size
    const item = ([file, name, r], copy) => {
      const h = Math.min(H * 1.3, H / Math.pow(r, 0.42)), w = h * r;
      return `<li class="brand" style="--w:${w.toFixed(1)};--h:${h.toFixed(1)}">
        <img class="b-mono" src="img/brands/${file}-mono.svg" alt="${copy ? "" : name}" loading="lazy" decoding="async">
        <img class="b-col" src="img/brands/${file}.svg" alt="" loading="lazy" decoding="async"></li>`;
    };
    const list = (copy) => `<ul class="brand-list"${copy ? ' aria-hidden="true"' : ""}>${SITE.brands.map((b) => item(b, copy)).join("")}</ul>`;
    const track = marquee.querySelector(".marquee-track");
    track.innerHTML = list(false) + list(true);
    const setSpeed = () => track.style.setProperty("--dur", `${(track.scrollWidth / 2 / 60).toFixed(1)}s`); // ~60 px per second
    setSpeed(); addEventListener("resize", setSpeed);
  }
  revealAll(document.querySelector("body"));

  frame.insertAdjacentHTML("beforeend", cornersSVG());
  const corners = [...frame.querySelectorAll(".corners i")];

  /* ---- name, split into letters ---- */
  const nameEl = document.querySelector(".hero-name");
  nameEl.innerHTML = SITE.name.split(" ").map((w) =>
    `<span class="word" aria-hidden="true">${[...w].map((c) => `<span class="ch">${c}</span>`).join("")}</span>`).join(" ");
  const chars = [...nameEl.querySelectorAll(".ch")];

  /* ---- montage shots: each project's cover, plus a hand-picked `still` where one is set ---- */
  const shots = [];
  PROJECTS.forEach((p) => {
    shots.push({ src: thumbUrl(p, "reel"), full: coverUrl(p.cover), name: p.name });
    if (p.still) shots.push({ src: thumbUrl(p, "still"), full: imgUrl(p.still), name: p.name });
  });
  // interleave so the same project never cuts to itself
  const order = shots.filter((_, i) => i % 2 === 0).concat(shots.filter((_, i) => i % 2 === 1));
  const imgs = order.map((s) => {
    const im = new Image();
    im.alt = ""; im.decoding = "async"; im.dataset.name = s.name;
    im.addEventListener("error", () => { if (im.src !== new URL(s.full, location.href).href) im.src = s.full; }, { once: true });
    im.src = s.src;
    screen.appendChild(im);
    return im;
  });

  /* cut lengths in ms, like an edit on the beat */
  const BEAT = [1100, 550, 550, 1100, 370, 370, 370, 1650, 550, 550];
  let idx = -1, beat = 0, timer = null, playing = false;
  const cut = () => {
    const prev = imgs[idx];
    // skip shots that failed to load
    for (let k = 0; k < imgs.length; k++) {
      idx = (idx + 1) % imgs.length;
      if (imgs[idx].complete && imgs[idx].naturalWidth) break;
    }
    if (prev && prev !== imgs[idx]) prev.classList.remove("on");
    imgs[idx].classList.add("on");
    hudTitle.textContent = imgs[idx].dataset.name;
    timer = setTimeout(cut, reduceMotion ? 2600 : BEAT[beat++ % BEAT.length]);
  };
  const play = () => { if (!playing) { playing = true; cut(); } };
  const pause = () => { playing = false; clearTimeout(timer); };

  /* timecode HH:MM:SS:FF at 25 fps, runs while the montage plays */
  let tcStart = 0, tcPaused = 0, tcRunning = false;
  const pad = (n) => String(n).padStart(2, "0");
  (function tick(now) {
    if (tcRunning) {
      const f = Math.floor(((now - tcStart) / 1000) * 25);
      tcEl.textContent = `${pad(Math.floor(f / 90000))}:${pad(Math.floor(f / 1500) % 60)}:${pad(Math.floor(f / 25) % 60)}:${pad(f % 25)}`;
    }
    requestAnimationFrame(tick);
  })(performance.now());
  const tcGo = () => { tcStart = performance.now() - tcPaused; tcRunning = true; };
  const tcStop = () => { tcPaused = performance.now() - tcStart; tcRunning = false; };

  /* ---- intro ---- */
  const seen = sessionStorage.getItem("hb-intro");
  sessionStorage.setItem("hb-intro", "1");
  const k = reduceMotion ? 0 : seen ? 0.5 : 1; // faster on return visits

  const firstReady = new Promise((res) => {
    const first = imgs[0];
    if (first.complete) res(); else { first.onload = first.onerror = res; setTimeout(res, 1800); }
  });

  const heroIn = () => {
  hero.classList.add("go");
  chars.forEach((c, i) => c.animate(
    [{ transform: "translateY(105%)" }, { transform: "translateY(0)" }],
    { duration: 1000 * k || 1, delay: (150 + i * 32) * k, easing: EASE_OUT, fill: "forwards" }));

  hero.querySelectorAll(".hero-text .kicker, .hero-role, .hero-line, .hero-cta").forEach((el, i) => el.animate(
    [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
    { duration: 900 * k || 1, delay: (100 + i * 120) * k, easing: EASE_OUT, fill: "backwards" }));
  };
  const hero = document.querySelector(".hero2");
  onceInView([hero], heroIn, "0px 0px -22% 0px"); // the name builds itself when the visitor gets to it

  /* ---- the new projects: silent loops that play while they are on screen ---- */
  document.querySelectorAll(".site-header, .op-head, .film, .op-reel").forEach((el, i) => el.animate(
    [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
    { duration: 900 * k || 1, delay: (60 + i * 110) * k, easing: EASE_OUT, fill: "backwards" }));
  document.querySelectorAll(".film").forEach((film) => {
    const fp = PROJECTS.find((p) => p.slug === film.dataset.film);
    if (!fp) return;
    film.insertAdjacentHTML("beforeend", cornersSVG());
    const v = film.querySelector("video"), doors = [...film.querySelectorAll(".film-doors svg")];
    v.muted = true;
    if (!reduceMotion) {
      v.src = innerWidth < 760 || film.classList.contains("film-small") ? fp.teaserSmall : fp.teaser;
      v.addEventListener("playing", () => film.classList.add("playing"), { once: true });
      // One Door: each door lights up when the film goes through it
      if (fp.doors && doors.length) (function light() {
        if (!v.paused) { const now = fp.doors.filter((t) => v.currentTime >= t).length - 1; doors.forEach((d, i) => d.classList.toggle("on", i === now)); }
        requestAnimationFrame(light);
      })();
      let seen = false;
      const run = () => (seen && !document.hidden && !Reel.isOpen ? v.play().catch(() => {}) : v.pause());
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: .15 }).observe(film);
      document.addEventListener("visibilitychange", run);
    }
    film.addEventListener("click", (e) => {
      if (fp.vimeo.length !== 1 || e.metaKey || e.ctrlKey || e.shiftKey) return; // more than one film: its page shows them side by side
      e.preventDefault(); document.querySelectorAll(".film video").forEach((x) => x.pause());
      Reel.open({ from: film.querySelector(".film-screen"), poster: coverUrl(fp.cover), id: fp.vimeo[0], title: fp.name, closed: () => { location.href = `project.html?p=${fp.slug}#process`; } }); // after the film: how it was made
    });
  });

  /* ---- hero art: photo, doodles that float and follow the pointer a little ---- */
  const art = document.querySelector(".hero-art");
  const portrait = document.getElementById("portrait");
  portrait.insertAdjacentHTML("beforeend", cornersSVG());
  art.style.setProperty("--k", k);
  if (finePointer && !reduceMotion) {
    let px = 0, py = 0, cx = 0, cy = 0;
    addEventListener("pointermove", (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
    (function drift() {
      cx += (px - cx) * 0.07; cy += (py - cy) * 0.07;
      art.style.setProperty("--px", cx.toFixed(4)); art.style.setProperty("--py", cy.toFixed(4));
      requestAnimationFrame(drift);
    })();
  }

  /* ---- showreel viewfinder: builds itself when it scrolls into view ---- */
  const startReel = () => {
  // corners snap in from the centre of the frame, then settle into place
  corners.forEach((c, i) => {
    const sx = i === 0 || i === 3 ? 1 : -1, sy = i < 2 ? 1 : -1;
    c.animate(
      [{ transform: `translate(${sx * 46}vw, ${sy * 18}vw) scale(0)`, opacity: 0 },
       { transform: `translate(${sx * 2}vw, ${sy * 1}vw) scale(1)`, opacity: 1, offset: .6 },
       { transform: "translate(0, 0) scale(1)", opacity: 1 }],
      { duration: 1100 * k || 1, delay: (50 + i * 70) * k, easing: EASE_OUT, fill: "forwards" });
  });

  firstReady.then(() => {
    const open = screen.animate(
      [{ clipPath: "inset(50% 50% 50% 50% round 6px)" }, { clipPath: "inset(49.6% 0% 49.6% 0% round 6px)", offset: .45 }, { clipPath: "inset(0% 0% 0% 0% round 6px)" }],
      { duration: 1300 * k || 1, delay: 500 * k, easing: EASE_IO, fill: "forwards" });
    setTimeout(() => { play(); tcGo(); }, 750 * k);
    open.finished.then(() => {
      hud.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: "forwards" });
      frame.classList.add("ready");
    });
  });
  };
  onceInView([frame], startReel, "0px 0px -12% 0px");

  /* ---- tilt toward the pointer ---- */
  if (finePointer && !reduceMotion) {
    let tx = 0, ty = 0, rx = 0, ry = 0;
    addEventListener("pointermove", (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 7;
      ty = -(e.clientY / innerHeight - 0.5) * 6;
    }, { passive: true });
    (function loop() {
      const on = !Reel.isOpen;
      rx += ((on ? ty : 0) - rx) * 0.06; ry += ((on ? tx : 0) - ry) * 0.06;
      frame.style.transform = `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---- showreel ---- */
  const openReel = (e) => {
    const r = screen.getBoundingClientRect();
    const seen = frame.classList.contains("ready") && r.bottom > 0 && r.top < innerHeight;
    pause(); tcStop();
    Reel.open({ from: seen ? screen : e?.currentTarget, poster: imgs[idx]?.src || thumbUrl(PROJECTS[0], "reel"),
      closed: () => { if (frame.classList.contains("ready")) { play(); tcGo(); } } });
  };
  btn.addEventListener("click", openReel);

  // reel length under the play button, read from Vimeo (e.g. "0:52")
  fetch(`https://vimeo.com/api/oembed.json?url=https://vimeo.com/${SITE.showreelVimeo.replace(":", "/")}`)
    .then((r) => r.json())
    .then(({ duration: d }) => { if (d) document.querySelectorAll("[data-reel-length]").forEach((n) => (n.textContent = `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`)); })
    .catch(() => {});
  document.getElementById("reel-link").addEventListener("click", openReel);

  // stop cutting when the tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { pause(); tcStop(); } else if (!Reel.isOpen && frame.classList.contains("ready")) { play(); tcGo(); }
  });
})();

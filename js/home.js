/* Home: name build, viewfinder intro, cut-to-the-beat montage, tilt, reel. */
(() => {
  const frame = document.getElementById("frame");
  const screen = document.getElementById("screen");
  const hudTitle = document.getElementById("hud-title");
  const tcEl = document.getElementById("tc");
  const hud = frame.querySelector(".hud");
  const btn = frame.querySelector(".frame-btn");
  document.getElementById("count").textContent = `${String(PROJECTS.length).padStart(2, "0")} projects`;

  /* ---- selected work under the hero ---- */
  const featured = SITE.featured.map((s) => PROJECTS.find((p) => p.slug === s)).filter(Boolean);
  renderTiles(document.getElementById("featured"), featured, { eager: 0 });
  revealAll(document.querySelector(".featured .section-head"));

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

  chars.forEach((c, i) => c.animate(
    [{ transform: "translateY(105%)" }, { transform: "translateY(0)" }],
    { duration: 1000 * k || 1, delay: (150 + i * 32) * k, easing: EASE_OUT, fill: "forwards" }));

  document.querySelectorAll(".hero-role, .site-header, .home-links").forEach((el, i) => el.animate(
    [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
    { duration: 900 * k || 1, delay: (700 + i * 120) * k, easing: EASE_OUT, fill: "backwards" }));

  // corners snap in from the centre of the frame, then settle into place
  corners.forEach((c, i) => {
    const sx = i === 0 || i === 3 ? 1 : -1, sy = i < 2 ? 1 : -1;
    c.animate(
      [{ transform: `translate(${sx * 46}vw, ${sy * 18}vw) scale(0)`, opacity: 0 },
       { transform: `translate(${sx * 2}vw, ${sy * 1}vw) scale(1)`, opacity: 1, offset: .6 },
       { transform: "translate(0, 0) scale(1)", opacity: 1 }],
      { duration: 1100 * k || 1, delay: (450 + i * 70) * k, easing: EASE_OUT, fill: "forwards" });
  });

  firstReady.then(() => {
    const open = screen.animate(
      [{ clipPath: "inset(50% 50% 50% 50% round 6px)" }, { clipPath: "inset(49.6% 0% 49.6% 0% round 6px)", offset: .45 }, { clipPath: "inset(0% 0% 0% 0% round 6px)" }],
      { duration: 1300 * k || 1, delay: 1050 * k, easing: EASE_IO, fill: "forwards" });
    setTimeout(() => { play(); tcGo(); }, 1050 * k + 250 * k);
    open.finished.then(() => {
      hud.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: "forwards" });
      frame.classList.add("ready");
    });
  });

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
  const openReel = () => {
    pause(); tcStop();
    Reel.open({ from: screen, poster: imgs[idx]?.src, closed: () => { play(); tcGo(); } });
  };
  btn.addEventListener("click", openReel);

  // reel length under the play button, read from Vimeo (e.g. "0:52")
  fetch(`https://vimeo.com/api/oembed.json?url=https://vimeo.com/${SITE.showreelVimeo.replace(":", "/")}`)
    .then((r) => r.json())
    .then(({ duration: d }) => { if (d) document.getElementById("reel-length").textContent = `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`; })
    .catch(() => {});
  document.getElementById("reel-link").addEventListener("click", openReel);

  // stop cutting when the tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { pause(); tcStop(); } else if (!Reel.isOpen && frame.classList.contains("ready")) { play(); tcGo(); }
  });
})();

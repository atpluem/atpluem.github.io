'use strict';

(function () {
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG = 'http://www.w3.org/2000/svg';

  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- nav: progress bar + active section ---------- */
  const bar = $('[data-progress]');
  const navLinks = $$('[data-nav]');
  const sections = navLinks.map((a) => document.getElementById(a.dataset.nav)).filter(Boolean);

  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';

    const headerH = $('.site-header').offsetHeight;
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top - headerH - 40 <= 0) current = s.id; });
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) current = sections[sections.length - 1].id;
    navLinks.forEach((a) => {
      const on = a.dataset.nav === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // keep the active link visible in the horizontally scrolling nav on phones
  navLinks.forEach((a) => a.addEventListener('click', () => a.scrollIntoView({ block: 'nearest', inline: 'center' })));

  /* ---------- hero: two diagrams with autoplay ---------- */
  const hero = $('[data-hero]');
  if (hero) {
    const tabs = $$('[data-mode]', hero);
    const panels = { dev: $('[data-panel="dev"]', hero), de: $('[data-panel="de"]', hero) };
    const caption = $('[data-hero-caption]', hero);
    const autoLabel = $('[data-auto-label]', hero);
    const devNodes = $$('[data-dev]', hero);
    const deOut = $$('.node-out', hero);
    const deSrc = $$('[data-src-node]', hero);
    const state = { mode: 'dev', dev: 0, de: 0, hold: false };

    function render() {
      tabs.forEach((t) => {
        const on = t.dataset.mode === state.mode;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      // SVG elements have no .hidden property, so toggle the attribute itself
      panels.dev.toggleAttribute('hidden', state.mode !== 'dev');
      panels.de.toggleAttribute('hidden', state.mode !== 'de');
      if (state.mode === 'dev') {
        devNodes.forEach((n, i) => n.classList.toggle('is-on', i === state.dev));
        caption.textContent = devNodes[state.dev].dataset.caption;
      } else {
        const out = deOut[state.de];
        const src = out.dataset.srcOf;
        deOut.forEach((n, i) => n.classList.toggle('is-on', i === state.de));
        deSrc.forEach((n) => n.classList.toggle('is-on', n.dataset.srcNode === src));
        $$('[data-src]', panels.de).forEach((p) => p.classList.toggle('is-on', p.dataset.src === src));
        $$('[data-out]', panels.de).forEach((p) => p.classList.toggle('is-on', Number(p.dataset.out) === state.de));
        caption.textContent = out.dataset.caption;
      }
      autoLabel.textContent = reduceMotion ? 'hover or tap to explore'
        : state.hold ? 'paused · move away to resume' : 'auto-playing · hover to explore';
    }

    function hold(fn) { state.hold = true; fn(); render(); }

    // switching tabs keeps autoplay running inside the chosen tab
    tabs.forEach((t) => t.addEventListener('click', () => { state.mode = t.dataset.mode; state.dev = 0; state.de = 0; state.hold = false; render(); }));
    devNodes.forEach((n, i) => {
      const pick = () => hold(() => { state.mode = 'dev'; state.dev = i; });
      n.addEventListener('mouseenter', pick); n.addEventListener('focus', pick); n.addEventListener('click', pick);
    });
    $$('[data-de]', hero).forEach((n) => {
      const pick = () => hold(() => { state.mode = 'de'; state.de = Number(n.dataset.de); });
      n.addEventListener('mouseenter', pick); n.addEventListener('focus', pick); n.addEventListener('click', pick);
    });
    const release = () => { state.hold = false; render(); };
    hero.addEventListener('mouseleave', release);
    hero.addEventListener('focusout', (ev) => { if (!hero.contains(ev.relatedTarget)) release(); });

    if (!reduceMotion) {
      setInterval(() => {
        if (state.hold || document.hidden) return;
        if (state.mode === 'dev') state.dev = (state.dev + 1) % devNodes.length;
        else state.de = (state.de + 1) % deOut.length;
        render();
      }, 2400);
    }
    render();
  }

  /* ---------- timeline ---------- */
  const tlItems = $$('.tl-item');
  const tlPanel = $('[data-tl-panel]');
  function selectRole(item) {
    tlItems.forEach((it) => {
      const on = it === item;
      it.classList.toggle('is-on', on);
      $('.tl-btn', it).setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    if (tlPanel && item) tlPanel.innerHTML = $('.tl-body', item).innerHTML;
  }
  tlItems.forEach((it) => {
    const btn = $('.tl-btn', it);
    btn.addEventListener('click', () => selectRole(it));
    btn.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover)').matches && window.innerWidth > 860) selectRole(it); });
  });
  $$('[data-rfilter]').forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.rfilter;
    $$('[data-rfilter]').forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    let first = null;
    tlItems.forEach((it) => {
      const show = f === 'all' || it.dataset.kind === f;
      it.hidden = !show;
      if (show && !first) first = it;
    });
    selectRole(first);
  }));
  if (tlItems.length) selectRole(tlItems[0]);

  /* ---------- research pipeline stages ---------- */
  const stages = $$('[data-stage]');
  const stageName = $('[data-stage-name]');
  const stageDesc = $('[data-stage-desc]');
  stages.forEach((s) => {
    const pick = () => {
      stages.forEach((x) => x.classList.toggle('is-on', x === s));
      stageName.textContent = s.dataset.name;
      stageDesc.textContent = s.dataset.desc;
    };
    s.addEventListener('mouseenter', pick); s.addEventListener('focus', pick); s.addEventListener('click', pick);
  });

  /* ---------- stack layers ---------- */
  const layers = $$('[data-layer]');
  layers.forEach((l) => l.addEventListener('mouseenter', () => layers.forEach((x) => x.classList.toggle('is-on', x === l))));

  /* ---------- map-matching demo ---------- */
  const map = $('[data-map]');
  if (map) {
    const ROADS = [
      [[20, 330], [140, 300], [260, 250], [360, 230], [470, 170], [580, 110]],
      [[60, 50], [150, 130], [260, 250], [330, 330], [400, 390]],
      [[360, 230], [420, 300], [520, 330], [590, 345]],
      [[150, 130], [300, 105], [470, 170]]
    ];
    const RAW = [[48, 306], [95, 330], [132, 282], [180, 300], [214, 244], [262, 272], [300, 224], [352, 252], [398, 210], [436, 196], [486, 148], [532, 152], [566, 100]];
    const snap = (x, y, roads) => {
      let best = { d: Infinity, x: x, y: y };
      (roads || ROADS).forEach((r) => {
        for (let i = 0; i < r.length - 1; i++) {
          const [ax, ay] = r[i], [bx, by] = r[i + 1];
          const dx = bx - ax, dy = by - ay;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
          const px = ax + t * dx, py = ay + t * dy, d = Math.hypot(x - px, y - py);
          if (d < best.d) best = { d: d, x: px, y: py };
        }
      });
      return best;
    };
    const g = $('[data-points]', map);
    const pts = RAW.map(([x, y]) => {
      const c = document.createElementNS(SVG, 'circle');
      c.setAttribute('class', 'pt'); c.setAttribute('r', '6');
      c.setAttribute('cx', x); c.setAttribute('cy', y);
      g.appendChild(c);
      // the whole trace is matched to one consistent route (as an HMM would), not point by point
      return { c: c, raw: [x, y], snap: snap(x, y, [ROADS[0]]) };
    });
    function setMode(matched) {
      map.classList.toggle('is-matched', matched);
      pts.forEach((p) => {
        p.c.setAttribute('cx', matched ? p.snap.x : p.raw[0]);
        p.c.setAttribute('cy', matched ? p.snap.y : p.raw[1]);
        p.c.style.cx = (matched ? p.snap.x : p.raw[0]) + 'px';
        p.c.style.cy = (matched ? p.snap.y : p.raw[1]) + 'px';
      });
      $$('[data-demo]').forEach((b) => { const on = (b.dataset.demo === 'matched') === matched; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }
    $$('[data-demo]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.demo === 'matched')));

    const probe = $('[data-probe]', map);
    const line = $('[data-probe-line]', map), raw = $('[data-probe-raw]', map), sn = $('[data-probe-snap]', map), label = $('[data-probe-label]', map);
    map.addEventListener('pointermove', (ev) => {
      const r = map.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width * 600, y = (ev.clientY - r.top) / r.height * 400;
      const s = snap(x, y);
      probe.removeAttribute('hidden');
      line.setAttribute('x1', x); line.setAttribute('y1', y); line.setAttribute('x2', s.x); line.setAttribute('y2', s.y);
      raw.setAttribute('cx', x); raw.setAttribute('cy', y);
      sn.setAttribute('cx', s.x); sn.setAttribute('cy', s.y);
      label.setAttribute('x', Math.min(x + 12, 470)); label.setAttribute('y', Math.max(y - 14, 20));
      label.textContent = 'error ' + Math.round(s.d * 2) + ' m';
    });
    map.addEventListener('pointerleave', () => { probe.setAttribute('hidden', ''); });
    setMode(false);
  }

  /* ---------- projects: filter + show more ---------- */
  const cards = $$('.project');
  const pills = $$('[data-filter]');
  const more = $('[data-more]');
  const firstN = more ? Number(more.dataset.first) : 8;
  const proj = { filter: 'All', all: false };
  function renderProjects() {
    const match = cards.filter((c) => proj.filter === 'All' || c.dataset.cat === proj.filter);
    cards.forEach((c) => { c.hidden = true; });
    match.forEach((c, i) => { c.hidden = !proj.all && i >= firstN; });
    if (more) {
      more.hidden = match.length <= firstN;
      more.textContent = proj.all ? 'Show fewer' : 'Show all ' + match.length + ' projects';
    }
  }
  pills.forEach((p) => p.addEventListener('click', () => {
    proj.filter = p.dataset.filter;
    pills.forEach((x) => { const on = x === p; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    renderProjects();
  }));
  if (more) more.addEventListener('click', () => {
    proj.all = !proj.all;
    renderProjects();
    if (!proj.all) document.getElementById('work').scrollIntoView();
  });
  renderProjects();
})();

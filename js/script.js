/* Sharique Baig: interactions. No dependencies. */

// ── Mobile navigation ──
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

if (navToggle && navLinks) {
  const setMenu = (open, returnFocus) => {
    navLinks.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.textContent = open ? 'Close' : 'Menu';
    if (!open && returnFocus) navToggle.focus();
  };
  const isOpen = () => navLinks.classList.contains('open');
  navToggle.addEventListener('click', () => setMenu(!isOpen()));
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  // Escape or a tap anywhere outside the header closes it
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) setMenu(false, true); });
  document.addEventListener('pointerdown', e => {
    if (isOpen() && !e.target.closest('.site-header')) setMenu(false);
  });
}

// ── Active section link (home page) ──
const sections = document.querySelectorAll('main section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
if (sections.length && navAnchors.length && 'IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(s => spy.observe(s));
}

// ── Case file accordion (projects page) ──
const casePanels = document.querySelectorAll('.case-panel');

casePanels.forEach(panel => {
  const header = panel.querySelector('.accordion-toggle');
  if (!header) return;
  header.setAttribute('role', 'button');
  header.setAttribute('tabindex', '0');
  header.setAttribute('aria-expanded', String(panel.classList.contains('active')));

  const toggle = () => {
    const wasActive = panel.classList.contains('active');
    const before = header.getBoundingClientRect().top;
    casePanels.forEach(p => {
      p.classList.remove('active');
      const h = p.querySelector('.accordion-toggle');
      if (h) h.setAttribute('aria-expanded', 'false');
    });
    if (!wasActive) {
      panel.classList.add('active');
      header.setAttribute('aria-expanded', 'true');
    }
    // Keep the tapped header under the finger when a panel above it collapses
    // (a no-op where the browser's own scroll anchoring already did this)
    const shift = header.getBoundingClientRect().top - before;
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
  };
  header.addEventListener('click', toggle);
  header.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
});

// Deep links: projects.html?tab=caseN
const tabParam = new URLSearchParams(window.location.search).get('tab');
if (tabParam) {
  const target = document.getElementById(tabParam);
  if (target && target.classList.contains('case-panel')) {
    casePanels.forEach(p => p.classList.remove('active'));
    target.classList.add('active');
    const h = target.querySelector('.accordion-toggle');
    if (h) h.setAttribute('aria-expanded', 'true');
    setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
  }
}

// ── Case file filters ──
// A case can belong to several kinds: data-kind="build ai". ?kind=ai in the address picks one on load.
const filters = document.querySelectorAll('.filter');
filters.forEach(btn => {
  btn.addEventListener('click', () => {
    const kind = btn.dataset.kind;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    const row = btn.parentElement; // on phones the row scrolls sideways: bring the choice into view
    row.scrollLeft = btn.offsetLeft - row.offsetLeft - (row.clientWidth - btn.offsetWidth) / 2;
    casePanels.forEach(p => { p.hidden = kind !== 'all' && !p.dataset.kind.split(' ').includes(kind); });
  });
});
const kindParam = new URLSearchParams(window.location.search).get('kind');
if (kindParam) [...filters].find(b => b.dataset.kind === kindParam)?.click();

// ── Shared by home.js and hire.js ──
// Slides the dark label of a segmented control to option n
function slideSeg(seg, n, ms) {
  const buttons = [...seg.querySelectorAll('button')], w = 100 / buttons.length;
  const on = seg.querySelector('.seg-on');
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  on.style.transition = ms ? `clip-path ${ms}ms cubic-bezier(0.77, 0, 0.175, 1)` : '';
  on.style.clipPath = `inset(3px calc(${w * (buttons.length - 1 - n)}% + 3px) 3px calc(${w * n}% + 3px) round 1px)`;
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ── Three fields of work: side by side on wide screens, tabs on phones ──
const tracks = document.getElementById('tracks'), trackSeg = document.getElementById('trackSeg');
function showField(kind, ms) {
  const n = tracks ? [...trackSeg.querySelectorAll('button')].findIndex(b => b.dataset.kind === kind) : -1;
  if (n < 0) return;
  slideSeg(trackSeg, n, ms);
  tracks.querySelectorAll('.track').forEach((t, i) => t.classList.toggle('on', i === n));
}
if (tracks) {
  trackSeg.querySelectorAll('button').forEach(b => b.addEventListener('click', e => {
    const instant = calm.matches || e.detail === 0;
    tracks.classList.toggle('used', !instant);
    showField(b.dataset.kind, instant ? 0 : 260);
  }));
  showField('test', 0);
  if (calm.matches || !('IntersectionObserver' in window)) tracks.classList.add('play');
  else {
    const seen = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { tracks.classList.add('play'); seen.disconnect(); }
    }, { threshold: 0.2 });
    seen.observe(tracks);
  }
}

// ── Copy email ──
const copyBtn = document.getElementById('copyEmail');
const copyNote = document.getElementById('copyNote');
const emailAddress = 'shariquebaig0@gmail.com';

if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(emailAddress).then(() => {
      if (copyNote) {
        copyNote.textContent = 'Copied';
        setTimeout(() => { copyNote.textContent = ''; }, 2000);
      }
    }).catch(() => {
      if (copyNote) copyNote.textContent = emailAddress;
    });
  });
}

// ── Motion (content stays visible without JS or with reduced motion) ──
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress line under the header
  const header = document.querySelector('.site-header');
  if (header && !reduce) {
    const bar = document.createElement('div');
    bar.className = 'progress';
    bar.setAttribute('aria-hidden', 'true');
    header.appendChild(bar);
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ')';
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  if (reduce || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.sec, [data-reveal]').forEach(el => el.classList.add('in'));
    return;
  }

  // Elements that rise into place, staggered within their group.
  // On phones people scroll fast and constantly, so only section heads rise;
  // row-by-row reveals there leave blank space after a flick or an anchor jump.
  const phoneReveal = window.matchMedia('(max-width: 640px)').matches;
  const groups = phoneReveal ? ['.sec-head', '.page-head > .container > *'] : [
    '.sec-head', '.halves .half', '.bridge', '.figures > div',
    '.ledger tbody tr', '.xp-row', '.step', '.creds .cred',
    '.page-head > .container > *', '.case-panel', '.contact .container > *'
  ];
  groups.forEach(sel => {
    const seen = new Map();
    document.querySelectorAll(sel).forEach(el => {
      el.setAttribute('data-reveal', '');
      const p = el.parentElement;
      const i = seen.get(p) || 0;
      seen.set(p, i + 1);
      el.style.setProperty('--d', Math.min(i, 4) * 60 + 'ms');
    });
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
      if (entry.target.classList.contains('figures')) countUp(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll('.sec, [data-reveal]').forEach(el => io.observe(el));

  // Panels revealed later by the case filter should not stay hidden
  document.querySelectorAll('.filter').forEach(btn =>
    btn.addEventListener('click', () => document.querySelectorAll('.case-panel').forEach(p => p.classList.add('in'))));

  // Figures count up once
  const figs = document.querySelector('.figures');
  if (figs) {
    const fio = new IntersectionObserver(es => {
      if (es[0].isIntersecting) { countUp(figs); fio.disconnect(); }
    }, { threshold: 0.6 });
    fio.observe(figs);
  }
  function countUp(root) {
    if (root.dataset.counted) return;
    root.dataset.counted = '1';
    root.querySelectorAll('b').forEach(b => {
      const m = b.textContent.match(/^(\d+)(.*)$/);
      if (!m) return;
      const end = parseInt(m[1], 10), suffix = m[2], t0 = performance.now(), dur = 1300;
      const tick = now => {
        const k = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4);
        b.textContent = Math.round(end * e) + suffix;
        if (k < 1) requestAnimationFrame(tick);
      };
      b.textContent = '0' + suffix;
      requestAnimationFrame(tick);
    });
  }
})();


// ── Findings window (hero): rotates on desktop, swipeable row on phones ──
(function () {
  const sheet = document.getElementById('findingSheet');
  if (!sheet) return;
  const slides = [...sheet.querySelectorAll('.slide')];
  const dots = [...document.querySelectorAll('.sheet-dots .dot')];
  const bar = sheet.querySelector('.sheet-progress');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = window.matchMedia('(max-width: 640px)');
  const DWELL = 8000;
  let i = 0, timer = null, remaining = DWELL, startedAt = 0, paused = false;

  function setDots(n) { dots.forEach((d, k) => d.setAttribute('aria-current', String(k === n))); }

  function show(n) {
    i = (n + slides.length) % slides.length;
    if (phone.matches) {
      const pad = parseFloat(getComputedStyle(sheet).paddingLeft) || 0;
      sheet.scrollTo({ left: slides[i].offsetLeft - pad, behavior: 'smooth' });
      setDots(i);
      return;
    }
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.setAttribute('aria-hidden', String(k !== i));
    });
    setDots(i);
    restartBar();
  }
  function restartBar() {
    if (!bar || reduce || phone.matches) return;
    bar.classList.remove('run', 'paused');
    void bar.offsetWidth;
    bar.style.setProperty('--dwell', DWELL + 'ms');
    bar.classList.add('run');
    if (paused) bar.classList.add('paused');
  }
  function arm(ms) {
    clearTimeout(timer);
    remaining = ms;
    if (reduce || paused || phone.matches) return;
    startedAt = performance.now();
    timer = setTimeout(() => { show(i + 1); arm(DWELL); }, ms);
  }
  function pause() {
    if (paused || reduce || phone.matches) return;
    paused = true;
    clearTimeout(timer);
    remaining = Math.max(remaining - (performance.now() - startedAt), 0);
    if (bar) bar.classList.add('paused');
  }
  function resume() {
    if (!paused || reduce || phone.matches) return;
    paused = false;
    if (bar) bar.classList.remove('paused');
    arm(remaining);
  }

  function applyMode() {
    clearTimeout(timer);
    paused = false;
    if (phone.matches) {
      slides.forEach(s => { s.classList.add('is-active'); s.removeAttribute('aria-hidden'); });
      sheet.scrollLeft = 0; i = 0; setDots(0);
    } else {
      show(0); arm(DWELL);
    }
  }

  dots.forEach((d, k) => d.addEventListener('click', () => { show(k); arm(DWELL); }));
  sheet.addEventListener('scroll', () => {
    if (!phone.matches || slides.length < 2) return;
    const step = slides[1].offsetLeft - slides[0].offsetLeft;
    i = Math.max(0, Math.min(slides.length - 1, Math.round(sheet.scrollLeft / step)));
    setDots(i);
  }, { passive: true });

  const wrap = sheet.parentElement;
  wrap.addEventListener('mouseenter', pause);
  wrap.addEventListener('mouseleave', resume);
  wrap.addEventListener('focusin', pause);
  wrap.addEventListener('focusout', resume);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()));
  phone.addEventListener('change', applyMode);

  slides.forEach((s, k) => s.setAttribute('aria-hidden', String(k !== 0)));
  applyMode();
})();

// ── Blind spots: hover (mouse) or tap the button to see what one half alone misses ──
(function () {
  const wrap = document.getElementById('halves');
  if (!wrap) return;
  const halves = [...wrap.querySelectorAll('.half')];
  const phone = window.matchMedia('(max-width: 640px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let leaveTimer = null;

  function setActive(half) {
    halves.forEach(h => {
      const on = h === half;
      h.classList.toggle('show-blind', on);
      h.querySelector('.blind').setAttribute('aria-hidden', String(!on));
      h.querySelector('.blind-toggle').setAttribute('aria-expanded', String(on));
    });
    if (half) wrap.dataset.active = half.dataset.half; else delete wrap.dataset.active;
  }

  halves.forEach(h => {
    h.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(leaveTimer);
      setActive(h);
    });
    h.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse') return;
      leaveTimer = setTimeout(() => setActive(null), 120);
    });
    h.querySelector('.blind-toggle').addEventListener('click', () => {
      const opening = !h.classList.contains('show-blind');
      setActive(opening ? h : null);
      // On phones the panel opens below the card: bring it into view
      if (opening && phone.matches) {
        requestAnimationFrame(() => h.querySelector('.blind').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }));
      }
    });
    h.querySelector('.blind-close').addEventListener('click', () => {
      setActive(null);
      h.querySelector('.blind-toggle').focus();
    });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setActive(null); });
})();

// ── Process steps light up in order while the section is on screen ──
(function () {
  const list = document.querySelector('.steps');
  if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const steps = [...list.querySelectorAll('.step')];
  const DWELL = 2600, HOLD = 2600;
  const phone = window.matchMedia('(max-width: 640px)');
  list.style.setProperty('--dwell', DWELL + 'ms');
  let i = -1, timer = null, remaining = 0, startedAt = 0, paused = false, visible = false;

  function clearAll() { steps.forEach(s => s.classList.remove('on', 'done')); }
  function advance() {
    if (i >= 0) { steps[i].classList.remove('on'); steps[i].classList.add('done'); }
    i += 1;
    if (i >= steps.length) {          // all done: on phones stop here; elsewhere hold, then start over
      if (phone.matches) { clearTimeout(timer); next = () => {}; remaining = 0; return; }
      i = -1;
      arm(HOLD, () => { clearAll(); advance(); });
      return;
    }
    steps[i].classList.add('on');
    arm(DWELL, advance);
  }
  function arm(ms, fn) {
    clearTimeout(timer);
    remaining = ms; startedAt = performance.now(); next = fn;
    if (!paused && visible) timer = setTimeout(fn, ms);
  }
  let next = advance;
  function pause() {
    if (paused) return;
    paused = true; clearTimeout(timer);
    remaining = Math.max(remaining - (performance.now() - startedAt), 0);
    list.classList.add('paused');
  }
  function resume() {
    if (!paused) return;
    paused = false; list.classList.remove('paused');
    if (visible) { startedAt = performance.now(); timer = setTimeout(next, remaining); }
  }

  new IntersectionObserver(es => {
    const now = es[0].isIntersecting;
    if (now && !visible) {
      visible = true;
      if (i === -1 && !steps.some(s => s.classList.contains('on'))) { clearAll(); list.classList.add('playing'); advance(); }
      else if (!paused) { startedAt = performance.now(); timer = setTimeout(next, remaining); }
    } else if (!now && visible) {
      visible = false;
      clearTimeout(timer);
      remaining = Math.max(remaining - (performance.now() - startedAt), 0);
      list.classList.add('paused');
    }
    if (now) list.classList.remove('paused');
  }, { threshold: 0, rootMargin: '-25% 0px -25% 0px' }).observe(list);

})();


// ── Phone extras: Break/Build tabs, expandable engagements, bottom action bar ──
(function () {
  const phone = window.matchMedia('(max-width: 640px)');

  // Break / Build tabs
  const halves = document.getElementById('halves');
  const tabs = document.querySelectorAll('.halves-tabs button');
  if (halves && tabs.length) {
    halves.dataset.tab = 'break';
    tabs.forEach(t => t.addEventListener('click', () => {
      halves.dataset.tab = t.dataset.tab;
      tabs.forEach(b => b.setAttribute('aria-pressed', String(b === t)));
      // a panel left open on the other half should not linger
      halves.querySelectorAll('.half.show-blind').forEach(h => h.classList.remove('show-blind'));
      delete halves.dataset.active;
    }));
  }

  // Engagement rows expand on tap (phone only; desktop shows everything).
  // They are buttons only while the phone layout is active.
  const rows = [...document.querySelectorAll('#engagements .ledger tbody tr')];
  const syncRows = () => rows.forEach(tr => {
    if (phone.matches) {
      tr.setAttribute('role', 'button');
      tr.setAttribute('tabindex', '0');
      tr.setAttribute('aria-expanded', String(tr.classList.contains('open')));
    } else {
      tr.classList.remove('open');
      ['role', 'tabindex', 'aria-expanded'].forEach(a => tr.removeAttribute(a));
    }
  });
  rows.forEach(tr => {
    const toggle = () => { if (phone.matches) { tr.classList.toggle('open'); tr.setAttribute('aria-expanded', String(tr.classList.contains('open'))); } };
    tr.addEventListener('click', toggle);
    tr.addEventListener('keydown', e => { if (phone.matches && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); } });
  });
  syncRows();
  phone.addEventListener('change', syncRows);

  // Bottom action bar
  const onHire = /\/hire(\.html)?$/.test(location.pathname);
  const up = /\/case-studies\//.test(location.pathname) ? '../' : ''; // case studies sit one folder down
  const dock = document.createElement('nav');
  dock.className = 'dock hide';
  dock.setAttribute('aria-label', 'Quick actions');
  dock.innerHTML = `<a href="${up}index.html#demos">Live demos</a>` +
    (onHire ? '<a class="primary" href="mailto:shariquebaig0@gmail.com?subject=CV%20request">Ask for my CV</a>'
      : '<a class="primary" href="https://calendly.com/shariquebaig/new-meeting" target="_blank" rel="noopener">Book a call</a>');
  document.body.appendChild(dock);

  const blockers = new Set();
  function sync() { dock.classList.toggle('hide', blockers.size > 0); }
  function watch(el, key, showWhenVisible) {
    if (!el || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(es => {
      const visible = es[0].isIntersecting;
      if (visible === showWhenVisible) blockers.add(key); else blockers.delete(key);
      sync();
    }).observe(el);
  }
  // hidden while the hero buttons or the contact section are already on screen
  watch(document.querySelector('.hero-actions'), 'hero', true);
  watch(document.getElementById('contact'), 'contact', true);
  const nav = document.getElementById('navLinks');
  if (nav) new MutationObserver(() => { if (nav.classList.contains('open')) blockers.add('menu'); else blockers.delete('menu'); sync(); })
    .observe(nav, { attributes: true, attributeFilter: ['class'] });
  if (!document.querySelector('.hero-actions')) { /* projects page: show immediately */ sync(); }
})();

// ── Infinite loops (logo marquee, tool and vulnerability belts) pause while off screen ──
(function () {
  const loops = document.querySelectorAll('.logo-marquee, .belt');
  if (!loops.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.target.classList.toggle('paused', !e.isIntersecting));
  }, { rootMargin: '100px 0px' });
  loops.forEach(el => io.observe(el));
})();

// ── Long pages on phones (body.fold): each detail is a heading that opens on tap; the first in a list starts open ──
(function () {
  if (!document.body.classList.contains('fold')) return;
  const phone = window.matchMedia('(max-width: 640px)');
  const items = [...document.querySelectorAll('.fold .finding-item')];
  const setOpen = (it, open) => { it.classList.toggle('open', open); it.querySelector('h4').setAttribute('aria-expanded', String(open)); };
  const sync = () => items.forEach(it => {
    const h = it.querySelector('h4');
    if (phone.matches) {
      h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0');
      setOpen(it, it.classList.contains('open') || it === it.parentElement.firstElementChild);
    } else ['role', 'tabindex', 'aria-expanded'].forEach(a => h.removeAttribute(a));
  });
  items.forEach(it => {
    const toggle = () => { if (phone.matches) setOpen(it, !it.classList.contains('open')); };
    it.addEventListener('click', e => { if (!e.target.closest('a, p')) toggle(); });
    it.querySelector('h4').addEventListener('keydown', e => { if (phone.matches && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); } });
  });
  sync();
  phone.addEventListener('change', sync);
})();

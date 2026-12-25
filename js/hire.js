/* Employers page: role card, work list, proof figures and the three fields. Uses slideSeg and calm from script.js. */
(function () {
  const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const still = e => calm.matches || e.detail === 0; // key presses and reduced motion switch at once

  // ── Role card ──
  const fit = document.getElementById('fit');
  const roles = [...fit.querySelectorAll('.seg button')];
  const panels = [...fit.querySelectorAll('.fit-panel')];
  const names = { test: 'security role', ai: 'AI role', build: 'software role' };
  function role(kind, ms) {
    const n = roles.findIndex(b => b.dataset.kind === kind);
    if (n < 0) return;
    slideSeg(fit.querySelector('.seg'), n, ms);
    panels.forEach((p, i) => p.classList.toggle('on', i === n));
    field(kind, 0); // same field in the phone tabs further down
    // The CV request says which role it is about
    document.querySelectorAll('a[href*="subject=CV"]').forEach(a => {
      a.href = 'mailto:shariquebaig0@gmail.com?subject=' + encodeURIComponent('CV request, ' + names[kind]);
    });
  }
  roles.forEach(b => b.addEventListener('click', e => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    fit.classList.add('used');
    fit.classList.toggle('instant', still(e));
    role(b.dataset.kind, still(e) ? 0 : 260);
  }));

  // ── Work list: rows that stay glide to their new place, new ones fade in ──
  const seg = document.getElementById('workSeg');
  const kinds = [...seg.querySelectorAll('button')];
  const rows = [...document.querySelectorAll('#work tbody tr')];
  const showAll = document.getElementById('showAll');
  let kind = 'all', all = false;
  const wanted = r => (kind === 'all' ? all || !r.classList.contains('more-row') : r.dataset.kind.split(' ').includes(kind));

  function list(ms) {
    const before = new Map(rows.filter(r => !r.hidden).map(r => [r, r.getBoundingClientRect().top]));
    rows.forEach(r => { r.getAnimations().forEach(a => a.cancel()); r.classList.add('in'); r.hidden = !wanted(r); });
    showAll.hidden = kind !== 'all';
    if (!ms) return;
    let fresh = 0;
    rows.filter(r => !r.hidden).forEach(r => {
      if (before.has(r)) {
        const dy = before.get(r) - r.getBoundingClientRect().top;
        if (dy) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: ms, easing: OUT });
      } else {
        r.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
          { duration: 220, delay: 60 + Math.min(fresh++, 4) * 35, easing: OUT, fill: 'backwards' });
      }
    });
  }
  function pick(k, ms) {
    const n = kinds.findIndex(b => b.dataset.kind === k);
    if (n < 0) return;
    kind = k;
    slideSeg(seg, n, ms);
    list(ms);
  }
  kinds.forEach(b => b.addEventListener('click', e => { if (b.dataset.kind !== kind) pick(b.dataset.kind, still(e) ? 0 : 280); }));
  showAll.addEventListener('click', e => {
    all = !all;
    showAll.setAttribute('aria-expanded', String(all));
    showAll.textContent = all ? 'Show fewer' : 'Show all 12 projects';
    list(still(e) ? 0 : 280);
  });
  fit.querySelectorAll('.fit-go').forEach(a => a.addEventListener('click', () => pick(a.dataset.kind, 0)));


  // ── Three fields: side by side on wide screens, tabs on phones ──
  const tracks = document.getElementById('tracks'), trackSeg = document.getElementById('trackSeg');
  const tabs = [...trackSeg.querySelectorAll('button')];
  function field(kind, ms) {
    const n = tabs.findIndex(b => b.dataset.kind === kind);
    if (n < 0) return;
    slideSeg(trackSeg, n, ms);
    tracks.querySelectorAll('.track').forEach((t, i) => t.classList.toggle('on', i === n));
  }
  tabs.forEach(b => b.addEventListener('click', e => {
    tracks.classList.toggle('used', !still(e));
    field(b.dataset.kind, still(e) ? 0 : 260);
  }));

  list(0);
  slideSeg(seg, 0);
  role('test', 0);
  const asked = new URLSearchParams(location.search).get('kind'); // hire.html?kind=ai opens on that role
  if (names[asked]) { role(asked, 0); pick(asked, 0); }

  // ── Phones: long lists become compact rows that open on tap ──
  const phone = matchMedia('(max-width: 640px)');
  const taps = [...document.querySelectorAll('#work tbody tr, #recognition .cred')].map(item => ({
    item, head: item.querySelector('.row-a') || item.querySelector('h3')
  }));
  const setOpen = (t, open) => { t.item.classList.toggle('open', open); t.head.setAttribute('aria-expanded', String(open)); };
  const syncTaps = () => taps.forEach(t => {
    if (phone.matches) {
      t.head.setAttribute('role', 'button'); t.head.setAttribute('tabindex', '0');
      setOpen(t, t.item.classList.contains('open'));
    } else ['role', 'tabindex', 'aria-expanded'].forEach(a => t.head.removeAttribute(a));
  });
  taps.forEach(t => {
    const toggle = () => setOpen(t, !t.item.classList.contains('open'));
    t.item.addEventListener('click', e => {
      if (!phone.matches) return;
      const link = e.target.closest('a');
      if (link && link !== t.head) return; // links inside the opened details work as links
      e.preventDefault();
      toggle();
    });
    t.head.addEventListener('keydown', e => {
      if (phone.matches && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(); }
    });
  });
  // The first row of each list starts open, to show that rows open
  document.querySelectorAll('#work tbody tr:first-child, #recognition .cred:first-child').forEach(i => i.classList.add('open'));
  syncTaps();
  phone.addEventListener('change', syncTaps);

  // ── Figures and fields play once, when they come into view ──
  const plays = [...document.querySelectorAll('.fig, #tracks')];
  if (calm.matches || !('IntersectionObserver' in window)) { plays.forEach(p => p.classList.add('play')); return; }
  let last = 0;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    // Neighbours seen together start one after another, so each can be read
    const now = performance.now(), at = Math.max(now, last + 260);
    last = at;
    setTimeout(() => e.target.classList.add('play'), at - now);
  }), { threshold: 0.35 });
  plays.forEach(p => io.observe(p));
})();

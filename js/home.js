/* "Both sides" wipe: MedAssist as built (light) against MedAssist as broken into (ink).
   Three stops: 0 = built, 1 = both, 2 = broken into. `at` is the edge in px along the wipe axis. */
(function () {
  const root = document.getElementById('xray');
  if (!root) return;
  const stage = root.querySelector('.stage');
  const wipe = root.querySelector('.wipe');
  const broken = root.querySelector('.broken');
  const divider = root.querySelector('.divider');
  const grip = divider.querySelector('i');
  const segOn = root.querySelector('.seg-on');
  const buttons = [...root.querySelectorAll('.seg button')];
  const phone = matchMedia('(max-width: 720px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
  let stop = 1, at = 0, intro = 0, touched = false;

  const size = () => (phone.matches ? stage.clientHeight : stage.clientWidth);
  // Ink covers everything after the edge, so "built" sits at the far end
  const edge = n => {
    if (n === 0) return size();
    if (n === 2) return 0;
    return phone.matches ? root.querySelector('.b-chat').offsetHeight : stage.clientWidth / 2;
  };

  function paint(px, ms, ease) {
    const t = ms && !reduce.matches ? ms + 'ms ' + ease : '';
    const slide = v => (phone.matches ? `translateY(${v}px)` : `translateX(${v}px)`);
    [wipe, broken, divider].forEach(el => { el.style.transition = t && 'transform ' + t; });
    segOn.style.transition = t && 'clip-path ' + t;
    wipe.style.transform = divider.style.transform = slide(px);
    broken.style.transform = slide(-px);
    at = px;
  }

  function mark(n) {
    stop = n;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    const w = 100 / 3;
    segOn.style.clipPath = `inset(3px calc(${w * (2 - n)}% + 3px) 3px calc(${w * n}% + 3px) round 1px)`;
  }

  function go(n, ms, ease) {
    paint(edge(n), ms, ease);
    mark(n);
  }

  buttons.forEach((b, n) => b.addEventListener('click', e => {
    clearTimeout(intro); intro = 0; touched = true;
    // Longer trips get more time. A key press (detail 0) switches at once.
    const far = Math.abs(edge(n) - at) / size();
    go(n, e.detail === 0 ? 0 : 280 + far * 240, IN_OUT);
  }));

  // Drag: follows the pointer 1:1, then settles on a stop so no text is left cut in half
  grip.addEventListener('pointerdown', e => {
    if (e.button || root.classList.contains('dragging')) return;
    clearTimeout(intro); intro = 0; touched = true;
    const box = stage.getBoundingClientRect();
    const now = new DOMMatrix(getComputedStyle(divider).transform).m41; // pick up a moving handle where it is
    const off = e.clientX - box.left - now;
    let lastX = e.clientX, lastT = e.timeStamp, speed = 0;
    grip.setPointerCapture(e.pointerId);
    root.classList.add('dragging');
    paint(now);

    const move = ev => {
      if (ev.pointerId !== e.pointerId) return;
      const dt = ev.timeStamp - lastT;
      if (dt > 0) speed = 0.6 * ((ev.clientX - lastX) / dt) + 0.4 * speed;
      lastX = ev.clientX; lastT = ev.timeStamp;
      paint(Math.max(0, Math.min(size(), ev.clientX - box.left - off)));
    };
    const end = ev => {
      if (ev.pointerId !== e.pointerId) return;
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', end);
      grip.removeEventListener('pointercancel', end);
      root.classList.remove('dragging');
      const aim = at + (ev.timeStamp - lastT < 80 ? speed * 180 : 0); // where the flick was heading
      const n = [0, 1, 2].reduce((a, b) => (Math.abs(edge(b) - aim) < Math.abs(edge(a) - aim) ? b : a));
      go(n, 320, OUT);
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);
  });

  new ResizeObserver(() => { if (!root.classList.contains('dragging') && !intro) go(stop); }).observe(stage);

  // First time on screen: show the finished app, then open it up once
  if (reduce.matches || !('IntersectionObserver' in window)) { go(1); return; }
  go(0);
  const seen = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    seen.disconnect();
    if (!touched) intro = setTimeout(() => { intro = 0; go(1, 900, IN_OUT); }, 350);
  }, { threshold: phone.matches ? 0.3 : 0.55 });
  seen.observe(stage);
})();

// The shared phone bar links to index.html#demos; on this page, scroll there without reloading
const demoLink = document.querySelector('.dock a[href$="index.html#demos"]');
if (demoLink && document.getElementById('demos')) demoLink.setAttribute('href', '#demos');


// ── Pickers (services on the home page, findings on the security page): hover or click on desktop, accordion on phones ──
(function () {
  document.querySelectorAll('.svcs').forEach(root => {
  const items = [...root.querySelectorAll('.svc')], mark = root.querySelector('.svc-mark');
  const phone = matchMedia('(max-width: 720px)');
  let wait = 0;
  const pick = n => {
    root.classList.add('used');
    items.forEach((it, i) => {
      it.classList.toggle('on', i === n);
      it.querySelector('button').setAttribute('aria-expanded', String(i === n));
    });
    if (n >= 0) mark.style.transform = `translateY(${n * 100}%)`;
  };
  items.forEach((it, i) => {
    const tab = it.querySelector('button');
    const isOn = () => it.classList.contains('on');
    tab.addEventListener('click', () => { clearTimeout(wait); if (!isOn()) pick(i); else if (phone.matches) pick(-1); });
    // A short pause, so crossing the list on the way elsewhere does not flip through it
    tab.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || phone.matches) return;
      clearTimeout(wait);
      wait = setTimeout(() => { if (!isOn()) pick(i); }, 70);
    });
    tab.addEventListener('pointerleave', () => clearTimeout(wait));
  });
  phone.addEventListener('change', () => { if (!items.some(i => i.classList.contains('on'))) pick(0); });
  });
})();

// ── Process: security test or AI build, on the same six steps ──
(function () {
  const seg = document.getElementById('procSeg'), list = document.querySelector('.steps');
  if (!seg || !list) return;
  let timer = 0;
  seg.querySelectorAll('button').forEach((b, n) => b.addEventListener('click', e => {
    const instant = calm.matches || e.detail === 0;
    slideSeg(seg, n, instant ? 0 : 280);
    clearTimeout(timer);
    const swap = () => { list.dataset.mode = n ? 'ai' : 'security'; list.classList.remove('swap'); };
    if (instant) { swap(); return; }
    list.classList.add('swap');
    timer = setTimeout(swap, 160);
  }));
})();

// ── Pentest agent: a simulated run that re-tunes to the target and waits for approval ──
(function () {
  const root = document.getElementById('run');
  if (!root) return;
  const map = root.querySelector('.run-map'), link = root.querySelector('.run-link'), path = link.querySelector('path');
  const say = root.querySelector('.run-foot p'), roles = root.querySelector('.run-roles'), seg = root.querySelector('.seg');
  const loop = document.querySelector('.loop'), stages = [...loop.children];
  // weak: [module, endpoint, what is wrong]. The two together make the attack path.
  const targets = [
    { roles: 'Patient, doctor, admin',
      mods: [['Records', ['GET /patients/:id', 'POST /notes', 'GET /lab-results']], ['Bookings', ['GET /slots', 'POST /bookings', 'DELETE /bookings/:id']], ['Billing', ['GET /invoices', 'POST /refunds', 'GET /reports']]],
      weak: [[2, 0, 'Leaks booking IDs'], [1, 2, 'No owner check']],
      path: 'Any patient could cancel someone else’s visit.', risk: 'Proving it would cancel a real booking.' },
    { roles: 'Buyer, seller, staff',
      mods: [['Catalogue', ['GET /products', 'GET /products/:id', 'POST /reviews']], ['Sellers', ['GET /sellers', 'PATCH /sellers/:id', 'GET /payouts']], ['Orders', ['POST /checkout', 'GET /orders/:id', 'POST /refunds']]],
      weak: [[0, 1, 'Leaks seller IDs'], [1, 1, 'No owner check']],
      path: 'Any seller could edit a competitor’s shop.', risk: 'Proving it would change a real shop.' },
    { roles: 'Student, lecturer, registrar',
      mods: [['Students', ['GET /students/:id', 'PATCH /profile', 'POST /login']], ['Courses', ['GET /courses', 'POST /enrol', 'GET /rosters']], ['Grades', ['GET /grades', 'PATCH /grades/:id', 'POST /appeals']]],
      weak: [[1, 2, 'Leaks grade IDs'], [2, 1, 'Accepts any role']],
      path: 'A student could change a grade.', risk: 'Proving it would change a real grade.' }
  ];
  const known = new Set();
  // Phones keep Approve and Skip on screen, greyed out until the agent asks
  const act = v => { root.dataset.act = v; root.querySelectorAll('.yes, .no').forEach(b => { b.disabled = v !== 'ask'; }); };
  let at = 0, run = 0, visible = false, wake = null, rows = [];

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const tell = (strong, rest) => { say.replaceChildren(el('b', '', strong), ' ' + (rest || '')); };
  const stage = n => { loop.classList.add('live'); stages.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('past', i < n); }); };
  const set = (r, cls, text) => { r.className = 'ep seen ' + cls; r.lastChild.textContent = text; };

  function build(t) {
    map.querySelectorAll('.mod').forEach(m => m.remove());
    link.classList.remove('drawn');
    roles.textContent = 'Roles: ' + t.roles.toLowerCase();
    rows = t.mods.map(([name, eps]) => {
      const mod = el('div', 'mod'), ul = el('ul');
      mod.append(el('h3', '', name), el('p', '', 'Specialist agent'), ul);
      map.append(mod);
      return eps.map(e => { const li = el('li', 'ep'); li.append(el('code', '', e), el('small', '', 'Found')); ul.append(li); return li; });
    });
  }

  function drawLink(t) {
    const box = map.getBoundingClientRect();
    const [a, b] = t.weak.map(([m, e]) => rows[m][e].getBoundingClientRect());
    const ay = a.top + a.height / 2 - box.top, by = b.top + b.height / 2 - box.top;
    if (Math.abs(a.left - b.left) < 5) { // stacked on phones: run down the side
      const x = a.left - box.left;
      path.setAttribute('d', `M${x} ${ay} C${x - 14} ${ay} ${x - 14} ${by} ${x} ${by}`);
      return;
    }
    const right = b.left > a.left;
    const ax = (right ? a.right : a.left) - box.left, bx = (right ? b.left : b.right) - box.left, mid = (ax + bx) / 2;
    path.setAttribute('d', `M${ax} ${ay} C${mid} ${ay} ${mid} ${by} ${bx} ${by}`);
  }

  async function play(n) {
    const me = ++run, t = targets[n], quick = calm.matches;
    at = n;
    // Every wait ends here: a newer run cancels this one, and off screen it holds still
    const pause = async ms => {
      if (!quick) await new Promise(r => setTimeout(r, ms));
      while (!visible && me === run) await new Promise(r => { wake = r; });
      if (me !== run) throw 'stopped';
    };
    try {
      act('');
      map.classList.add('swap');
      await pause(170);
      build(t);
      void map.offsetWidth;
      map.classList.remove('swap');

      stage(0);
      const seenBefore = known.has(n);
      if (seenBefore) tell('Remembering.', 'It starts from the 9 endpoints and 3 roles it saved last time.');
      else tell('Mapping.', 'Listing endpoints, data and roles for this target.');
      for (let e = 0; e < 3; e++) for (let m = 0; m < 3; m++) { rows[m][e].classList.add('seen'); if (!seenBefore) await pause(110); }
      await pause(700);

      stage(1);
      tell('Planning.', 'One specialist agent for each part of the system.');
      for (const m of map.querySelectorAll('.mod')) { m.classList.add('led'); await pause(170); }
      await pause(700);

      stage(2);
      tell('Testing.', 'Each specialist works through its own endpoints.');
      for (let e = 0; e < 3; e++) {
        rows.forEach(r => set(r[e], 'testing', 'Testing'));
        await pause(680);
        rows.forEach((r, m) => { const w = t.weak.find(x => x[0] === m && x[1] === e); set(r[e], w ? 'weak' : 'holds', w ? w[2] : 'Holds'); });
        await pause(160);
      }
      await pause(350);
      drawLink(t);
      void link.getBoundingClientRect();
      link.classList.add('drawn');
      tell('Two small flaws, one attack.', t.path);
      await pause(1900);

      stage(3);
      tell('Waiting for you.', t.risk + ' Run the test?');
      act('ask');
    } catch (e) { if (e !== 'stopped') throw e; }
  }

  function decide(ok) {
    const t = targets[at];
    known.add(at);
    stage(4);
    tell(ok ? 'Approved and proved.' : 'Skipped.', (ok ? 'Written up with steps to reproduce. ' : 'Reported as unproven, with the evidence so far. ') + 'It saved 9 endpoints and 3 roles for next time.');
    act('done');
    if (ok) t.weak.forEach(([m, e]) => set(rows[m][e], 'weak', 'Proved'));
  }
  const hand = (sel, fn) => root.querySelector(sel).addEventListener('click', e => {
    fn();
    if (e.detail === 0 && root.dataset.act === 'done') root.querySelector('.again').focus(); // keyboard users keep their place
  });
  hand('.yes', () => decide(true));
  hand('.no', () => decide(false));
  hand('.again', () => play(at));
  seg.querySelectorAll('button').forEach((b, n) => b.addEventListener('click', e => {
    slideSeg(seg, n, calm.matches || e.detail === 0 ? 0 : 280);
    play(n);
  }));
  act('');
  slideSeg(seg, 0);
  build(targets[0]);
  if (!('IntersectionObserver' in window)) { visible = true; play(0); return; }
  let started = false;
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible && !started) { started = true; play(0); }
    if (visible && wake) { wake(); wake = null; }
  }, { threshold: 0.35 }).observe(root);
  new ResizeObserver(() => { if (link.classList.contains('drawn')) drawLink(targets[at]); }).observe(map);
})();

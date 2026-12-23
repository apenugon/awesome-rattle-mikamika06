(() => {
  const D = document, W = window;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = D.getElementById('q');
  const chips = D.getElementById('chips');
  const count = D.getElementById('count');
  const empty = D.getElementById('empty');
  const bar = D.getElementById('bar');
  const cards = [...D.querySelectorAll('.card')];
  const groups = [...D.querySelectorAll('.grp')];
  const secs = [...D.querySelectorAll('.sec')];
  const chapters = [...D.querySelectorAll('.chapter')];
  const interludes = [...D.querySelectorAll('.interlude')];
  const stars = D.getElementById('most-starred');
  const total = cards.length;
  const mark = D.createElement('div');
  mark.setAttribute('aria-hidden', 'true');
  bar.before(mark);
  const barTop = () => mark.getBoundingClientRect().top + scrollY;
  let active = 'all';

  const reveal = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  D.querySelectorAll('.grp,.ch-head,.interlude').forEach(el => reveal.observe(el));

  const pill = D.createElement('span');
  pill.className = 'pill';
  chips.prepend(pill);
  const movePill = () => {
    const on = chips.querySelector('.chip.on');
    if (!on) return;
    pill.style.width = on.offsetWidth + 'px';
    pill.style.transform = `translateX(${on.offsetLeft}px)`;
  };
  const setChip = c => {
    active = c;
    chips.querySelectorAll('.chip').forEach(b => {
      const on = b.dataset.c === c;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    movePill();
  };

  const near = r => r.bottom > -300 && r.top < innerHeight + 300;
  const apply = (opts = {}) => {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const animate = !still && opts.animate !== false;
    const y0 = scrollY;
    const first = new Map();
    if (animate) for (const c of cards) if (!c.hidden) { const r = c.getBoundingClientRect(); if (near(r)) first.set(c, r); }
    let n = 0;
    for (const c of cards) {
      const ok = (active === 'all' || c.dataset.c.split(' ').includes(active)) && words.every(w => c.dataset.t.includes(w));
      c.hidden = !ok;
      if (ok) n++;
    }
    groups.forEach(g => { if (g !== stars) g.hidden = !g.querySelector('.card:not([hidden])'); });
    if (stars) stars.hidden = words.length > 0 || !(active === 'all' || active === 'projects');
    secs.forEach(s => { s.hidden = !s.querySelector('.card:not([hidden])'); });
    interludes.forEach(i => { const g = i.nextElementSibling; i.hidden = !g || g.hidden; });
    chapters.forEach(ch => { ch.hidden = !ch.querySelector('.card:not([hidden])'); });
    count.textContent = n === total ? `${total} entries` : `${n} of ${total} entries`;
    empty.hidden = n > 0;
    if (opts.scroll) {
      const top = barTop();
      if (scrollY > top + 2) W.scrollTo(0, top);
    }
    groups.forEach(g => { if (g.classList.contains('in')) g.classList.add('done'); });
    if (!animate) return;
    const dy0 = scrollY - y0;
    let k = 0;
    for (const c of cards) {
      if (c.hidden) continue;
      const r = c.getBoundingClientRect();
      if (!near(r)) continue;
      c.closest('.grp')?.classList.add('in', 'done');
      const f = first.get(c);
      if (f) {
        const dx = f.left - r.left, dy = f.top - r.top - dy0;
        if (Math.abs(dx) + Math.abs(dy) > 1) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else {
        c.animate([{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: Math.min(k++, 10) * 14, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      }
    }
  };

  let pending = 0;
  q.addEventListener('input', () => {
    if (pending) cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => { pending = 0; apply(); });
  });
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b || b.dataset.c === active) return;
    setChip(b.dataset.c);
    apply({ scroll: true });
  });
  D.getElementById('reset').addEventListener('click', () => { q.value = ''; setChip('all'); apply({ scroll: true }); });
  addEventListener('keydown', e => {
    if (e.key === '/' && D.activeElement !== q && !e.metaKey && !e.ctrlKey) { e.preventDefault(); q.focus({ preventScroll: true }); if (scrollY < barTop()) W.scrollTo({ top: barTop(), behavior: still ? 'auto' : 'smooth' }); }
    if (e.key === 'Escape' && D.activeElement === q) { q.value = ''; apply(); q.blur(); }
  });
  D.querySelectorAll('.nav a[href^="#"]').forEach(a => a.addEventListener('click', () => {
    if (active !== 'all' || q.value) { q.value = ''; setChip('all'); apply({ animate: false }); }
  }));

  let sq = 0;
  const stick = () => { sq = 0; bar.classList.toggle('stuck', mark.getBoundingClientRect().top < 0); };
  addEventListener('scroll', () => { if (!sq) sq = requestAnimationFrame(stick); }, { passive: true });
  stick();
  addEventListener('resize', movePill);
  movePill();
  if (D.fonts) D.fonts.ready.then(movePill);

  if (!still && matchMedia('(hover: hover)').matches) {
    let raf = 0, cur = null, ev = null;
    const tilt = () => {
      raf = 0;
      if (!cur || !ev) return;
      const r = cur.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      cur.style.setProperty('--mx', `${x * 100}%`);
      cur.style.setProperty('--my', `${y * 100}%`);
      cur.style.setProperty('--ry', `${(x - 0.5) * 5}deg`);
      cur.style.setProperty('--rx', `${(0.5 - y) * 5}deg`);
    };
    const leave = c => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
    D.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.card');
      if (c !== cur) { if (cur) leave(cur); cur = c; }
      ev = e;
      if (cur && !raf) raf = requestAnimationFrame(tilt);
    }, { passive: true });
  }

  if (!still) {
    const load = () => { const s = D.createElement('script'); s.src = 'gl.js'; s.async = true; D.body.appendChild(s); };
    const later = () => requestAnimationFrame(() => setTimeout(load, 0));
    if (D.readyState === 'complete') later();
    else addEventListener('load', later, { once: true });
  }
})();

/* Written questions: keeps the answers and the marks in this browser, and adds up the marks. */
(() => {
  const host = document.getElementById('cs-wq'), r = host && host.shadowRoot; if (!r) return;
  const K = 'cs0478:wq:' + host.dataset.code;
  const boxes = [...r.querySelectorAll('input,textarea')], sets = [...r.querySelectorAll('.self')];
  let s = { v: {}, m: {} };
  try { const o = JSON.parse(localStorage.getItem(K)); if (o && o.v && o.m) s = o } catch (e) {}
  const save = () => { try { localStorage.setItem(K, JSON.stringify(s)) } catch (e) {} };
  const grow = t => { if (t.tagName === 'TEXTAREA' && t.scrollHeight > t.clientHeight + 2) t.style.height = Math.min(t.scrollHeight + 4, 620) + 'px' };
  const total = sets.reduce((n, x) => n + +x.dataset.m, 0);
  const paint = () => {
    let got = 0, of = 0, n = 0;
    sets.forEach((x, i) => {
      const v = s.m[i]; if (v != null) { got += v; of += +x.dataset.m; n++ }
      x.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(v === k)));
    });
    r.getElementById('score').textContent = n ? `Your marks so far: ${got} out of ${of}` : 'Your marks so far: none yet';
    r.querySelectorAll('.q').forEach(q => {
      const v = [...q.querySelectorAll('.self')].map(x => s.m[sets.indexOf(x)]), m = [...q.querySelectorAll('.self')].map(x => +x.dataset.m), all = v.length && v.every(x => x != null);
      q.classList.toggle('full', !!all && v.every((x, i) => x === m[i])); q.classList.toggle('part', !!all && !v.every((x, i) => x === m[i]));
    });
    r.getElementById('fill').style.width = 100 * got / total + '%';
  };
  boxes.forEach((b, i) => {
    if (i in s.v) b.type === 'checkbox' ? b.checked = !!s.v[i] : b.value = s.v[i];
    b.addEventListener('input', () => {
      const v = b.type === 'checkbox' ? b.checked : b.value;
      if (v) s.v[i] = v; else delete s.v[i];
      grow(b); save();
    });
  });
  sets.forEach((x, i) => x.querySelectorAll('button').forEach((b, k) => b.addEventListener('click', () => {
    if (s.m[i] === k) delete s.m[i]; else s.m[i] = k;
    save(); paint();
  })));
  const c = r.getElementById('clear'); let sure = 0;
  c.addEventListener('click', () => {
    if (!sure) { sure = 1; c.textContent = 'Press again to clear everything here'; setTimeout(() => { sure = 0; c.textContent = 'Clear my answers' }, 4000); return }
    s = { v: {}, m: {} }; save(); boxes.forEach(b => { b.type === 'checkbox' ? b.checked = false : b.value = ''; b.style.height = '' });
    r.querySelectorAll('details').forEach(d => d.open = false); paint();
  });
  paint(); requestAnimationFrame(() => boxes.forEach(grow));
})();

/* The unit itself: how far you have read, and the switch at the end. */
(() => {
  const bar = document.getElementById('cs-bar'), a = [...document.querySelectorAll('#cs-rail a')], s = a.map(x => document.getElementById(decodeURIComponent(x.hash.slice(1))));
  let wait = 0;
  /* the contents list: always open beside the notes, folded away on a phone */
  const box = document.querySelector('#cs-rail details'), wide = matchMedia('(min-width:1180px)'), fold = () => { box.open = wide.matches };
  fold(); wide.addEventListener('change', fold); a.forEach(x => x.addEventListener('click', () => { if (!wide.matches) box.open = false }));
  const read = () => {
    wait = 0; const y = innerHeight * .4, end = document.documentElement.scrollHeight - innerHeight; let at = -1;
    s.forEach((x, i) => { if (x && x.getBoundingClientRect().top < y) at = i });
    if (scrollY > end - 4) at = s.length - 1;
    a.forEach((x, i) => { x.classList.toggle('read', i <= at); i === at ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current') });
    bar.style.setProperty('--p', (end > 0 ? Math.min(100, 100 * scrollY / end) : 0) + '%');
  };
  const soon = () => { if (!wait) wait = requestAnimationFrame(read) };
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); read();
  const b = document.getElementById('cs-fin'), c = b.dataset.code;
  try { localStorage.setItem('cs0478:last', JSON.stringify(c)) } catch (e) {}
  const paint = () => {
    let d = []; try { d = JSON.parse(localStorage.getItem('cs0478:done')) || [] } catch (e) {}
    const on = d.includes(c); b.setAttribute('aria-checked', String(on)); b.querySelector('.cs-sw').setAttribute('aria-checked', String(on));
    b.querySelector('strong').textContent = on ? c + ' is done' : 'Mark ' + c + ' as done'; b.querySelector('small').textContent = on ? 'Well done. Press again to undo.' : 'The home page and your revision plan will show it.';
  };
  b.addEventListener('click', () => { cs.flip(c, b.querySelector('.cs-sw')); paint() });
  paint(); addEventListener('pageshow', e => { if (e.persisted) paint() });
})();
